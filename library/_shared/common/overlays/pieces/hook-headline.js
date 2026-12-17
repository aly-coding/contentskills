import {stage, text, measure, wrap, fade, leave, glide, span, on} from '../../kit.js';

// The hook: a headline in heavy capitals on a solid card above the head, fully on screen on the FIRST frame so the
// video opens on its promise, with one or more key words in the accent. A thin accent rule underlines it and a small
// kicker can sit above. Made for talking-head shorts whose first three seconds must stop the scroll.
// Props: text, accent (words to colour, matched without case or punctuation), kicker, y (top of the card, frame px),
// size, width (max card width), enter (false: already fully up at t 0, the default; true: a quick pop), card (false:
// words on the footage with a strong shadow), align ('center' | 'left').
export const meta = {duration: 3, live: true};
export const defaults = {text: 'Most PMs get this wrong', accent: ['wrong'], kicker: '', y: 300, size: 86, width: 940, enter: false, card: true, align: 'center'};

const bare = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

export function mount(el, props = defaults, {look} = {}) {
  const p = {...defaults, ...props}, st = stage(el, look), g = st.root.append('g');
  const upper = String(p.text ?? '').toUpperCase(), keys = new Set((Array.isArray(p.accent) ? p.accent : [p.accent]).filter(Boolean).map(bare));
  const pad = p.size * .42, lines = wrap(upper, p.width - pad * 2, look, 'head', p.size, 900).slice(0, 4), lead = p.size * 1.08;
  const widths = lines.map(l => measure(l, look, 'head', p.size, 900)), w = Math.min(p.width, Math.max(...widths, 10) + pad * 2);
  const kick = p.kicker ? p.size * .38 : 0, h = lines.length * lead + pad * 1.6 + (kick ? kick * 1.9 : 0);
  const x0 = p.align === 'left' ? 70 : 540 - w / 2, cx = p.align === 'left' ? x0 + pad : 540, anchor = p.align === 'left' ? 'start' : 'middle';
  const inner = g.append('g');
  if (p.card) inner.append('rect').attr('x', x0).attr('y', p.y).attr('width', w).attr('height', h).attr('rx', Math.min(look.radius ?? 24, 30)).attr('fill', look.surface).attr('filter', st.lift);
  const ink = p.card ? on(look.surface, look) : '#FFFFFF';
  let y = p.y + pad * .8;
  if (kick) { text(inner, cx, y + kick, String(p.kicker).toUpperCase(), {size: kick, role: 'body', weight: 700, color: look.accent, anchor}, look).style('letter-spacing', '.14em'); y += kick * 1.9; }
  lines.forEach((line, i) => {
    const node = inner.append('text').attr('x', cx).attr('y', y + lead * (i + 1) - p.size * .2).attr('text-anchor', anchor)
      .style('font', `900 ${p.size}px "${String(look.head).replace(/"/g, '')}"`).attr('fill', ink);
    if (!p.card) node.style('paint-order', 'stroke').attr('stroke', '#000').attr('stroke-width', p.size * .08).attr('stroke-linejoin', 'round');
    line.split(' ').forEach((word, k) => node.append('tspan').text((k ? ' ' : '') + word).attr('fill', keys.has(bare(word)) ? look.accent : ink));
  });
  const ruleW = Math.min(w * .42, 300), rule = inner.append('rect').attr('x', p.align === 'left' ? cx : 540 - ruleW / 2).attr('y', p.y + h + 16).attr('height', 10).attr('rx', 5).attr('fill', look.accent);
  return {
    seek(t) {
      const q = p.enter ? glide(span(t, 0, .25)) : 1;
      g.attr('opacity', (p.enter ? fade(t, 0, .15) : 1) * (1 - leave(t, p.life)));
      inner.attr('transform', `translate(540 ${p.y}) scale(${(.92 + .08 * q).toFixed(4)}) translate(-540 ${-p.y})`);
      rule.attr('width', (ruleW * (p.enter ? glide(span(t, .15, .35)) : 1)).toFixed(1));
    },
  };
}
