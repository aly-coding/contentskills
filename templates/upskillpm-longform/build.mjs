// upskillpm-longform: a 16:9 long-form edit in the Upskill PM look, rendered straight to projects/<project>/out/cut.mp4.
// The 9:16 pipeline cannot make landscape video, so this template does it with FFmpeg alone:
//   lecture    a class recording: long pauses taken out, a title card, a chapter banner at each chapter, YouTube
//              chapters and an SRT file.
//   interview  a long-form conversation in the Diary of a CEO manner: a cold open of the strongest moments, a title
//              sting, name lower thirds, chapter banners, YouTube chapters and an SRT file.
// Every time in the spec is a time in the ORIGINAL recording; the template maps it onto the edited video.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';

const BRAND = {navy: '0x1B2341', navy2: '0x232D52', orange: '0xE8983A', white: '0xFFFFFF', dim: '0xA9B1CC'};
// Static weights: drawtext draws a variable font at its default (regular) weight.
const FONT_BOLD = 'library/_shared/signature/fonts/Inter-ExtraBold.ttf';
const FONT_SEMI = 'library/_shared/signature/fonts/Inter-SemiBold.ttf';
const W = 1920, H = 1080, FPS = 30;

const num = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
const round = (x) => Math.round(x * 1000) / 1000;

export function probe(file) {
  const out = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', file]).toString());
  return {duration: Number(out.format?.duration ?? 0), audio: (out.streams ?? []).some((s) => s.codec_type === 'audio')};
}

/** Words -> the stretches to keep: speech with pauses longer than `gap` taken out, `pad` kept either side. */
export function keepFromWords(words, duration, {gap = 0.8, pad = 0.2} = {}) {
  const spoken = words.filter((w) => Number.isFinite(w.start) && Number.isFinite(w.end) && w.end > w.start).sort((a, b) => a.start - b.start);
  if (!spoken.length) return [[0, duration]];
  const runs = [];
  let [s, e] = [spoken[0].start, spoken[0].end];
  for (const w of spoken.slice(1)) {
    if (w.start - e > gap) { runs.push([s, e]); s = w.start; }
    e = Math.max(e, w.end);
  }
  runs.push([s, e]);
  return merge(runs.map(([a, b]) => [Math.max(0, a - pad), Math.min(duration, b + pad)]));
}

export function merge(ranges) {
  const sorted = ranges.filter(([a, b]) => b - a > 0.04).sort((x, y) => x[0] - y[0]), out = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 0.02) last[1] = Math.max(last[1], b); else out.push([a, b]);
  }
  return out;
}

/** Ranges with the `drop` ranges taken out. */
export function subtract(ranges, drop) {
  let out = ranges.map((r) => [...r]);
  for (const {start, end} of drop) {
    out = out.flatMap(([a, b]) => (end <= a || start >= b ? [[a, b]] : [[a, Math.min(start, b)], [Math.max(end, a), b]].filter(([x, y]) => y - x > 0.04)));
  }
  return out;
}

/** Original time -> edited time (a time inside a dropped stretch moves to where the next kept stretch starts). */
export function mapper(keep) {
  return (t) => {
    let before = 0;
    for (const [a, b] of keep) {
      if (t < a) return before;
      if (t <= b) return before + (t - a);
      before += b - a;
    }
    return before;
  };
}

export const stamp = (t, srt = false) => {
  const ms = Math.max(0, Math.round(t * 1000)), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  if (srt) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

/** Words (already on the output timeline) -> SRT cues of at most `maxWords` words / `maxChars` characters. */
export function srt(words, {maxWords = 8, maxChars = 42} = {}) {
  const cues = [];
  let cue = [];
  const flush = () => { if (cue.length) cues.push(cue); cue = []; };
  for (const w of words) {
    const text = String(w.text ?? '').trim();
    if (!text) continue;
    const line = [...cue.map((c) => c.text), text].join(' ');
    if (cue.length && (cue.length >= maxWords || line.length > maxChars || w.start - cue[cue.length - 1].end > 0.6)) flush();
    cue.push({...w, text});
    if (/[.!?]$/.test(text)) flush();
  }
  flush();
  return cues.map((c, i) => `${i + 1}\n${stamp(c[0].start, true)} --> ${stamp(Math.max(c[c.length - 1].end, c[0].start + 0.4), true)}\n${c.map((w) => w.text).join(' ')}\n`).join('\n');
}

/** The select expression for a list of [a, b] ranges. */
const between = (ranges) => ranges.map(([a, b]) => `between(t,${round(a)},${round(b)})`).join('+');

export default async function build({spec, resolve, dir, root, run}) {
  const mode = spec.mode === 'interview' ? 'interview' : 'lecture';
  if (!spec.video) throw Error('The spec needs "video": the 16:9 recording (for example "raw/lecture.mp4").');
  const video = resolve(spec.video);
  if (!existsSync(video)) throw Error(`The video was not found: ${video}`);
  const {duration, audio} = probe(video);
  if (!duration) throw Error(`Could not read the length of ${video}.`);

  const out = join(dir, 'out'), tmp = join(out, '.tmp');
  mkdirSync(tmp, {recursive: true});
  // drawtext reads its words from files: no escaping, and the colon of a Windows drive letter never reaches the graph.
  let files = 0;
  const textFile = (text) => { const f = join(tmp, `t${++files}.txt`); writeFileSync(f, String(text)); return relative(root, f).split('\\').join('/'); };
  const rel = (f) => relative(root, f).split('\\').join('/');

  // 1. What to keep.
  const words = spec.words ? JSON.parse(readFileSync(resolve(spec.words), 'utf8')).words ?? [] : [];
  let keep = spec.trim !== false && words.length ? keepFromWords(words, duration, spec.trim ?? {}) : [[0, duration]];
  keep = subtract(keep, spec.cut ?? []);
  if (!keep.length) throw Error('Nothing is left to keep: check "cut" and "trim".');
  const map = mapper(keep), body = keep.reduce((sum, [a, b]) => sum + (b - a), 0);

  // 2. Parts: cold open (interview), title card, body.
  const teaser = merge((spec.teaser ?? []).map(({start, end}) => [Math.max(0, start), Math.min(duration, end)]));
  const teaserLength = teaser.reduce((sum, [a, b]) => sum + (b - a), 0);
  const titleLength = spec.title === false ? 0 : num(spec.titleSeconds, mode === 'interview' ? 3 : 3.5);
  const offset = teaserLength + titleLength;
  const lufs = num(spec.lufs, -14);
  const frame = `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${BRAND.navy},setsar=1`;
  const text = (str, font, size, color, x, y, extra = '') => `drawtext=fontfile=${font}:textfile=${textFile(str)}:fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}${extra}`;
  const fade = (a, b, len = 0.35) => `:alpha='if(lt(t,${round(a)}),0,if(lt(t,${round(a + len)}),(t-${round(a)})/${len},if(lt(t,${round(b - len)}),1,if(lt(t,${round(b)}),(${round(b)}-t)/${len},0))))'`;
  const on = (a, b) => `:enable='between(t,${round(a)},${round(b)})'`;

  // Body: overlays are placed on the edited body's own timeline.
  // A chapter whose start was cut lands where the next kept stretch begins; one that lands within 2 s of the end (all
  // of it was cut), or on the same moment as a later one, is left out.
  const chapters = (spec.chapters ?? []).map((c) => ({...c, t: map(num(c.at, 0))})).sort((x, y) => x.t - y.t)
    .filter((c, i, all) => c.t < body - 2 && !(all[i + 1] && all[i + 1].t - c.t < 1));
  const vf = [`fps=${FPS}`, `select='${between(keep)}'`, `setpts=N/(${FPS}*TB)`, frame];
  chapters.forEach((c, i) => {
    if (spec.chapterBanners === false) return;
    const a = c.t + 0.3, b = c.t + num(spec.bannerSeconds, 4.5);
    const label = `CHAPTER ${i + 1}`, title = String(c.title ?? '').toUpperCase();
    // Top left, so it never meets a name lower third (bottom right) or burned-in captions (bottom centre).
    vf.push(`drawbox=x=60:y=60:w=12:h=150:color=${BRAND.orange}:t=fill${on(a, b)}`);
    vf.push(`drawbox=x=72:y=60:w=${Math.min(W - 420, 120 + title.length * 34)}:h=150:color=${BRAND.navy}@0.92:t=fill${on(a, b)}`);
    vf.push(text(label, FONT_SEMI, 30, BRAND.orange, 108, 82, fade(a, b)));
    vf.push(text(title, FONT_BOLD, 54, BRAND.white, 108, 130, fade(a, b)));
  });
  for (const s of spec.speakers ?? []) {
    const a = map(num(s.at, 0)) + 0.2, b = a + num(s.seconds, 5);
    const name = String(s.name ?? '').toUpperCase(), role = String(s.role ?? '');
    const width = 120 + Math.max(name.length * 36, role.length * 20);
    vf.push(`drawbox=x=${W - width - 60}:y=${H - 250}:w=${width}:h=150:color=${BRAND.navy}@0.92:t=fill${on(a, b)}`);
    vf.push(`drawbox=x=${W - 72}:y=${H - 250}:w=12:h=150:color=${BRAND.orange}:t=fill${on(a, b)}`);
    vf.push(text(name, FONT_BOLD, 54, BRAND.white, `${W - width - 24}`, H - 232, fade(a, b)));
    vf.push(text(role, FONT_SEMI, 34, BRAND.orange, `${W - width - 24}`, H - 160, fade(a, b)));
  }
  if (spec.watermark !== false) vf.push(text(spec.watermark ?? 'UPSKILL PM', FONT_BOLD, 26, `${BRAND.white}@0.55`, W - 260, 44));
  vf.push('format=yuv420p');

  const encode = ['-c:v', 'libx264', '-crf', String(num(spec.crf, 20)), '-preset', spec.preset ?? 'medium', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];
  const silent = ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  const parts = [];

  const bodyFile = join(tmp, 'body.mp4');
  const af = audio ? `aselect='${between(keep)}',asetpts=N/SR/TB,loudnorm=I=${lufs}:TP=-1.5:LRA=11` : null;
  const graph = join(tmp, 'body.filter');
  writeFileSync(graph, `[0:v]${vf.join(',')}[v]${af ? `;[0:a]${af}[a]` : ''}`);
  console.log(`Body: ${keep.length} stretches kept, ${stamp(duration)} -> ${stamp(body)} (${mode})`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', video, ...(af ? [] : silent), '-filter_complex_script', rel(graph), '-map', '[v]', '-map', af ? '[a]' : '1:a', '-shortest', ...encode, rel(bodyFile)], 'The body render');

  if (teaser.length) {
    const teaserFile = join(tmp, 'teaser.mp4'), tg = join(tmp, 'teaser.filter');
    const tvf = [`fps=${FPS}`, `select='${between(teaser)}'`, `setpts=N/(${FPS}*TB)`, frame,
      `drawbox=x=60:y=60:w=300:h=64:color=${BRAND.orange}:t=fill`, text(spec.teaserLabel ?? 'COMING UP', FONT_BOLD, 34, BRAND.navy, 84, 74), 'format=yuv420p'];
    const taf = audio ? `aselect='${between(teaser)}',asetpts=N/SR/TB,loudnorm=I=${lufs}:TP=-1.5:LRA=11` : null;
    writeFileSync(tg, `[0:v]${tvf.join(',')}[v]${taf ? `;[0:a]${taf}[a]` : ''}`);
    console.log(`Cold open: ${teaser.length} moments, ${teaserLength.toFixed(1)} s`);
    run('ffmpeg', ['-v', 'error', '-y', '-i', video, ...(taf ? [] : silent), '-filter_complex_script', rel(tg), '-map', '[v]', '-map', taf ? '[a]' : '1:a', '-shortest', ...encode, rel(teaserFile)], 'The cold open render');
    parts.push(teaserFile);
  }

  if (titleLength) {
    const titleFile = join(tmp, 'title.mp4'), L = titleLength;
    const title = String(spec.title ?? 'UPSKILL PM').toUpperCase(), sub = String(spec.subtitle ?? '');
    const size = title.length > 26 ? 84 : 110;
    const tvf = [
      // The orange rule draws in from the left, under the title.
      `drawbox=x=(iw-760)/2:y=${H / 2 + 40}:w='min(760,760*t/0.6)':h=10:color=${BRAND.orange}:t=fill`,
      text(title, FONT_BOLD, size, BRAND.white, '(w-text_w)/2', `${H / 2 - 40 - size}`, fade(0.15, L - 0.1, 0.3)),
      sub ? text(sub, FONT_SEMI, 44, BRAND.orange, '(w-text_w)/2', `${H / 2 + 90}`, fade(0.45, L - 0.1, 0.3)) : null,
      text(spec.watermark || 'UPSKILL PM', FONT_BOLD, 30, BRAND.dim, '(w-text_w)/2', `${H - 120}`, fade(0.6, L - 0.1, 0.3)),
      'format=yuv420p',
    ].filter(Boolean);
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=${BRAND.navy}:s=${W}x${H}:r=${FPS}:d=${L}`, ...silent, '-vf', tvf.join(','), '-t', String(L), ...encode, rel(titleFile)], 'The title card');
    parts.push(titleFile);
  }
  parts.push(bodyFile);

  // 3. Join the parts (same size, rate and sound format), with the optional progress bar over the whole video.
  const total = offset + body, final = join(out, 'cut.mp4');
  const inputs = parts.flatMap((f) => ['-i', rel(f)]);
  const joined = `${parts.map((_, i) => `[${i}:v][${i}:a]`).join('')}concat=n=${parts.length}:v=1:a=1[cv][a]`;
  const bar = spec.progressBar ? `;[cv]drawbox=x=0:y=${H - 10}:w='iw*t/${round(total)}':h=10:color=${BRAND.orange}:t=fill[v]` : ';[cv]null[v]';
  run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', joined + bar, '-map', '[v]', '-map', '[a]', ...encode, '-movflags', '+faststart', rel(final)], 'Joining the parts');

  // 4. Captions and chapters on the final timeline.
  const timed = words
    .map((w) => ({...w, inKeep: keep.some(([a, b]) => w.start >= a - 0.01 && w.end <= b + 0.01)}))
    .filter((w) => w.inKeep)
    .map((w) => ({text: w.text, start: offset + map(w.start), end: offset + map(w.end)}));
  if (timed.length) writeFileSync(join(out, 'captions.srt'), srt(timed));
  const marks = [];
  if (offset > 0 || !chapters.length || chapters[0].t > 0.5) marks.push({t: 0, title: spec.introTitle ?? (mode === 'interview' ? 'Cold open' : 'Intro')});
  for (const c of chapters) marks.push({t: offset + c.t, title: c.title});
  writeFileSync(join(out, 'chapters.txt'), marks.map((m) => `${stamp(m.t)} ${m.title}`).join('\n') + '\n');
  writeFileSync(join(out, 'edl.json'), JSON.stringify({source: spec.video, mode, keep, teaser, titleSeconds: titleLength, offset: round(offset), duration: round(total)}, null, 2));
  writeFileSync(join(dir, 'template.json'), JSON.stringify({template: 'upskillpm-longform', kind: 'direct', spec}, null, 2));
  if (spec.keepTemp !== true) rmSync(tmp, {recursive: true, force: true});
  console.log(`Wrote out/cut.mp4 (${stamp(total)}), out/chapters.txt${timed.length ? ', out/captions.srt' : ''}, out/edl.json`);
}
