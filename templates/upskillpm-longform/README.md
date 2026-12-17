# upskillpm-longform

A 16:9 long-form edit in the Upskill PM look (navy `#1B2341`, orange `#E8983A`, Inter ExtraBold), rendered with
FFmpeg alone, because the 9:16 pipeline cannot make landscape video.

- **lecture**: a class recording with long pauses taken out, a title card, a chapter banner (top left) at each chapter.
- **interview**: a Diary of a CEO style conversation: a COMING UP cold open of the strongest moments, a title sting,
  name lower thirds (bottom right), chapter banners.

In the service (the usual way): upload the recording to the project's `raw/`, run a `transcribe` job
(`"file": "raw/class.mp4"`, `"replaceWords": true`, which makes the project's `words.json`), then
`contentskills_start_job` `{"name", "kind": "template", "template": "upskillpm-longform", "spec": {...}}` with a spec
started from `example.json`.

On a checkout without the service, from the repository root (word times are optional):

```sh
node pipeline/template.mjs upskillpm-longform spec.json my-class     # writes projects/my-class/out/
node --test templates/upskillpm-longform/build.test.mjs              # the trim, time-mapping and SRT helpers
```

Every time in the spec is a time in the original recording; the template maps it onto the edited video.

It writes:

| File | What |
| --- | --- |
| `out/cut.mp4` | 1920x1080, 30 fps, H.264, sound at -14 LUFS (`lufs`) |
| `out/chapters.txt` | YouTube chapters on the final timeline, starting at 0:00 |
| `out/captions.srt` | Subtitles on the final timeline (when `words` is given) |
| `out/edl.json` | What was kept, the cold open, the offset of the body |

The playbooks that use it are in `skills/upskillpm-video/formats/` (`class-lecture.md`, `longform-interview.md`).
