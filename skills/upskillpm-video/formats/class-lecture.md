# Class lecture with chapters, 16:9, plus hook shorts

A recorded Upskill PM class (slides plus Google Meet). Two deliverables: a cleaned lecture students can rewatch, and
2-3 short hook clips that sell the class.

## Lecture

1. Upload the recording, run a `transcribe` job (`"replaceWords": true`) and read it all.
2. Mark what to drop with Aly's rules in mind: waiting for people to join, tech trouble, breaks, private student
   details (names, companies, anything personal). These are the spec's `cut` ranges.
3. Chapters at each new slide section or topic (read the slide titles in a contact sheet), titled as the takeaway,
   not the slide name: "It's how you think, not the answer" beats "Intro".
4. Run the `upskillpm-longform` template in `"mode": "lecture"`:

```json
{
  "mode": "lecture",
  "video": "raw/class.mp4",
  "words": "words.json",
  "trim": {"gap": 0.8, "pad": 0.2},
  "title": "Product Strategy",
  "subtitle": "Part 1 · PM interview prep",
  "chapters": [{"at": 0, "title": "It's how you think, not the answer"}, {"at": 74, "title": "Run of show"}],
  "cut": [{"start": 610, "end": 655}]
}
```

5. Look at frames at the title card and each chapter banner (the banner sits top left: check it does not cover a
   slide title; if it does, shorten the chapter title).
6. Deliver `out/cut.mp4`, `out/chapters.txt`, `out/captions.srt`.

Students in the Meet grid: never name them on screen, and cut any stretch where a student shares something personal.

## Hook shorts from the class

For each short: one question or one framework, 30-60 s, 9:16.

- Layout: the slide in the middle of the frame (`layouts` `card` over a navy backdrop), Aly's camera small or
  above when she is on screen, the hook headline at the top from frame 1, word-by-word captions below.
- The hook is the question the class answers ("Should Samsung go into gaming? Here's how a PM answers.").
- End on the ask: the next cohort, or comment a keyword for the framework.
