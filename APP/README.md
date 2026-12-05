# Salama! — Learn Malagasy

A static, installable app for learning Official Malagasy through a beginner
course, intermediate practice and advanced grammar. No build step, no runtime
dependencies, no server logic.

<!-- counts:start -->
**Current build:** 2198 dictionary entries, 712 phrases, 69 dialogues, 27 grammar topics, 154 culture notes, 36 sessions over 12 weeks. Pronunciation hints are included where available; review is in progress.
<!-- counts:end -->

The block above is refreshed by `RESEARCH/release.py` from the existing content
pack; do not edit its counts by hand or regenerate the base pack to update them.

## Run it

```bash
cd APP
python3 -m http.server 8788
# open http://127.0.0.1:8788
```

Serve with HTTP on localhost or HTTPS when published. Direct file opening is not
supported by the on-demand view loader. Microphone recording needs HTTPS or localhost.

## Screens

| Route | What it does |
|---|---|
| `#/today` | Start/continue, one goal, one pronunciation activity and progress |
| `#/course`, `#/course/3` | The 12-week outline and one week's three sessions |
| `#/learn`, `#/learn/intermediate`, `#/learn/advanced` | 61 Official Malagasy lessons across three pathways |
| `#/skills/grammar` etc. | Grammar, verb forms, reading, writing, drills, listening and speaking |
| `#/study/gram_16b/read` etc. | Lesson activities, saved writing drafts and answer-comparison drills |
| `#/session/w1s2` | Runner: warm-up dialogue → new words → roleplay → finish |
| `#/review`, `#/review/round` | A bounded 10 or 15 card round: reveal the meaning, then rate it |
| `#/quiz` | Multiple choice practice (5, 10 or 15 questions) |
| `#/reference/phrases` etc. | Phrases, words, grammar, culture, pronunciation |
| `#/dialogue/:id` | One dialogue transcript, line by line audio |
| `#/progress` | Sessions, weeks, word counts, quiz history |
| `#/settings` | Text size, speaking speed, voice, syllable mode, export/restore and reset |
| `#/record` | Record My Voice, Hear My Voice, uploads and voice backups |
| `#/edit` | Correct Malagasy writing and pronunciation transcriptions |
| `#/board` | Teaching board with saved writing, drawing and lesson guide |

## Files

```
index.html              shell, inline SVG icon sprite, script order
styles.css              design tokens + all styling (no framework)
app.js                  router and header controls
js/core.js              stored state, spaced repetition, progress selectors
js/speech.js            recorded clips, Malagasy→fallback-voice adapter, syllable shaping
js/ui.js                escaping, icons, toast, reference tabs
js/views/*.js            one file per screen
data/content.js         generated — do not edit by hand
media/audio/            the 14 Peace Corps Malagasy recordings
manifest.webmanifest    install metadata
sw.js                   offline cache (shell on install, audio on first play)
```

## Content pipeline

The extended course is independent of the base dataset. Edit
`RESEARCH/study_curriculum.py`, then run `python3 RESEARCH/build_study_data.py`.
It builds `data/study.js` without changing the 36 beginner sessions or custom
recordings. See `RESEARCH/COURSE_INTEGRATION.md` for the content and language policy.
Do not blindly regenerate the older base dataset: its generator does not yet
reproduce all current session-word, roleplay and custom-voice additions.

`data/content.js` is generated. Edit the generator, not the output. From the repository root:

```bash
python3 RESEARCH/build_app_data.py     # rebuilds APP/data/content.js
python3 RESEARCH/validate_content.py   # fails on bad pairs, missing audio, etc.
```

* `RESEARCH/build_app_data.py` — assembles vocabulary, phrases, dialogues, grammar, culture, the 12-week curriculum, session → dialogue/audio mappings and topic shelves.
* `RESEARCH/content_quality.py` — the repair rules: stripping contaminated glosses, detecting English in the Malagasy column, splitting dialect annotations, consolidating 30 phrase groups into 15, and generating labelled approximate pronunciations.

Repairs are reported on every build (gloss segments fixed, phrases dropped, pronunciations generated).

## Audio

**My Recorded Voice is the default**, including a one-time migration for existing
users. Your recordings take priority. Missing/failed recordings do not fall back to
AI. Record My Voice and Hear My Voice remain on word and dialogue cards and in the
Voice Recorder Studio. New recordings are saved locally; download the voice bundle
for backup. Hosted recordings are available to other learners after publication;
configured GitHub sync attempts publication but does not guarantee it succeeded.

The legacy asset library contains **AI-generated Malagasy audio, with
learner-recording support** (Abidi and Meta MMS). It is not fully reviewed native
audio, and the default recording-only mode does not use it. Legacy AI/device-voice
paths run only for an explicitly selected AI preference. Peace Corps recordings
remain separately available as public-domain listening references.

The owner is a native Malagasy speaker and review is ongoing:

| Material | Status |
|---|---|
| Written Malagasy | Partially reviewed; corrections continue |
| Pronunciation transcriptions | Partially reviewed; unverified hints are approximate |
| AI-generated audio | Review incomplete; not used in the default voice mode |

An edited/checked transcription does not certify its audio. Settings → Editor Mode
keeps inline edits and the lesson editor available. Export edits separately from
recordings and progress. The teaching board has its own downloads and local save.

## Known limits

* Voice coverage depends on which phrases the owner has recorded. Missing audio is
  shown as needing a recording, rather than silently substituted with AI.
* AI clips and foreign device voices can pronounce words incorrectly.
* Written stress hints are learning aids, not a replacement for the teacher's voice.
* Progress lives in `localStorage`. Settings → Export progress writes a backup file and
  Restore from file reads it back.

## Checks

```bash
python3 RESEARCH/build_study_data.py      # regenerate only data/study.js
python3 RESEARCH/test_study_content.py    # course coverage, Official-only teaching content and cross-links
node RESEARCH/test_study.js               # drafts, completion, drills, import/reset and legacy backups
python3 RESEARCH/validate_content.py      # content + pronunciation gates, fails loudly
python3 RESEARCH/test_pronunciation.py    # 28 unit tests on the rules
python3 RESEARCH/check_parity.py          # Python and JS adapters must agree
node RESEARCH/smoke_app.js                # every screen renders and every handler runs
```

The legacy tuple pronunciation format is handled by the validator. Stress tests
include the existing reduplicated-word override and current dictionary conflicts.
All checks above are required by CI; passing them does not complete native review.

## Release and deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md). `VERSION` is the release source;
`python3 RESEARCH/release.py` synchronises both HTML entry points, version.js,
manifest and documentation. `--check` prevents version drift in CI and Netlify.
Only the worker cleans old Salama caches. Optional precache files fail independently;
core failures retain the previous working release. Updates wait for **Update now**,
keep cached audio and browser data, and do not reload during an active recording.

<!-- release --> Release 4.7.1
