# Tasks

Open work only. How to use this file: `AGENTS.md` › Knowledge files. Tags: **[Owner]** · **[Claude]** · **[Codex]** · **[Any]** either agent. Claim a task by putting your tag on it before you start; move it to "Done" with the date when finished.

## Waiting for the owner's decision

- [ ] [Owner] Natural voice needs the back end and a text-to-speech provider account (D29); provider not chosen. One-click feedback is deployed (D38, D39).

- [ ] [Owner] Point Orca at `well-said/` (not the parent `Well-Said/`) so `AGENTS.md` and `CLAUDE.md` load.
- [ ] [Owner] The 40 impromptu topics are approved (D35). Still open: whether finance topics keep their own list or are mixed into the other three (D28).
- [ ] [Owner] Confirm Claude's proposal on "Copy prompt" (owner asked for one, 2026-12-28): leave it unchanged now; bring back-end steps 1–3 forward to right after the v1.0 launch; once `/feedback` works, "Get feedback" uses it by default and Copy prompt shows only as a fallback when the Worker is down or the daily limit is reached.
- [ ] [Owner] Settings "About you" placeholder text ships publicly. Keep it or replace with a neutral example.
- [ ] [Owner] Pick a layout direction from the design canvas (open decision D13).
- [ ] [Owner] Decide whether to keep the MIT license.
- [ ] [Owner] `ROADMAP.md` cites vocal variety drills "from the original notes"; those notes are not in this repo. Supply them, or drop the reference.

## v1.0 launch (owner)

- [ ] Test on Mac/Chrome: dictation, Premium voice ranked first, Shadow by phrase, Export backup.
- [x] Rewrite README's first-person paragraph in her own words (approved introduction added 2026-12-28).
- [ ] Import `data/private/my-practice-backup.json` in the deployed app (Settings › Import data). Review the Merge or Replace preview; Replace saves a backup first, and Merge may do so when the history cap removes entries.
- [ ] Share with 3–5 classmates and note what confuses them.

## Engineering

- [ ] [Any] Add "Shadow the rewrite" button under feedback (offered to owner, not yet confirmed).
- [ ] [Any] Mobile layout check on a real phone; Safari behavior when `SpeechRecognition` is missing.
- [ ] [Any] Guard against Chrome `speechSynthesis` stopping on long utterances (split long sentences).
- [ ] [Any] Clear the shadowing gap timer on Stop (`pause()` in `play()`).
- [ ] [Any] Accessibility pass: contrast of muted text on the watercolor background, focus order in dialogs, `aria-live` for the countdown.
- [ ] [Any] Refresh `design/screenshots/` (older than the current footer and labels); fix "about 1 words" in `prompts/feedback-prompt.md`.
- [ ] [Any] Deployed feedback Worker, still open: confirm the cost of the first real request in the Anthropic Console; exercise rate limits and the kill switch on the deployed Worker (`worker/README.md` › Going live, steps 6 and 8).
- [ ] [Any] After the back end: impromptu speaking, mock interview, avatar interviewer (PRD P8–P10, `ROADMAP.md` v2.1). Requirements still to be written with the owner.

## Known issues

- Speech recognition needs Chrome or Edge; Safari falls back to typing.
- In the Claude artifact preview, microphone, downloads, clipboard and `confirm()` are blocked (preview-only; fine on GitHub Pages).
- Voice quality depends on each user's device and browser.
- Words-per-minute is meaningless for very short or typed answers.
- Feedback parsing for "Save the rewrite" relies on the reply keeping the "4. Rewrite" heading.
- Data is per browser and per site address: a local file, `localhost` and the GitHub URL do not share history (use export/import).
- Fonts load from Google Fonts; offline use falls back to system fonts.

## Done

- 2026-12-29 [Claude] Release of the reviewed batch (D47): pre-release review fixed eight small faults (word and number check, own-key punctuation, dictation messages and restarts); the privacy text now names the recipients. `main` is pushed only after the deployed Worker passes one real punctuation request. Real microphones, phones, WeChat and Excel remain untested.
- 2026-12-29 [Codex] Dictation help messages, CSV practice-history export, and wording fixes: added actionable browser/service dictation states, restart protection, CSV safety/Excel compatibility, F6 and deployed Worker wording; mocked worker and smoke tests pass. Real microphones, mobile browsers, and Excel remain untested.
- 2026-12-29 [Codex] Dictated-transcript punctuation (D46): added local Worker and front-end paths with a preserved-word check, automatic Settings switch, separate punctuation limits and mock coverage. Worker unit tests and mocked smoke test pass; a real model and deployed service remain untested.
- 2026-12-29 [Claude] Published (D45): `main` pushed to the owner's public repository `irenejuanli/Well-said`, replacing the earlier manual upload; site live at `https://irenejuanli.github.io/Well-said/`, served from `dist/` by a GitHub Actions workflow. How to update it: `docs/DEPLOY_GITHUB_PAGES.md`.
- 2026-12-29 [Claude] Commit identity (D44): all commits rewritten to GitHub's noreply address before publication.
- 2026-12-29 [Codex] Interface-review findings 1–5 before publication (D43): simplified Settings and after-answer actions, scannable feedback with a bottom retry, separate timer hints, and persistent feedback states. Mocked smoke test passes; real-device testing remains with the owner.
- 2026-12-29 [Codex] Free browser voice and dictation improvements (D42): Settings now saves an English voice and dictation accent, samples the chosen voice, and explains Edge/Mac options; natural voices rank first with an automatic fallback. Dictation restarts a fresh continuous-recognition session after an unexpected end and keeps pending words; mocked smoke test passes. Real microphones and installed device voices still need owner testing.
- 2026-12-28 [Claude] Git repository created in `well-said/` (branch `main`); baseline commit of the imported files; `.gitignore` extended.
- 2026-12-28 [Claude] Node installed; smoke test passes; `dist/` and `content/` regenerate with no differences.
- 2026-12-28 [Owner] Impromptu speaking, mock interview and avatar interviewer added to the roadmap (D24–D26).
- 2026-12-28 [Claude] Knowledge files reorganized with rules for agents (D27).
- 2026-12-28 [Claude] Interface fixes and dictation, merged into `main`: Start moved up, toast moved, phone Settings button, dictation joins chunks without app-added punctuation (ordinary chunk-start capital normalization; meaning-based punctuation waits for the back end, D31), default model id `claude-sonnet-5-6` (old default migrated). Smoke test extended.
- 2026-12-28 [Claude] Back-end deployment (D39): feedback Worker deployed to Cloudflare, first in mock mode, then in real mode with `claude-haiku-5-5`. One synthetic real request returned 200 with a five-part reply; a disallowed origin returned 403. Address and remaining steps: `worker/README.md` › Going live.
- 2026-12-28 [Codex] Safe import, reviewed and merged into `main`: validates backups, previews additions and conflicts, merges safely (stored model answer wins) or offers a snapshot before data is removed (D36).
- 2026-12-28 [Codex] Publication preparation: added the MIT license, README introduction and GitHub username; removed `legacy/`; connected the page to the deployed feedback service and rebuilt `dist/` (D40).
- 2026-12-28 [Owner] Owner-only Claude artifact links removed before publication (D41).
