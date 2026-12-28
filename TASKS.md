# Tasks

Open work only. How to use this file: `AGENTS.md` › Knowledge files. Tags: **[Owner]** · **[Claude]** · **[Codex]** · **[Any]** either agent. Claim a task by putting your tag on it before you start; move it to "Done" with the date when finished.

## Waiting for the owner's decision

- [ ] [Owner] Try branch `task/ui-fixes-and-punctuation` in Chrome with a real microphone (dictation adds no punctuation; chunk-start ordinary-word capitals are normalized, new card order), then say whether to commit and merge it (D31).
- [ ] [Owner] Natural voice and one-click feedback both need the back end (D29). Say whether to start it now; it needs her Cloudflare account, an Anthropic API key with a spending cap, and for voices a text-to-speech provider account.

- [ ] [Owner] Point Orca at `well-said/` (not the parent `Well-Said/`) so `AGENTS.md` and `CLAUDE.md` load.
- [ ] [Owner] Before the repo goes public, decide: keep `legacy/` (its questions are specific to the owner), the three claude.ai links in `docs/`, the name in `LICENSE`, and which email appears on commits.
- [ ] [Owner] Review the 40 draft topics in `content/impromptu-topics-draft.md` (groups and 60 s / 2 min length already approved, D26); say whether finance topics keep their own list or are mixed into the other three (D28: no switch-off group).
- [ ] [Owner] Confirm Claude's proposal on "Copy prompt" (owner asked for one, 2026-12-28): leave it unchanged now; bring back-end steps 1–3 forward to right after the v1.0 launch; once `/feedback` works, "Get feedback" uses it by default and Copy prompt shows only as a fallback when the Worker is down or the daily limit is reached.
- [ ] [Owner] Settings "About you" placeholder text ships publicly. Keep it or replace with a neutral example.
- [ ] [Owner] Pick a layout direction from the design canvas (open decision D13).
- [ ] [Owner] Decide whether to keep the MIT license.
- [ ] [Owner] `ROADMAP.md` cites vocal variety drills "from the original notes"; those notes are not in this repo. Supply them, or drop the reference.

## v1.0 launch (owner)

- [ ] Test on Mac/Chrome: dictation, Premium voice ranked first, Shadow by phrase, Export backup.
- [ ] Rewrite README's first-person paragraph in her own words.
- [ ] Create GitHub repo `well-said` (public), upload `dist/index.html` as `index.html`, plus `README.md` and `LICENSE`; enable Pages (main, root). Steps: `docs/DEPLOY_GITHUB_PAGES.md`.
- [ ] Replace `<your-username>` in README with the GitHub username.
- [ ] Import `data/private/my-practice-backup.json` in the deployed app (Settings › Import data). Review the Merge or Replace preview; Replace saves a backup first, and Merge may do so when the history cap removes entries.
- [ ] Share with 3–5 classmates and note what confuses them.
- [ ] Create a Cloudflare account when ready to start the back end.

## Engineering

- [ ] [Any] Add "Shadow the rewrite" button under feedback (offered to owner, not yet confirmed).
- [ ] [Any] Mobile layout check on a real phone; Safari behavior when `SpeechRecognition` is missing.
- [ ] [Any] Guard against Chrome `speechSynthesis` stopping on long utterances (split long sentences).
- [ ] [Any] Clear the shadowing gap timer on Stop (`pause()` in `play()`).
- [ ] [Any] Accessibility pass: contrast of muted text on the watercolor background, focus order in dialogs, `aria-live` for the countdown.
- [ ] [Any] Refresh `design/screenshots/` (older than the current footer and labels); fix "about 1 words" in `prompts/feedback-prompt.md`.
- [ ] [Any] Back end steps 1–3 (`docs/BACKEND_PLAN.md`).
- [ ] [Any] With the back end: punctuate the dictated transcript with the model, keeping every word (same `plain()` check as auto pauses).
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

- 2026-12-28 [Claude] Git repository created in `well-said/` (branch `main`); baseline commit of the imported files; `.gitignore` extended.
- 2026-12-28 [Claude] Node installed; smoke test passes; `dist/` and `content/` regenerate with no differences.
- 2026-12-28 [Owner] Impromptu speaking, mock interview and avatar interviewer added to the roadmap (D24–D26).
- 2026-12-28 [Claude] Knowledge files reorganized with rules for agents (D27).
- 2026-12-28 [Claude] On branch `task/ui-fixes-and-punctuation`, uncommitted: Start moved up, toast moved, phone Settings button, dictation joins chunks without app-added punctuation (ordinary chunk-start capital normalization; meaning-based punctuation needs the back end), default model id `claude-sonnet-5-6` (old default migrated). Smoke test extended; real microphone not tested.
- 2026-12-28 [Codex] Safe import completed on `task/import-merge` (reviewed, not merged): validates backups, previews additions and conflicts, merges safely or snapshots before data is removed.
