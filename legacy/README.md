# legacy/

`claude-dashboard-speaking-module.js` is the original speaking-practice code, copied unchanged from the 英语口语 (English speaking) tab of the owner's "Next step" job-search dashboard, a Claude artifact. Well Said was extracted from it on 2026-12-28.

It is kept for reference only and does not run on its own. It relies on the Claude artifact runtime:

| Capability | Used for | Well Said replacement |
|---|---|---|
| `claude.use('dictation')` | speech-to-text | Web Speech API `SpeechRecognition` |
| `claude.use('sample')` | Claude feedback and auto pause marks | Anthropic API with the user's own key, or "Copy prompt" |
| `claude.use('tts')` | Claude voices for shadowing (buttery, airy, glassy, rounded) | browser `speechSynthesis` |
| `claude.use('db')` | saving answers, questions, practice log | `localStorage` plus export/import |

Its prompts are the ancestors of `prompts/`. Its question list `PROQ` includes credit-specific questions written for the owner; Well Said uses general questions instead.
