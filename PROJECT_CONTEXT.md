# Project context

## What Well Said is

**Well Said** is a calm, browser-only speaking coach for interviews, presentations and everyday workplace conversations. It trains three habits that make a speaker sound sure of their judgment:

1. **Pause before you speak** (a 3-second countdown before recording).
2. **Lead with your answer** (frameworks that put the conclusion first).
3. **Take a clear position** (feedback that flags hedging and softeners).

Then it closes the loop: feedback → rewrite → saved model answer → pause marks → shadowing aloud → rehearse from memory.

Tagline: *A calm coach for clear, confident speaking.*

## Who it is for

- **Primary:** non-native English-speaking professionals and MBA students preparing for interviews, networking and meetings in English. They know what they want to say but, under pressure, explain their reasoning before their conclusion and fill silence with "I think", "maybe", "it depends".
- **Secondary:** anyone who wants structured speaking practice: STAR stories, "Tell me about yourself", giving a view in a meeting, briefing a leader, reacting to news.

The owner is the first user. She built it while preparing for interviews in her second language.

The owner describes the product's scope as spoken English, mock interviews, impromptu speaking, communication skills and personalized feedback (D24). Mock interviews and impromptu speaking are planned, not built.

## Use cases

| Situation | Mode |
|---|---|
| Behavioral question ("Tell me about a time…") | STAR |
| "Tell me about yourself" / "Walk me through your resume" | Present–Past–Future |
| Direct "why" question in an interview or coffee chat | ACQ |
| Giving an opinion or recommendation in a meeting | PRO |
| Analysis or proposal to a senior listener | SCQA |
| Status update or reacting to a market event | What · So what · Now what |
| Anything else | Free answer |

## History

| Date | Milestone |
|---|---|
| Dec 2026 (mid) | Built as the 英语口语 (English speaking) tab inside the owner's "Next step" job-search dashboard, a Claude artifact: dictation, Claude feedback, shadowing with Claude voices, per-question model answers, own question bank, 90 s / 2 / 3 min timers, pause marks and key points. |
| 2026-12-24 | Added ACQ and PRO modes, the 3-second pause and filler counts, inspired by Vinh Giang's talk on communication mistakes. |
| 2026-12-28 | Extracted into a standalone static website ("Answer First", then renamed **Well Said**), redesigned in a hand-painted watercolor style, four more frameworks added (STAR, Present–Past–Future, SCQA, What · So what · Now what), voice filtering, local-data notice. Prepared for GitHub Pages. |

| 2026-12-28 | Migrated from Claude Projects into Orca. Local git repository created; Node installed; smoke test passing. Impromptu speaking, mock interview and avatar interviewer added to the roadmap (D24–D26). |

The original dashboard code is in `legacy/`.

## Why it exists (portfolio angle)

Most AI speaking coaches (Yoodli, Poised, Orai) score *how* you sound: pace, filler words, tone. Well Said focuses on *what you say first* and turns feedback into a rehearsed answer. It needs no account, keeps data in the browser, and is free and open source. As a portfolio piece it shows product judgment (a specific problem for a specific user), AI prompt design, and privacy-by-design.

## Where things stand (2026-12-28)

- **Front end:** complete. Smoke test passes in headless Chromium with mocked voices and typed input. Microphone dictation and real voices were tested only by the owner on her Mac, before the migration.
- **Repository:** local git only, branch `main`. Nothing pushed. Not deployed; the GitHub username and live URL are unknown.
- **Back end:** not started. Feedback works through "Copy prompt" (paste into Claude or ChatGPT) or the user's own Anthropic key. The owner is not satisfied with "Copy prompt" and wants to learn back-end work: a Cloudflare Worker for feedback without a user key, then cloud text-to-speech (`docs/BACKEND_PLAN.md`).
- **Planned after the back end:** impromptu speaking, mock interview with up to two follow-up questions, avatar interviewer (`ROADMAP.md` v2.1).
- **No users yet** besides the owner.

## Where to look next

| Need | File |
|---|---|
| What the owner decided | `DECISIONS.md` |
| What to work on | `TASKS.md` |
| What the app must do | `PRODUCT_REQUIREMENTS.md` |
| Order of future work | `ROADMAP.md` |
| What is unknown or was left out | `docs/MISSING_CONTEXT.md` |
| Rules for agents | `AGENTS.md` |
