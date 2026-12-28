# Instructions for coding agents (Claude, Codex, any other)

This file is the single set of rules for every agent. `CLAUDE.md` only adds Claude-specific notes on top of it.

The git root is this folder (`well-said/`). Open this folder, not its parent, so these instructions load.

## Start here

1. Read `PROJECT_CONTEXT.md` (what the product is and where it stands).
2. Read `DECISIONS.md` (what the owner has decided, in her words). Do not reopen a decision; propose a new one.
3. Read `TASKS.md` and pick or confirm one task. Claim it there before you start.
4. Read only what the task needs: `PRODUCT_REQUIREMENTS.md` for behavior, `docs/ARCHITECTURE.md` for code, `docs/RUNNING.md` to run and test, `docs/BACKEND_PLAN.md` for the back end, `docs/MISSING_CONTEXT.md` for what is unknown.
5. Run the smoke test once before changing anything, so you know the starting state.

## Knowledge files

Each fact lives in one file. Link to it; do not copy it into another.

| File | Holds | Update when |
|---|---|---|
| `README.md` | Public description for visitors: what it does, how to run it, credits. | A shipped feature, the run steps or the credits change. |
| `PROJECT_CONTEXT.md` | Purpose, users, history, current status. | A milestone is reached; refresh "Where things stand" and its date. |
| `DECISIONS.md` | Every product, design and process decision, with the owner's words. | The owner decides or gives feedback. Same session, before you finish. |
| `TASKS.md` | Open work, owner decisions waiting, known issues. | You claim, finish, find or drop a task. |
| `PRODUCT_REQUIREMENTS.md` | What the app must do, with built / not built status. | A requirement is added or its status changes. |
| `ROADMAP.md` | Order of future versions. | The owner changes priorities. |
| `AGENTS.md`, `CLAUDE.md` | Rules for agents. | Only when the owner asks, or a rule proved wrong. Say so in your report. |

Rules for all of them:

- **Record only what is known.** Sources are the code, these files and the owner's own words. If something is unknown, write "unknown" or add it to `docs/MISSING_CONTEXT.md`. Never fill a gap with a guess.
- **Mark your own proposals** as proposals until the owner confirms them.
- **`DECISIONS.md` is append-only.** New rows go at the top with the next number. Never renumber or delete; to change a decision, add a row that names the one it replaces.
- **"D" numbers** such as D13 always mean `DECISIONS.md`. Cite requirement IDs with their file, e.g. "PRD D1".
- **Dates are absolute** (2026-12-28), never "last week".
- **If files disagree:** the code in `src/` shows what the app does; `DECISIONS.md` shows what the owner wants. Report the mismatch, do not silently pick one.
- **No secrets and no private details** in any tracked file: no API keys, tokens, passwords, email addresses, practice answers, career history, job-search targets or other people's personal details. Refer to "the owner". Private material stays in `data/private/`.
- Keep entries short. Move a finished task to "Done" in `TASKS.md` with its date.

## Repository map

| Path | What it is |
|---|---|
| `src/index.html`, `src/style.css`, `src/app.js` | **Source of truth.** Plain HTML/CSS/JS, no framework, no build tooling. |
| `dist/index.html` | Single-file build that gets deployed. Generated; never edit by hand. |
| `scripts/build_single_file.py` | Builds `dist/index.html` from `src/`. |
| `scripts/export_content.js` | Regenerates `content/frameworks.md`, `content/frameworks.json` and `content/question-banks.md` from `src/app.js`. |
| `tests/e2e/smoke.mjs` | Playwright smoke test against `dist/index.html`. |
| `content/` | Frameworks and question banks (generated), plus hand-written drafts named `*-draft.md`. |
| `prompts/` | Feedback and auto-pause prompts, with the output contract. |
| `design/` | Design canvas sources (`.dc.html`, Claude Design format) and screenshots. Reference only. |
| `legacy/` | Original Claude-dashboard speaking module. Reference only; do not run or delete. |
| `data/private/` | Owner's personal practice data. Git-ignored. Never commit, print in logs, or use as test fixtures. |
| `docs/` | Architecture, running, deployment, back-end plan, competitors, missing context. |

## Workflow for a change

1. Edit files in `src/` only.
2. `python3 scripts/build_single_file.py`
3. If frameworks or questions changed: `node scripts/export_content.js`
4. `cd tests/e2e && npm test` (first time: `npm install && npx playwright install chromium`).
5. Open `dist/index.html` in Chrome and look at it.
6. Update the knowledge files as the table above says.
7. Report what you tested (headless, mocked voices, typed input) and what still needs a real device.

## Rules

- **Do not rebuild or restructure the app.** Make targeted changes. Keep all existing features working.
- **Keep the storage key `answerFirst.v1`** and the backup JSON shape (`settings`, `qbank`, `answers`, `history`). Changing them loses users' data. Add a migration if the shape must change.
- **Keep the five-part feedback contract** in `prompt()`; `rewriteOf()` depends on part 4 being titled "Rewrite". Part titles stay English even when feedback is in Chinese.
- **Auto pauses must never change words.** Keep the `plain()` equality check.
- **The Settings key field stays empty by default** and stays out of exports.
- **Framework content** lives in the `FW` object in `src/app.js` (steps, rule, coach, ex, phrases, pitfalls, first, pool, lim). Add a framework there and to `GROUPS`; credit its source in the footer, README and `SOURCES`.
- **Design:** Caveat only for titles, questions, taglines and group labels; Nunito for everything people read at length or click. Watercolor palette in `src/style.css` `:root`. The scene is original art: do not add characters, scenes or names from any film studio.
- **Interface language is English.** Talk to the owner in Chinese, conclusion first.
- **Credits are required** for borrowed frameworks.
- **Single-file deploy:** `dist/index.html` must work when opened alone (GitHub Pages and the Claude artifact preview).
- No new runtime dependencies or CDNs without a decision entry. Google Fonts is the only external load.

## Back-end work

Follow `docs/BACKEND_PLAN.md`. The back end lives in its own folder (e.g. `worker/`), keeps keys in platform secrets, accepts only question + transcript (never a free-form prompt), and enforces per-IP limits. The front end must keep working without it ("Copy prompt" path).

## Who does what

| Who | Does |
|---|---|
| Owner | Product and design decisions, real-device testing, anything published (GitHub, Pages, keys, accounts). |
| Claude | Records decisions, prompts and coaching content, plans before a change, explains steps to the owner in Chinese, reviews Codex's changes. |
| Codex | Well-scoped implementation: one bug, one button, one test case, one back-end step. Reviews Claude's changes in turn. |

- One task at a time, one branch per task (`task/<short-name>`).
- Neither agent commits to `main`, pushes, or publishes without the owner's say-so.
