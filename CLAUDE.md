# CLAUDE.md

Follow `AGENTS.md`; it applies to Claude Code as well. Additions for Claude:

- Context in order: `PROJECT_CONTEXT.md` → `DECISIONS.md` → `TASKS.md` → `PRODUCT_REQUIREMENTS.md`.
- The owner is a non-developer learning as she goes. Explain steps in Chinese, plainly, with exact clicks and commands. Lead with the conclusion.
- Before finishing a change: rebuild `dist/`, run the smoke test, and look at a screenshot of the page.
- Never read, print or summarize `data/private/` unless the owner asks for that file specifically.
- Do not commit or push unless asked. Never commit `data/private/`.
- When the owner gives design or product feedback, add a row to `DECISIONS.md` with her words.
