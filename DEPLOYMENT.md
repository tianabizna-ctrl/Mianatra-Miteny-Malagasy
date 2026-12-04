# Release and deployment

The deployable site is **APP/**. Do not publish the repository root as the app.
Keep the recordings in `APP/media/audio_custom/` and their maps when publishing.

## Validate a release

1. Set the new release number in `VERSION`.
2. Run `python3 RESEARCH/release.py`. It updates version.js, asset query strings,
   the manifest, README release markers and both entry pages together.
3. Run the checks in `.github/workflows/ci.yml`. CI checks generated course drift;
   do not regenerate `APP/data/content.js` and discard native-speaker customisations.
4. Review the resulting diff and commit the intended files. Existing local changes
   and removed root-level assets should be reviewed separately before publishing.

Changing `VERSION` is required for code updates because the worker keeps one
release's shell together until the learner accepts **Update now**. Audio remains
network-first with an offline fallback. Only Salama-owned caches are cleaned.
The legacy content pack's `meta.version` identifies its historical generated
snapshot; runtime release numbers come only from `VERSION`/`version.js`.

## Netlify (recommended)

Connect this repository in Netlify and select the branch you want to publish.
Use the repository root as the base directory. The root `netlify.toml` validates
release markers and publishes `APP/`. No runtime server or Node build is required.
`APP/netlify.toml` also supports a base directory of `APP` in the same checkout.
The service worker and version.js must be revalidated; HTML, JS, data and CSS
headers are configured accordingly. Microphone recording requires HTTPS.

## GitHub Pages alternative

In repository Settings → Pages, choose **GitHub Actions** as the source. Push the
workflow files, then run **Deploy app to GitHub Pages** manually from the branch
you reviewed. It uploads only `APP/`; asset paths also work under a repository
subpath. The workflow uses the repository's GITHUB_TOKEN with Pages permission.
Repository settings and a successful workflow run are required before it is live.
The workflow does not automatically deploy every push or pull request.

Do not enable both hosts accidentally when testing recording sync. Browser data is
specific to a host: moving domains does not move local recordings, edits or notes.
Download progress, edits, voice bundles and board notes before switching hosts.

## Native review and recordings

The owner is the native Malagasy reviewer; the review is incomplete. Written text,
pronunciation transcriptions and AI-audio review are separate statuses. The default
app uses the owner's recordings. When a recording is missing, record it instead of
expecting AI speech. Preserve Record My Voice, Hear My Voice, inline editing and
the full editor. Back up recordings even when configured publishing reports success.
