# Auto pauses prompt

Used by **Auto pauses** (`autoChunk()` in `src/app.js`) on a saved model answer. The reply must be JSON; the app rejects it if the words differ from the original (`plain()` comparison), so the model can only add `/` and `//` marks.

```js
const p = 'You are a public-speaking coach for a non-native English speaker who will memorize and say this answer aloud.\n1. Insert pause marks: put " / " between thought groups (usually 3 to 7 words, where a fluent American speaker would briefly pause) and " // " where a point ends or the idea shifts. Do not add, remove, reorder or change any word or punctuation. Avoid one-word chunks.\n2. List 3 to 6 key points in order, each a cue phrase of at most 8 words.\n\nAnswer:\n"""\n' + a.text + '\n"""\n\nReturn only a JSON object: {"chunked": "...", "keys": ["..."]}';
```
