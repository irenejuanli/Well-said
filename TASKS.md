# Tasks

Tags: **[Owner]** Irene · **[Claude]** · **[Codex]** · **[Any]** either agent. Claim a task by adding your tag before starting.

## Migration to Orca (stage 0, 2026-12-28)

- [x] [Claude] Git repository created in `well-said/` (branch `main`), baseline commit of the imported files.
- [x] [Claude] `.gitignore` extended: exported backups, Worker secrets, local agent settings.
- [x] [Claude] Node installed; smoke test passes; `dist/` and `content/` regenerate with no differences.
- [ ] [Owner] Point Orca at `well-said/` (not the parent `Well-Said/`) so `AGENTS.md` and `CLAUDE.md` load.
- [ ] [Owner] Before the repo goes public, decide: keep `legacy/` (its questions show the credit job search), the three claude.ai links in `docs/`, the full name in `LICENSE`, and which email appears on commits.
- [ ] [Owner] Decide whether mock interviews and impromptu speaking become roadmap items (today: mock interviewer is listed under "Later"; impromptu is only "Random question").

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
- [ ] [Any] Import replaces everything: `importData()` overwrites question bank, model answers and history. Merge instead, or warn before overwriting. Until fixed, export a backup before importing.
- [ ] [Any] Check the default model id in Settings (`claude-sonnet-5-5`) against the models currently available; update if retired.
- [ ] [Owner] Settings "About you" placeholder reads like the owner's own background and ships publicly. Keep or replace with a neutral example.
- [ ] [Any] `ROADMAP.md` v2.1 cites vocal variety drills "from the original notes"; those notes are not in this repo. Owner to supply them, or drop the reference.
- [ ] [Any] Refresh `design/screenshots/` (older than the current footer and labels); fix "about 1 words" in `prompts/feedback-prompt.md`.
- [ ] [Any] Clear the shadowing gap timer on Stop (`pause()` in `play()`).

## Known issues

- Speech recognition needs Chrome or Edge; Safari falls back to typing.
- In the Claude artifact preview, microphone, downloads, clipboard and `confirm()` are blocked (preview-only; fine on GitHub Pages).
- Voice quality depends on each user's device and browser.
- Words-per-minute is meaningless for very short or typed answers.
- Feedback parsing for "Save the rewrite" relies on the reply keeping the "4. Rewrite" heading.
- Data is per browser and per site address: a local file and the GitHub URL do not share history (use export/import).
- The default model id in Settings (`claude-sonnet-5-5`) must match a model the user's key can access.
- Fonts load from Google Fonts; offline use falls back to system fonts.
