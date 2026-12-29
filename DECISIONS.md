# Decisions and owner feedback

The record of what the owner decided and why, newest first. "Owner" is the person who owns this project.

How to use this file (full rules in `AGENTS.md` › Knowledge files):

- Add a row at the top of the newest section with the next number, in the same session the decision is made.
- Quote the owner's words where you have them. Label an agent's own proposal as a proposal.
- Never renumber or delete a row. To change a decision, add a new row that names the one it replaces.
- An entry marked **Open** has not been decided; do not act as if it had.

Entries D1–D8 come from the original dashboard work; their wording is summarized (see `docs/MISSING_CONTEXT.md`).

## Orca migration (2026-12-28)

| # | Decision | Why / owner's words |
|---|---|---|
| D47 | Release the reviewed batch (automatic punctuation, dictation help, spreadsheet export, wording): commit and merge, deploy the Worker and test punctuation with one real call, and only then push `main` to update the public site. The privacy text names who receives dictated text. | Owner approved on 2026-12-29, relayed by the coordinator. |
| D46 | After a dictated answer finishes, Claude adds punctuation, capitalization and sentence breaks while preserving every word; recording stays on-device and only text is sent. The automatic option is on by default and can be switched off in Settings. | Owner chose this fix after testing dictation, relayed in the implementation task, 2026-12-29. |
| D45 | Publish the site: overwrite the owner's existing public repository `irenejuanli/Well-said` with the current version (only the `main` branch is pushed) and serve it at `https://irenejuanli.github.io/Well-said/`. Pages serves `dist/` through a GitHub Actions workflow (`docs/DEPLOY_GITHUB_PAGES.md`); the workflow method is an agent's implementation choice, because branch deployment cannot serve `dist/`. | Owner approved publication on 2026-12-29, once the interface fixes passed review; relayed by the coordinator. |
| D44 | Before the repository goes public, every commit carries GitHub's anonymous noreply address under the name Irene Li instead of the owner's private email. Local history was rewritten before anything was pushed. | Owner decision, 2026-12-28, relayed by the coordinator. |
| D43 | Apply interface-review findings 1–5 before publication: simplify Settings and the after-answer actions, improve feedback scanning and retry placement, fix timer text spacing, and keep feedback loading/errors visible. Defer findings 6–10 until classmates have tried the site. | Owner chose the five “before publication” findings from the interface review, relayed by the coordinator, 2026-12-29. |
| D42 | Improve browser read-aloud and dictation only with free, built-in browser/device capabilities: no paid service, dependency, back-end work, real model call, or live-service request. | Owner chose the free route after finding the current read-aloud voice machine-like and dictation inaccurate and prone to stopping before the end, 2026-12-29. |
| D41 | Remove the six owner-only Claude artifact links before publication, while keeping the surrounding descriptions. | Owner decision relayed by the coordinator, 2026-12-28. |
| D40 | The project uses the MIT license under the name Irene Li. The approved first-person README introduction is public; `legacy/` is removed before publication; the page defaults to the deployed feedback service. | Owner approved these publication-preparation changes, 2026-12-28. |
| D39 | The back end is live in real mode on Cloudflare with `claude-haiku-5-5` (D34). Browser requests are accepted only from `https://irenejuanli.github.io`. Replaces D33's mock-only limit. | Owner approved deploying, one real test request, and "commit and merge" of the configuration, 2026-12-28, relayed by the coordinator. |
| D38 | Feedback uses a saved own Anthropic key first; otherwise, when configured, it uses the built-in Worker. The optional About you profile is not sent through the built-in service. | Owner approved connecting the page to `/feedback`, 2026-12-28. |
| D37 | Coordination: decisions are made in the WELL-SAID bot chat. Each task is merged into `main` as soon as it has passed review and is committed. Merges are local; pushing and publishing still need the owner's say-so (`AGENTS.md`). | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D36 | Backup import: when an imported item conflicts with a stored one, the **stored model answer wins**. A snapshot (backup download) is offered before any data is removed. Built on `task/import-merge`, merged into `main` 2026-12-28. | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D35 | The **40 impromptu topics** in `content/impromptu-topics-draft.md` are approved. Whether finance topics keep their own list or are mixed into the other three (D28) is not covered by this decision and stays open. | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D34 | Model for the pilot of the live feedback service: **Haiku 5.5**, with **Sonnet 5.6** selectable by one setting. | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D33 | Back end started: a Cloudflare Worker in `worker/` on branch `task/backend-feedback`. Local development with **mock replies only** until the owner approves deployment; no paid API calls before that. | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D32 | Budget for the live service: a one-off **US$5 prepaid** at Anthropic with auto-reload off; Cloudflare **free plan**. | Owner's decision, 2026-12-28, relayed by the coordinator; her exact words are not recorded here. |
| D31 | Owner tested D30 dictation with a real microphone and chose the simplest behavior, replacing D30's punctuation rule: dictation now adds **no automatic punctuation**; finalized chunks join with spaces and preserve recognizer punctuation. To reduce Chrome's chunk-start capitals, only the first word of a continued chunk is lowercased when it is on a compact built-in list of ordinary English words; likely names, `I`/its contractions, mixed-case and all-capital words stay unchanged. **Limit:** the list can miss ordinary words or preserve a false capital; meaning-based punctuation waits for the back end. | Owner: "断句我觉得好多了"; "还是不理想,退回最简单的做法(不自动加标点),等后端再做". |
| D30 | Owner reported that dictation breaks a sentence whenever she pauses: "他现在可以断句，但是他不是根据句子的语义在断句，而是根据我停顿……这个不太合理。比如说我在说一句话的时候，我中间停了一次，那这句话就变成了两句。" **Done on branch `task/ui-fixes-and-punctuation` (not yet merged), correcting D29's one-full-stop-per-chunk rule:** finalized recognizer chunks now use the silence from the prior chunk's end to the next chunk's first interim result, plus boundary words, before making an editable draft break: missing or weak evidence and under 1 s joins with a space, 1–4 s uses a comma, and 4+ s may end a sentence unless the words continue a clause. Every word is checked against `plain()`. **Limit:** this is still a rule, not an understanding of meaning; meaning-based punctuation waits for the back end. | Owner's real-microphone feedback, 2026-12-28. |
| D29 | Owner reviewed the current site and asked for all of the following to change. **Done on branch `task/ui-fixes-and-punctuation` (not yet merged):** question and Start moved to the top of the Practice card, options below; toast moved to the top of the window; Settings button no longer squeezed on phones; dictation now ends each chunk the recognizer finalizes with a full stop and a capital (a rule based on pauses, so a pause mid-sentence produces a wrong full stop; the transcript stays editable). **Not solved, need the back end:** natural voice (her Mac already offers Zoe (Premium) to Chrome, which the app ranks first, so the browser route has no better voice to give); feedback without copy and paste. **Open:** layout direction (D13) is still hers to choose. | Owner: "这些都要改"; "现在的声音还是机器化的,一点都不自然"; "听写我的文章之后,没有断句"; "怎么能够连到给这个 feedback". |
| D28 | Finance topics get **no separate, switch-off group** in the impromptu mode; Claude's proposal in D26 is rejected. **Open:** whether finance stays as one of the four topic lists approved in D26 or its topics are mixed into the other three. | Owner: "金融题不单独成组". |
| D27 | Six knowledge files (`README.md`, `PROJECT_CONTEXT.md`, `AGENTS.md`, `CLAUDE.md`, `TASKS.md`, `DECISIONS.md`) are the project's persistent memory. `AGENTS.md` holds the rules for reading and updating them; each fact lives in one file; no credentials or sensitive personal information in them. The owner's name was taken out of these files (it remains in `LICENSE`). | Owner asked for a persistent knowledge system built from existing materials, concise, without duplication or invented information, and excluding credentials and sensitive personal or customer information. |
| D26 | Impromptu speaking length: **60 seconds or 2 minutes** (user picks). Topic bank in **four groups**: finance and markets, workplace situations, behavioral, opinions and warm-ups. Draft of 40 topics in `content/impromptu-topics-draft.md`; individual topics still to be reviewed by the owner. | Owner: "60秒或2分钟,上面的四类方向可以". Claude's own proposals, not yet confirmed: finance topics as a group users can switch off; the owner's credit-specific questions from `legacy/` stay in her private question bank. |
| D25 | Details for the new modes. **Impromptu:** 20 seconds of preparation; topics from workplace situations, finance situations and behavioral questions; owner asked Claude to recommend a topic bank (draft pending her approval). **Mock interview:** follow-up questions based on her answer, at most two. **Avatar interviewer** may be added (no longer a non-goal). **Timing:** build these after the back end, not on "Copy prompt". Roadmap slot moved from v1.2 to v2.1. | Owner: "虚拟形象面试官可以加进去"; "即兴演讲的准备时间是20秒"; topics "在金融场景下,或者在工作场景下一些 behavior 的"; "模拟面试可以根据我的回答追问,但是限制在两个以内"; "现在的 copy prompt 方式我不满意,我希望等后端做好之后再上". Speaking length settled in D26. Not decided: what happens to Copy prompt in the existing app (owner asked Claude to recommend; see `TASKS.md`). |
| D24 | **Impromptu speaking** and **mock interviews** go on the roadmap (first as v1.2; moved to v2.1 by D25). Moves "mock interviewer follow-up questions" out of "Later, only if users ask". | Owner: "把即兴演讲和模拟面试记入路线图". She describes Well Said as covering spoken English, mock interviews, impromptu speaking, communication skills and personalized feedback. |

## Standalone website (2026-12-28)

| # | Decision | Why / owner's words |
|---|---|---|
| D23 | Plan the back end as a **Cloudflare Worker** (`/feedback`, later `/speak`), keys in encrypted variables, fixed prompts, per-IP limits, provider spending caps. Claude API for feedback; a separate TTS provider (e.g. Google Cloud) for voices, because the Claude API has no text-to-speech. | Owner wants to learn back-end development and asked whether her own Claude API with a cap is affordable. Not started. |
| D22 | Browser voices for now; hide novelty voices, rank the most natural first, suggest downloading Premium voices. | Owner found the macOS voice list "very strange" and asked for a normal, natural voice. She downloaded a Premium voice. Accepted that other users' voices depend on their device. |
| D21 | Add **STAR, Present–Past–Future, SCQA, What · So what · Now what**, each with coach tips like ACQ; group modes into *Interviews* and *Views and updates*. PREP and BLUF left out as too close to PRO/ACQ. | Owner asked for more typical answer frameworks "with the basic coaching content, like ACQ". |
| D20 | No accounts for now. Show "saved in this browser only" with an Export backup button. Revisit accounts (Supabase + Google sign-in) if users ask for sync. | Owner asked where answers are stored and whether to build sign-up/login; agreed to the notice. |
| D19 | The deployed code contains no API key; users may add their own key, stored only in their browser. | Owner asked to confirm the API key is not exposed. Verified. |
| D18 | Deploy as a **static site on GitHub Pages**, single `index.html`. | Owner chose GitHub Pages / personal website for sharing and portfolio. |
| D17 | Font pairing **option 2: Caveat (titles) + Nunito (body)**. | Owner chose "2". Agreed handwriting only for titles; answers and buttons in a clear rounded font. |
| D16 | Name **Well Said**, subtitle *A calm coach for clear, confident speaking.* | Owner: "很喜欢" (loves it). Chosen over Pause & Say, First Breath, Composure, Plainspoken. Avoid Poised, Yoodli, Orai (existing products) and 好好说话 (existing Chinese brand). |
| D15 | Scope widened from interview answers to a general communication / presentation coach. | Owner: the app is "not only for interviews… articulate, presentation, communication coach". |
| D14 | **Hand-painted, soft watercolor** visual style (original artwork). | Owner asked for a soft, hand-drawn style like Miyazaki films. Implemented as an original pastoral scene with no studio characters or names. |
| D13 | Three layout directions explored on the design canvas (A Focus studio, B Guided coach, C Scorecard) plus D Watercolor. Suggested combination: A's recording screen, B's review screen, C as a progress page. | **Open:** owner has not chosen a layout; the shipped app keeps the single-card layout in the watercolor style. |
| D12 | Feedback without a key via "Copy prompt" + "Paste feedback"; optional own key. No back end in v1. | Zero cost and zero risk for the owner; works for anyone. |
| D11 | English interface; feedback language selectable (English / 简体中文). | Portfolio audience is US recruiters; owner and many users read Chinese. |
| D10 | Single-file build (CSS and JS inlined). | The Claude artifact preview did not load separate files ("only a few lines of text"). Also simplest for GitHub upload. |
| D9 | Credit Vinh Giang for ACQ/PRO, Barbara Minto for SCQA, Rolfe et al. for What/So what/Now what. | Honesty about sources; portfolio credibility. |

## Original dashboard module (mid to late December 2026)

| # | Decision | Owner feedback |
|---|---|---|
| D8 | ACQ and PRO modes, 3-second pause, filler and first-sentence checks. | Owner pasted notes on Vinh Giang's video and asked for a function to practice the two frameworks. |
| D7 | Pause marks `/` and `//` plus key points for memorizing. | Owner asked for chunking / 断句 and key points. |
| D6 | Users write their own question bank; preset person- and role-specific questions removed. | "删掉人和岗位问题,自己加问题". |
| D5 | Time limits 90 s, 2 min, 3 min (60 s added later). | Owner asked for 90 s / 2 min / 3 min. |
| D4 | Standard answers are editable by the user. | "让我自己去改标准答案". |
| D3 | Shadowing uses the standard answer, not Claude's rewrite. | "跟读标准答案版". |
| D2 | Claude voices only; macOS system voices such as Samantha removed. | "去掉美式 Samantha, Claude 自己的比较好用". Not possible outside Claude, hence D22. |
| D1 | Speaking practice with dictation, Claude feedback, read-aloud and shadowing. | Owner wanted daily English practice for interviews. |

## Standing preferences

- Conclusion first, in Chinese, when Claude reports to the owner; English for app copy.
- Do not overclaim: say what was and was not tested.
- Personal paragraph in README must be in the owner's own words (current text is a draft).
- LICENSE is MIT under the owner's name; she may remove it if she does not want open source.
- Agents do not modify, delete, install, commit or publish without the owner's approval; commits and pushes are asked for each time.
