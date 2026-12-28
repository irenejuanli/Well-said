# Skills, agents and workflows

No custom skills, agents or automations were created for Well Said. What exists:

| Item | Where | Status for migration |
|---|---|---|
| Build script (bundle `src/` into one file) | `scripts/build_single_file.py` | Use as is. |
| Content export (frameworks, question banks) | `scripts/export_content.js` | Use as is. |
| Smoke test (Playwright) | `tests/e2e/smoke.mjs` | Use as is; add cases as features grow. |
| Visual checks | Screenshots taken in headless Chromium during development | Recreate with the smoke test's screenshot output. |
| Claude artifact preview | https://claude.ai/artifact/MZ8u9qhpRWCaK6gSzoM6MZ (owner-only) | Optional. Refresh by publishing `dist/index.html`; mic, downloads and clipboard are blocked there. |
| Design canvas (Claude Design) | https://claude.ai/artifact/YbsTX4DtErQfMCN8Wf4Wx3, sources in `design/canvas/` | Reference. |
| Original dashboard module | Claude artifact "Next step", code in `legacy/` | Reference. Uses Claude runtime capabilities (dictation, sample, tts, db). |

The owner's other Claude automations (for example a scheduled LinkedIn-to-dashboard sync) belong to the job-search dashboard, not to Well Said, and are not included.

Suggested agent workflow in the new repo: see `AGENTS.md` › Workflow.
