# Instructions for coding agents (Codex, Claude Code, Orca)

Read `PROJECT_CONTEXT.md` first, then `DECISIONS.md` before changing behavior or look.

## Repository map

| Path | What it is |
|---|---|
| `src/index.html`, `src/style.css`, `src/app.js` | **Source of truth.** Plain HTML/CSS/JS, no framework, no build tooling. |
| `dist/index.html` | Single-file build that gets deployed. Generated; never edit by hand. |
| `scripts/build_single_file.py` | Builds `dist/index.html` from `src/`. |
| `scripts/export_content.js` | Regenerates `content/*.md` and `content/frameworks.json` from `src/app.js`. |
| `tests/e2e/smoke.mjs` | Playwright smoke test against `dist/index.html`. |
| `content/` | Frameworks and question banks as readable docs (generated). |
| `prompts/` | Feedback and auto-pause prompts, with the output contract. |
| `design/` | Design canvas sources (`.dc.html`, Claude Design format) and screenshots. Reference only. |
| `legacy/` | Original Claude-dashboard speaking module. Reference only; do not run or delete. |
| `data/private/` | Owner's personal practice data. Git-ignored. Never commit, print in logs, or use as test fixtures. |
| `docs/` | Architecture, running, deployment, back-end plan, competitors, missing context. |

## Workflow

1. Edit files in `src/` only.
2. `python3 scripts/build_single_file.py`
3. If frameworks or questions changed: `node scripts/export_content.js`
4. `cd tests/e2e && npm install && npx playwright install chromium && npm test` (first run), then `npm test`.
5. Open `dist/index.html` in Chrome and look at it.
6. Update `TASKS.md` / `DECISIONS.md` when behavior or design changes.

## Rules

- **Do not rebuild or restructure the app.** Make targeted changes. Keep all existing features working.
- **No secrets.** Never write an API key, token or password into any file. The Settings key field must stay empty by default and stay out of exports.
- **Keep the storage key `answerFirst.v1`** and the backup JSON shape (`settings`, `qbank`, `answers`, `history`). Changing them loses users' data. Add a migration if the shape must change.
- **Keep the five-part feedback contract** in `prompt()`; `rewriteOf()` depends on part 4 being titled "Rewrite". Part titles stay English even when feedback is in Chinese.
- **Auto pauses must never change words.** Keep the `plain()` equality check.
- **Framework content** lives in the `FW` object in `src/app.js` (steps, rule, coach, ex, phrases, pitfalls, first, pool, lim). Add a framework there and to `GROUPS`; credit its source in the footer, README and `SOURCES`.
- **Design:** Caveat only for titles, questions, taglines and group labels; Nunito for everything people read at length or click. Watercolor palette in `src/style.css` `:root`. The scene is original art: do not add characters, scenes or names from any film studio.
- **Interface language is English.** Talk to the owner in Chinese, conclusion first.
- **Credits are required** for borrowed frameworks.
- **Single-file deploy:** `dist/index.html` must work when opened alone (GitHub Pages and the Claude artifact preview).
- No new runtime dependencies or CDNs without a decision entry. Google Fonts is the only external load.
- Report honestly what you tested (headless, mocked voices, typed input) and what still needs a real device.

## Back-end work

Follow `docs/BACKEND_PLAN.md`. The back end lives in its own folder (e.g. `worker/`), keeps keys in platform secrets, accepts only question + transcript (never a free-form prompt), and enforces per-IP limits. The front end must keep working without it ("Copy prompt" path).

## Claude and Codex working together

The git root is this folder (`well-said/`). Open this folder, not its parent, so these instructions load.

| Who | Does |
|---|---|
| Owner (Irene) | Product and design decisions, real-device testing, anything published (GitHub, Pages, keys, accounts). |
| Claude | Records decisions, prompts and coaching content, plans before a change, explains steps to the owner in Chinese, reviews Codex's changes. |
| Codex | Well-scoped implementation: one bug, one button, one test case, one back-end step. Claude's changes are reviewed by Codex in turn. |

- One task at a time, one branch per task (`task/<short-name>`). Claim it in `TASKS.md` before starting and tick it off when done.
- Every change: edit `src/` only, rebuild `dist/`, run the smoke test, say what was and was not tested.
- Neither agent commits to `main`, pushes, or publishes without the owner's say-so. Neither touches `data/private/`.
