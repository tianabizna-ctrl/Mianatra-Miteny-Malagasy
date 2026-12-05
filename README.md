# Salama! — Learn Malagasy

An offline-first, installable web app for learning **Official Malagasy**.
The 12-week, 36-session beginner course has 2,198 dictionary entries,
712 phrases and 27 grammar topics. It also includes **61 skill lessons**:
26 beginner extensions, 27 intermediate lessons and 8 advanced-grammar lessons,
with a bilingual Skills menu and saved reading, writing and drill progress.
Static files only: no build step, no dependencies at runtime, no server logic.

<sub>UI version 4.7.1 · December 2026 · part of the Vahiny Mianatra Malagasy project</sub>

## Run it

```bash
cd APP
python3 -m http.server 8788
# open http://127.0.0.1:8788
```

Serve the app over HTTP locally or HTTPS when published. Microphone recording needs
HTTPS or localhost. Direct file opening is not supported by the on-demand loader.
Install it from the browser menu to get an app icon and offline use.

Open **Course → Explore learning levels**, or **Skills**. Learn Official Malagasy
through real-life situations, practical vocabulary and guided exercises.
See [the integration guide](RESEARCH/COURSE_INTEGRATION.md) for the curriculum map,
content maintenance, audio capabilities and validation.

## Native-speaker review in progress

The owner is a native Malagasy speaker and is reviewing the material, but has not
finished. Written Malagasy and pronunciation transcriptions are partially reviewed.
AI-audio review is incomplete. A checked entry is not certification of the whole
course or of its audio. Editing text does not certify an audio clip.

`PROOFREAD.html` is a review sheet (open it in a browser, no server needed) that
lists Malagasy entries — sentences, phrases, words, grammar examples and
notes — so a Malagasy speaker can mark ✔ / ✘ and type corrections. The export feeds
`RESEARCH/apply_corrections.py`; approved entries lose the *(approx.)* label and show
**✓ checked** in the app. See `RESEARCH/PROOFREADING.md`.

## Voices

**My Recorded Voice is the default.** Your recorded voice plays first. Missing or
failed recordings do not silently switch to AI. Use **Record My Voice**, **Hear My
Voice**, and Settings → Editor Mode to correct Malagasy and pronunciation hints.
Voice Recorder Studio supports uploads, individual downloads and recording bundles.
New recordings stay in this browser; published recordings are available to learners.
Configured GitHub sync can publish recordings, but check the result and keep backups.

The repository also contains **AI-generated Malagasy audio, with learner-recording
support** (Abidi and older Meta MMS clips). Those assets remain for explicit AI voice
preferences; the default recording-only mode does not use them. They are not native
recordings or fully reviewed audio. See `RESEARCH/ABIDI.md`.

## What is in here

```
APP/                    the app itself (static)
  index.html            shell, inline SVG icons, script order
  styles.css            design tokens + all styling (no framework)
  app.js                router and header controls
  js/core.js            stored state, spaced repetition, progress selectors
  js/speech.js          rendered clips, Malagasy→voice adapter, syllable shaping
  js/ui.js              escaping, icons, toast, the shared Listen/Syllables controls
  js/views/*.js         one file per screen
  data/content.js       generated — do not edit by hand
  media/audio/          15 Peace Corps recordings + rendered words/ and lines/
  manifest.webmanifest  install metadata
  sw.js                 offline cache
RESEARCH/               the content pipeline, the audio renderer, and the checks
MALAGASY ASSETS/        source dictionaries and course material (unchanged)
extracted/              text extracted from those sources (unchanged)
```

## Validation

```bash
python3 RESEARCH/build_study_data.py     # rebuild the skill course; preserves existing customisations
python3 RESEARCH/test_study_content.py   # coverage, level assignments and Official-only vocabulary
node RESEARCH/test_study.js             # lesson progress, drafts, drills, import and reset
python3 RESEARCH/validate_content.py     # content and pronunciation gates
python3 RESEARCH/test_pronunciation.py   # 28 unit tests on the pronunciation rules
python3 RESEARCH/check_parity.py         # Python and JavaScript adapters must agree
node RESEARCH/smoke_app.js               # every screen renders, every handler runs
node RESEARCH/test_release.js            # update consent and offline audio preservation
```

Do not blindly run the older base-data generator: it does not yet reproduce all
current session/voice customisations. The content validator now handles the legacy
pronunciation tuple format, and the pronunciation tests cover the existing
reduplicated-word stress override. Checks do not certify linguistic accuracy.

## Audio, honestly

Your recordings are the default listening material. Phrases not recorded yet need
your voice; they do not switch to an AI clip. Legacy AI and device-voice code remains
for explicitly selected AI preferences. Public-domain Peace Corps recordings remain
separate reference material. Written hints are approximate until reviewed; see
`RESEARCH/pron_qa.html` and `RESEARCH/PRONUNCIATION.md`.

Licences: session audio is public domain (Peace Corps); rendered word and line audio is
CC BY-NC 4.0 (Meta MMS) — free for personal, non-commercial use with attribution;
traveler phrases and the guide are CC BY-SA 3.0 (Wikivoyage). Details in `APP/README.md`.

## Release and deployment

`VERSION` is the source of release numbers. Run `python3 RESEARCH/release.py` after
bumping it, and `python3 RESEARCH/release.py --check` before publishing. CI validates
the course and app. Netlify publishes `APP/`; an optional manual GitHub Pages
workflow is included. See [DEPLOYMENT.md](DEPLOYMENT.md) for activation and backups.

## Licensing and technical references

Reference material includes Peace Corps Malagasy Language Lessons (public domain),
Rasoloson's Malagasy–English dictionary (for stress marks), Wikivoyage's Malagasy
phrasebook (CC BY-SA 3.0). Course publication permission is recorded in the
integration guide. Original course PDFs, embedded recordings and full extracted
text are not bundled into the public app.

<!-- release --> Release 4.7.1
