# Tasks

## Owner (Irene)

- [ ] Create GitHub repo `well-said` (public), upload `dist/index.html` as `index.html`, plus `README.md` and `LICENSE`; enable Pages (main, root). Steps: `docs/DEPLOY_GITHUB_PAGES.md`.
- [ ] Replace `<your-username>` in README with the GitHub username.
- [ ] Rewrite README's first-person paragraph ("I built it while preparing…") in her own words.
- [ ] Decide whether to keep the MIT license.
- [ ] Test on Mac/Chrome: dictation, Premium voice ranked first, Shadow by phrase, Export backup.
- [ ] Import `data/private/my-practice-backup.json` in the deployed app (Settings › Import data).
- [ ] Share with 3–5 classmates and note what confuses them.
- [ ] Pick a layout direction from the design canvas (open decision D13).
- [ ] Create a Cloudflare account when ready to start the back end.

## Engineering (next)

- [ ] Add "Shadow the rewrite" button under feedback (offered to owner, not yet confirmed).
- [ ] Mobile layout check on a real phone; Safari behavior when `SpeechRecognition` is missing.
- [ ] Guard against Chrome `speechSynthesis` stopping on long utterances (split long sentences).
- [ ] Accessibility pass: contrast of muted text on the watercolor background, focus order in dialogs, `aria-live` for the countdown.
- [ ] Back end step 1–3 (`docs/BACKEND_PLAN.md`).

## Known issues

- Speech recognition needs Chrome or Edge; Safari falls back to typing.
- In the Claude artifact preview, microphone, downloads, clipboard and `confirm()` are blocked (preview-only; fine on GitHub Pages).
- Voice quality depends on each user's device and browser.
- Words-per-minute is meaningless for very short or typed answers.
- Feedback parsing for "Save the rewrite" relies on the reply keeping the "4. Rewrite" heading.
- Data is per browser and per site address: a local file and the GitHub URL do not share history (use export/import).
- The default model id in Settings (`claude-sonnet-5-5`) must match a model the user's key can access.
- Fonts load from Google Fonts; offline use falls back to system fonts.
