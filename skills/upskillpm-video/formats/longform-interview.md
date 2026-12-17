# Long-form interview (Diary of a CEO style), 16:9

A conversation (Aly interviewing someone, or Aly being interviewed). The goal: a long video people watch to the end,
and that shows Aly as the expert in the room. Then 2-4 shorts cut from it.

## The style, in rules

- **Cold open.** 20-60 seconds of the strongest moments, before anything else: a bold claim, an emotional beat, a
  surprising number, a laugh. Three to five moments, each a full thought, the most gripping first. They become the
  spec's `teaser` (times in the recording). Labelled COMING UP.
- **Title sting** after the cold open: navy card, the episode title in white capitals, an orange rule, the guest's
  name or the series as the subtitle (`title`, `subtitle`).
- **Let it breathe.** Long-form is not cut like a short: keep natural pauses that carry meaning, take out only dead
  air and false starts (`trim.gap` about 1.0-1.5 s), and the off-topic stretches Aly names (`cut`).
- **Names on screen** the first time each person speaks (`speakers`: name, role, `at`). Ask Aly who is who; never guess.
- **Chapters** every 5-12 minutes at a turn in the conversation, titled as a promise or a question
  ("Why most roadmaps fail", "How she got her first PM job"). They become banners and YouTube chapters.
- **Captions** as an SRT sidecar for YouTube (`out/captions.srt`), not burned in.

## Steps

1. Upload the recording, run a `transcribe` job (`"file": "raw/<file>"`, `"replaceWords": true` so the spec can use `words.json`) and read the transcript in full.
2. Ask Aly: who is who; anything to leave out; the episode title if they have one.
3. Choose the cold-open moments, the chapters and the speaker times from the transcript. Write them as times in the
   recording.
4. Run the `upskillpm-longform` template (`contentskills_start_job` `{"name", "kind": "template", "template":
   "upskillpm-longform", "spec": {...}}`, or on a plain checkout `node pipeline/template.mjs upskillpm-longform spec.json <project>`):

```json
{
  "mode": "interview",
  "video": "raw/episode.mp4",
  "words": "words.json",
  "trim": {"gap": 1.2, "pad": 0.25},
  "teaser": [{"start": 1834.2, "end": 1846.9}, {"start": 612.0, "end": 621.5}, {"start": 2410.3, "end": 2419.0}],
  "title": "From teacher to PM in 9 months",
  "subtitle": "with Maya · Upskill PM",
  "speakers": [{"name": "Maya", "role": "Product Manager", "at": 95.0}],
  "chapters": [{"at": 90, "title": "Why she left teaching"}, {"at": 540, "title": "The interview that changed everything"}],
  "cut": [{"start": 1200, "end": 1262}]
}
```

5. Look at frames at the cold open, the title card, the first lower third and each chapter banner. Give Aly the link,
   `chapters.txt` to paste, `captions.srt` to upload.
6. Offer the shorts: name the 2-4 strongest moments with their times; each becomes a talking-head short
   (`talking-head-short.md`) reframed to 9:16 on the speaker.
