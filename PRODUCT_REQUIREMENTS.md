# Product requirements: Well Said

Status key: ✅ built · 🟡 partial · ⬜ not started

## 1. Goals

- G1. A speaker states their conclusion or position in the first sentence.
- G2. A speaker pauses to form a view instead of thinking out loud.
- G3. Every practice session can end with a better answer the speaker has rehearsed aloud.
- G4. Zero setup: no account, no install, free; works in a modern browser.
- G5. The speaker's data stays on their device unless they choose otherwise.

Non-goals for now: live meeting overlays, accent or pronunciation scoring, team or enterprise features.

## 2. Practice flow

| ID | Requirement | Status |
|---|---|---|
| P1 | Choose a mode: Free answer, or one of six frameworks grouped as *Interviews* (STAR, Present–Past–Future, ACQ) and *Views and updates* (PRO, SCQA, What · So what · Now what). | ✅ |
| P2 | Each framework shows steps, a one-line rule, coach tips (open by default), a worked example, useful phrases and five general principles. | ✅ |
| P3 | Each framework has its own question bank; users can add and remove their own questions; "Random question". | ✅ |
| P4 | Timer: 60 s, 90 s, 2 min, 3 min. Switching framework sets its default (STAR 2 min; Present–Past–Future and SCQA 90 s; others 60 s). | ✅ |
| P5 | Optional 3-second "don't speak yet, decide your first sentence" countdown with "Ready, start" and "Cancel". On by default. | ✅ |
| P6 | Live speech-to-text while recording; a saved English accent choice; "Type instead" fallback; auto-stop at the time limit; transcript editable afterwards. If a browser ends a session early, restart while recording remains active and preserve its final interim words. When automatic punctuation is on, a finished dictated transcript is sent as text for punctuation, capitalization and sentence breaks; every word must remain unchanged and the user can edit it. Dictation otherwise joins finalized chunks with spaces and keeps recognizer punctuation; ordinary chunk-start words may be lowercased to avoid Chrome's false mid-sentence capitals. | ✅ (Chrome/Edge best) |
| P7 | Instant checks after an answer: duration, words, words per minute; first sentence shown against the framework's label; filler counts; softener counts in PRO. | ✅ |
| P8 | **Impromptu speaking mode:** 20-second preparation countdown, then 60 seconds or 2 minutes to speak; four topic groups (finance and markets, workplace, behavioral, opinions and warm-ups); draft bank in `content/impromptu-topics-draft.md`. Needs the back end. `DECISIONS.md` D24–D26. | ⬜ |
| P9 | **Mock interview mode:** interviewer asks at most two follow-up questions based on the answer. Needs the back end. | ⬜ |
| P10 | **Avatar interviewer** for the mock interview. Not yet designed. | ⬜ |

## 3. Feedback

| ID | Requirement | Status |
|---|---|---|
| F1 | Five-part feedback: framework check per step (quoting the transcript) · coach notes on common mistakes and fillers · three phrase fixes · rewrite in framework order within the time limit · one thing to practice next. Contract in `prompts/feedback-prompt.md`. | ✅ |
| F2 | Without a key: "Copy prompt" builds the full prompt; "Paste feedback" stores the reply. | ✅ |
| F3 | With the user's Anthropic key (Settings): feedback in the page. Key stored only in the browser, sent only to api.anthropic.com, never exported. | ✅ |
| F4 | Feedback language: English or Simplified Chinese (part titles stay English so parsing works). | ✅ |
| F5 | Optional "About you" profile to tailor feedback. | ✅ |
| F6 | Feedback without the user's own key, via a back end with fixed prompts, rate limits and a spending cap. | ✅ |

## 4. Model answers and rehearsal

| ID | Requirement | Status |
|---|---|---|
| M1 | Save the rewrite, or your own answer, or a hand-written answer, as the model answer for a question; edit or delete it. | ✅ |
| M2 | Pause marks: `/` short, `//` long; edit by hand or "Auto pauses" with a key. The app refuses marks that change any word. | ✅ |
| M3 | Key points list shown above the answer. | ✅ |
| M4 | Read aloud: Listen, Shadow by sentence (gap after each sentence), Shadow by phrase (gap after each marked chunk), click a sentence to replay. Speed: Slow (0.85) / Natural (0.9) / Normal (1.0). | ✅ |
| M5 | Voices: novelty and robotic system voices hidden; for English, automatically prefer Natural/Neural/Premium/Enhanced/Online, then Google, then the platform default. Settings lists the available voices, remembers a choice with automatic fallback when it is missing, and offers a sample; it also explains Edge/Mac free voice options. | ✅ |
| M6 | "Hide to memorize": show only the first word of each chunk. | ✅ |
| M7 | Natural cloud voices identical on every device. | ⬜ (needs back end) |

## 5. Data and privacy

| ID | Requirement | Status |
|---|---|---|
| D1 | Everything in `localStorage` under key `answerFirst.v1` (keep this key: existing users' data depends on it). | ✅ |
| D2 | History of the last 200 answers with mode tag; delete single entries; save a rewrite from history. | ✅ |
| D3 | Notice in History: data lives in this browser only, with "Export backup". | ✅ |
| D4 | Export and import a JSON backup (key excluded): preview a Merge or Replace choice; Replace saves a backup first, and Merge does too if the 200-entry cap would remove stored history. Delete all data. | ✅ |
| D5 | Accounts and sync across devices. | ⬜ deferred (see `DECISIONS.md`) |

## 6. Design

- Hand-painted watercolor look: sky, clouds, layered green hills, a small tree and a red-roofed cottage, drawn with SVG filters, plus a paper texture. Original artwork, inspired by soft pastoral animation; no characters, scenes or names from any studio.
- Fonts: **Caveat** for titles, questions, taglines and group labels; **Nunito** for answers, buttons and body text. Handwriting never for long text or controls.
- Palette: cream paper `#f6f0e1`, ink `#3a3129` / `#4a3f35`, grass green `#3f5a4a` (primary), soft brick red `#d9776a` (highlight), pale green boxes `#e3ebdc`.
- Cards: semi-transparent cream, slightly uneven corner radii.
- English interface. Credits for every framework in the footer and README.

## 7. Platform

- Static site, no build step for users; `dist/index.html` is one self-contained file.
- Browsers: Chrome and Edge fully; Safari without reliable speech recognition (typing works); mobile layout responsive (not yet tested on devices).
- Accessibility: real buttons and labels, focus ring, reduced-motion respected for the toast. Further audit pending.
