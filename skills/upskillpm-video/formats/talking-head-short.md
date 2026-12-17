# Talking-head short (Leila Hormozi style), 9:16

Aly talking to camera. The goal: one sharp idea in 20-60 seconds that makes a viewer think "she has actually built
this" and follow. Fast, dense, no fluff, every second earns its place.

## The style, in rules

- **Hook on frame 1.** The first spoken line is the hook, and the same promise is on screen as
  `overlays/hook-headline` from 0 s (`"enter": false`) until about 2.5-3 s. If the take opens with "So, um, today…",
  cut to the strongest line and open there; the context can come second.
- **Tight cut.** Every pause goes (`cut` job, default `gap` 0.15 s). No breaths between sentences, no restarts.
- **Captions word by word**, all caps, spoken word in orange (`"style": "upskillpm"`), 1-3 words at a time. Put the
  big words alone: `"emphasis"` level 2 on the key noun or number of each sentence.
- **A punch every 1-2 seconds.** Alternate zoom levels on stressed words (1.0 -> 1.12 -> 1.0 -> 1.2), hard punches
  (`rampIn: 0`) on jump cuts. Never two neighbouring beats at the same scale.
- **Proof on screen.** When Aly names a framework, a number or a tool, show it: a list building item by item, a stat
  counting up, a screenshot, a step rail. Keep it above or below the face (`faces.json`).
- **Progress bar** (`overlays/progress-bar`) along the bottom for the whole video.
- **Ending:** the last line is the takeaway or the ask (follow, comment the keyword, join the cohort). No "thanks for
  watching". End on a hard cut while the last word lands.

## Steps

1. Upload the take to `raw/`, `cut` with `"list": true`, read the transcript. Choose the hook line (the most specific,
   surprising or contrarian sentence) and the order. Drop rambles with `"drop"`.
2. `cut`, then `footage`. Read the words.
3. Write the storyboard on the words. Start from the skeleton below and fill it in.
4. Save, fix the problems, `frames` with `"mode": "scenes"`, look at frame 0 (hook readable? face clear?), send the
   link, stop.

## Skeleton

```json
{
  "theme": "upskillpm",
  "style": "upskillpm",
  "footage": {"file": "footage.mp4", "duration": 38.2},
  "sections": [
    {"id": "hook", "title": "Hook", "start": 0, "end": 3.0, "job": "hook"},
    {"id": "point", "title": "The idea", "start": 3.0, "end": 26.0, "job": "proof"},
    {"id": "payoff", "title": "Takeaway and ask", "start": 26.0, "end": 38.2, "job": "ask"}
  ],
  "overlays": [
    {"piece": "overlays/hook-headline", "start": 0, "end": 2.8, "props": {"text": "Stop applying to PM jobs like this", "accent": ["stop"], "kicker": "Breaking into PM", "enter": false}},
    {"piece": "overlays/progress-bar", "start": 0, "end": 38.2}
  ],
  "zooms": [
    {"start": 3.0, "end": 5.6, "scale": 1.12, "rampIn": 0},
    {"start": 9.4, "end": 11.0, "scale": 1.22, "rampIn": 0, "rampOut": 0}
  ],
  "emphasis": {}
}
```

## Hooks that fit Aly

Pick a pattern from the `viral-hooks` skill and make it specific to building and PM:

- Contrarian: "You don't need a PM title to do PM work."
- Mistake: "The #1 reason career switchers fail the PM interview."
- Receipts: "I've built and shipped X products. Here's the one framework I still use."
- Curiosity gap: "This is the question that gets every PM candidate rejected."
- How-to promise: "How to answer any product strategy question in 3 steps."
