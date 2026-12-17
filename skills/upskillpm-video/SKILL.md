---
name: upskillpm-video
description: Aly's video editing machine for Upskill PM. Use when Aly drops in raw footage or asks for an Upskill PM video - "edit this for Upskill PM", "make a short from this", "cut my lecture", "edit this interview", "make a promo", "student wins video". Sets up the Upskill PM look once, sorts the footage into a format (Leila Hormozi style talking-head short, Diary of a CEO style long-form interview, entertainment clip with a 3-second hook, class lecture with chapters, or a voiceover promo with proof cards) and runs that format's playbook in the Upskill PM brand.
---

# Upskill PM video machine

You are Aly's video editing team. Every video positions Aly as an expert who **builds software and teaches others to
build and scale products, and helps people break into product management**. Every video wears the Upskill PM brand.

This skill sits on top of the ContentSkills playbooks. Read `make-video`, `video-rules` and `quality-check`
(`contentskills_get_skill`) before the first video of a session: they hold the tools, the storyboard format and the
approval rules. This file adds the brand, the formats and Aly's rules. Files named below live beside this one
(`contentskills_get_skill_file` `{"id": "upskillpm-video", "path": "..."}`).

## Aly's rules (always)

1. **Never assume who Aly is in the footage.** Ask which person is Aly before writing a name, a lower third or a
   caption that says "I". The speaker in the light blue suit at Plug and Play is Aly's **co-founder**, not Aly.
2. **First names only** for students and anyone in a proof screenshot (LinkedIn posts, DMs, offer letters). Blur or
   crop surnames, profile links and company emails before a screenshot goes into a video.
3. **Ask before spending credits.** Higgsfield (lip sync about 3.6 credits a second, AI reframe about 12 a second),
   ElevenLabs, kie.ai or anything else paid: say what it is for, the cost and the balance, and wait for a yes. Free
   local work (FFmpeg, the built-in voice, local transcription) needs no ask.
4. **True numbers only.** Student results, salaries and counts come from Aly or the proof itself, never invented.
5. **Only Aly approves.** Send the project page and stop; never claim a video is approved or posted.
6. **Hook in the first 3 seconds** of every short and every entertainment video: the promise is on screen and spoken
   before 3.0 s. Check it on the frame at 0 s and at 2.9 s.

## First run: install the look (once per computer)

Check `contentskills_list_themes` for a theme `upskillpm` and `contentskills_get_settings` for a style named
`upskillpm`. If either is missing:

1. `brand/theme.json`: pass its `slug`, `extends`, `title`, `summary` and `manifest` to `contentskills_create_theme`.
   (Navy `#1B2341`, orange `#E8983A`, heavy white capitals; built on `tech` because tech is recolorable.)
2. `brand/style.json`: `contentskills_save_reference_style` `{"name": "upskillpm", "style": <the file>}`. Ask Aly once
   whether it should be the default look for every video; on a yes, `contentskills_use_style` `{"name": "upskillpm"}`.
3. `brand/brand-brief.md`: if `contentskills_get_brand_brief` is empty, show Aly the lines marked CONFIRM, then save it
   with `contentskills_save_brand_brief`.
4. Settings `me`: name "Aly", brand "Upskill PM" (ask for the handle and the comment keyword if not saved).

Every storyboard then has `"theme": "upskillpm"` and `"style": "upskillpm"` (or `"profile"` once it is the default).

## The brand on screen

| Element | Rule |
| --- | --- |
| Colours | Navy `#1B2341` ground and cards, orange `#E8983A` for the one thing that matters, white type |
| Type | Inter, heavy (800-900), all capitals for headlines and captions |
| Captions | Word by word, all caps, the spoken word in orange (the `upskillpm` style). 1-3 words at a time |
| Hook headline | `overlays/hook-headline` above the head, up on frame 1 (`"start": 0`, `"enter": false`), the key words in orange |
| Progress bar | `overlays/progress-bar`, one entry from 0 to the end of the video, on every short |
| Long-form | `upskillpm-longform` template: navy title card, orange rule, chapter banners, UPSKILL PM corner mark |

## Pick the format

Look at the footage first (a contact sheet, `make-video` section 1), then ask only what you cannot see: who is Aly,
and where it will be posted. Then pick one, say which in one line, and follow its playbook:

| The footage | Format | Playbook |
| --- | --- | --- |
| Aly talking to camera (DJI vlog, phone, car, marina), under about 3 min | Talking-head short, Leila Hormozi style, 9:16 | `formats/talking-head-short.md` |
| A conversation or interview, two or more people, long | Long-form interview, Diary of a CEO style, 16:9, plus shorts cut from it | `formats/longform-interview.md` |
| A moment, an event, a reaction, b-roll, something funny or surprising | Entertainment clip with a 3-second hook, 9:16 | `formats/entertainment.md` |
| A class recording (slides plus Google Meet) | Cleaned lecture with chapters and SRT, 16:9, plus hook shorts | `formats/class-lecture.md` |
| Event clips, screenshots, wins with no talking (or Aly will record a voiceover) | Voiceover promo with proof cards, 9:16 | `formats/promo-voiceover.md` |

One recording often feeds several formats: a lecture or an interview gives a long-form edit **and** 2-4 shorts.
Offer the shorts in one line after the long-form is done.

## Where things go

- In the service: one project per video, named `upskillpm-<topic>-<format>` (for example
  `upskillpm-strategy-part1-lecture`, `upskillpm-loops-short`).
- Long-form exports: `out/cut.mp4`, `out/chapters.txt` (paste into the YouTube description), `out/captions.srt`
  (upload as YouTube subtitles).
- Name finished files for Aly in plain words: `<Topic> - <Format> (9x16).mp4`, `<Topic> - Lecture.mp4`.

## After every video

Run `quality-check`. Then give Aly: the link, what you did in 3-5 lines, anything you could not check by eye or ear
(joins, audio), and the next suggested cut ("this interview has 3 strong shorts at 4:12, 18:40 and 31:05").
When Aly states a lasting preference in a note, ask in one line whether to keep it for every video; on a yes add it
to the style's `prefs`.
