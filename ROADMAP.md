# Roadmap

## v1.0 Ship the front end (now)

- Upload `dist/index.html`, `README.md`, `LICENSE` to a public GitHub repo `well-said`; turn on GitHub Pages.
- Owner tests on her Mac in Chrome: dictation, Premium voice, export/import.
- Import the owner's own answers from `data/private/my-practice-backup.json` (local only).
- Share with 3–5 classmates; collect friction points.

## v1.1 Polish from first users

- Decide the layout direction (A/B/C/D on the design canvas). Candidate: guided review screen that maps the answer onto the framework steps (direction B).
- "Shadow the rewrite" straight from feedback, before saving.
- Mobile and Safari testing; accessibility pass.
- Optional Chinese interface.

## v2.0 Back end (learning project)

Cloudflare Worker, step by step (see `docs/BACKEND_PLAN.md`):

1. Hello-world Worker deployed.
2. `/feedback` calling the Claude API with a key in encrypted variables.
3. Front end uses the Worker, so users need no key.
4. Rate limits (per IP per day) and origin check.
5. `/speak` with cloud text-to-speech and audio caching.
6. Spending caps at each provider; document costs in README.

## v2.1 New practice modes (after the back end; decisions D24, D25)

The owner is not satisfied with the "Copy prompt" route, so these modes wait for the v2.0 Worker and are not built on Copy prompt.

- **Impromptu speaking.** 20 seconds of preparation, then speak. Topics from workplace situations, finance situations and behavioral questions. Then 60 seconds or 2 minutes to speak. Four topic groups approved (D26); 40 draft topics in `content/impromptu-topics-draft.md` await the owner's review.
- **Mock interview.** The interviewer asks follow-up questions based on the answer, at most two per question.
- **Avatar interviewer.** Now in scope (was a non-goal). Design, provider and cost not yet explored; build after the text/voice mock interview works.

## v2.2 Progress

- Progress page (direction C): time to first point, filler trend, streaks.
- Vocal variety drills (pace, volume, emphasis) from the original notes.

## Later, only if users ask

- Accounts and sync (Supabase + Google sign-in), privacy policy, account deletion.
