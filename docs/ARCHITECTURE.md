# Architecture

```
Browser (single page, no server)
├── UI: src/index.html + style.css + app.js  →  bundled into dist/index.html
├── Speech-to-text: Web Speech API (SpeechRecognition, en-US, continuous, interim results)
├── Read aloud / shadowing: speechSynthesis (voices filtered and ranked in app.js)
├── Storage: localStorage["answerFirst.v1"] = { settings, qbank, answers, history }
└── Feedback (optional): fetch → https://api.anthropic.com/v1/messages
        headers: x-api-key (user's own), anthropic-version 2023-06-01,
                 anthropic-dangerous-direct-browser-access: true
```

## app.js sections

| Section | Key names |
|---|---|
| Content | `QS`, `GROUPS`, `FW` (frameworks), `SOURCES`, `PRINCIPLES`, `FILLERS`, `HEDGES`, `LIMITS` |
| Storage | `KEY`, `DEF`, `load()`, `persist()` |
| Practice state machine | `st.state`: `idle` → `think` (3 s) → `rec` → `done`; `start()`, `go()`, `stop()` |
| Speech recognition | `micStart()`, `micStop()`, `live()`; restarts on `onend` while recording |
| Feedback | `prompt()`, `rewriteOf()`, `claude()`, `feedback()`, `copyPrompt()`, `pasteFeedback()` |
| Model answers | `editAnswer()`, `editChunks()`, `autoChunk()`, `parseChunks()` |
| Read aloud | `NOVELTY`, `voiceScore()`, `loadVoices()`, `curVoice()`, `say()`, `play()`, `shStop()` |
| Dialogs and settings | `openEditor()`, `openSettings()`, `exportData()`, `importData()` |
| Views | `modePicker()`, `fwBox()`, `checkBox()`, `answerBox()`, `practice()`, `answersList()`, `historyList()`, `render()` |

Rendering is a full re-render of `#main` via a tiny `h()` helper (no framework). Focus and caret are restored for the two text fields.

## Data shapes

```js
settings: { apiKey, model, lang: 'en'|'zh', profile, voice, rate, lim, mode, pause }
qbank:    [{ q }]
answers:  { [question]: { text, chunked?, keys?: string[], ts } }
history:  [{ ts, date, q, mode, secs, text, words, feedback? }]   // newest first, max 200
```
