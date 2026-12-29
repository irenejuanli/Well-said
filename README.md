# Well Said

Hi, I'm Irene. English is my second language, and I built Well Said because I wanted a place to practice speaking clearly under time pressure: answer first, then context, then a question. I'm not a software engineer. I designed the product, directed AI coding agents to build it, and made the key decisions along the way. It's free to try, and I'd love your feedback.

*A calm coach for clear, confident speaking.*

A browser-based speaking coach for interviews, presentations and everyday workplace conversations. It trains three habits that make a speaker sound sure of their judgment: **pause before you speak, lead with the answer, and take a clear position.**

**Live demo:** https://irenejuanli.github.io/Well-said/

## What it does

- **Six frameworks plus free practice**, each with steps, coach tips, an example, useful phrases and its own question set
  - Interviews: **STAR** for behavioral questions; **Present–Past–Future** for "Tell me about yourself"; **ACQ** (Answer, Context, Question) for direct questions.
  - Views and updates: **PRO** (Position, Reason, Open) for opinions; **SCQA** (Situation, Complication, Question, Answer) for analysis and recommendations; **What · So what · Now what** for updates and reacting to news.
- **Pause training:** a 3-second countdown before recording.
- **Live transcription and a timer** (60 seconds to 3 minutes).
- **Instant checks:** your first sentence, filler words, and in PRO mode phrases that soften your position.
- **AI feedback** organized by the framework, with a rewrite. No key needed ("Copy prompt" into Claude or ChatGPT), or add your own Anthropic key.
- **Model answers:** save a rewrite, mark pauses with `/` and `//`, list key points, shadow phrase by phrase, or hide the text to rehearse from memory.
- **History, export and import.** Everything stays in your browser.

## How it differs

Most AI speaking coaches score *how* you sound: pace, filler words, tone. Well Said focuses on *what you say first*, then closes the loop: rewrite, save as your model answer, mark pauses and rehearse it aloud. No account, local data, free and open source.

## Repository

| Path | Contents |
|---|---|
| `src/` | Source: `index.html`, `style.css`, `app.js` |
| `dist/index.html` | Deployable single file (built from `src/`) |
| `content/` | Frameworks and question banks (generated from `src/app.js`), plus drafts for planned modes |
| `prompts/` | AI coaching prompts and output contract |
| `design/` | Design explorations and screenshots |
| `docs/` | Architecture, running, deployment, back-end plan, competitors, missing context |
| `tests/e2e/` | Playwright smoke test |
| `scripts/` | Build and content-export scripts |
| `data/` | Notes on personal practice data, which is kept out of the repository |

## Project knowledge

| File | Read it for |
|---|---|
| `PROJECT_CONTEXT.md` | Purpose, users, history and current status |
| `DECISIONS.md` | Product and design decisions and the reasons behind them |
| `TASKS.md` | Open work and known issues |
| `PRODUCT_REQUIREMENTS.md`, `ROADMAP.md` | What is built, what is planned, in what order |
| `AGENTS.md`, `CLAUDE.md` | Rules for AI coding agents working in this repository |

## Run

Open `dist/index.html` in Chrome, or serve it: `cd dist && python3 -m http.server 8000`. Development and tests: `docs/RUNNING.md`. Deployment: `docs/DEPLOY_GITHUB_PAGES.md`.

## Planned

Impromptu speaking and a mock interview with follow-up questions. See `ROADMAP.md`.

## Privacy

Practice data stays in your browser's `localStorage`. With Add punctuation automatically on, dictated transcript text is sent to the Well Said service and Anthropic when you finish speaking; turn it off in Settings. Built-in feedback sends your question and answer text to the Well Said service and Anthropic. The Well Said service does not store any of this text; Anthropic handles it under its API terms. If you add your own Anthropic key, punctuation and feedback requests go only to Anthropic. Your optional profile is not sent to the Well Said service. You can instead use your own Anthropic key, which stays in your browser and is sent only to `api.anthropic.com`, or use Copy prompt; exported backups leave the key out.

## Design

Hand-painted watercolor look: a quiet sky-and-meadow background drawn with SVG filters, handwritten titles in Caveat and clear rounded body text in Nunito.

## Credits

- ACQ and PRO: Vinh Giang, ["You're Making These Communication Mistakes (Without Knowing)"](https://www.youtube.com/watch?v=aA3O-mczM_8).
- SCQA: Barbara Minto, *The Pyramid Principle*.
- What · So what · Now what: the reflective model of Rolfe, Freshwater and Jasper.
- STAR and Present–Past–Future: widely used interview structures.

Independent practice tool, not affiliated with any of these authors.

## License

[MIT License](LICENSE).
