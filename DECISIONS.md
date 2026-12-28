# Decisions and owner feedback

Newest first. "Owner" is Irene Juan Li. Earlier entries come from the original dashboard work; their wording is summarized (see `docs/MISSING_CONTEXT.md`).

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
