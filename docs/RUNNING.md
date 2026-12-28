# Running locally

No install is needed to use the app.

- **Quickest:** open `dist/index.html` in Chrome. Allow the microphone when asked.
- **If the microphone does not work from a file:** serve the folder.
  ```bash
  cd dist && python3 -m http.server 8000
  # open http://localhost:8000
  ```

## Developing

```bash
# after editing src/
python3 scripts/build_single_file.py      # writes dist/index.html
node scripts/export_content.js            # only if frameworks/questions changed

# tests (first time)
cd tests/e2e && npm install && npx playwright install chromium
npm test
```

Requirements: Python 3.8+, Node 18+. On the owner's Mac, Node was installed with Homebrew on 2026-12-28 (`brew install node`); the smoke test passed there the same day. The smoke test mocks voices and types the answer, so it needs no microphone or network (Google Fonts may fail to load offline; that is fine).

## Better voices on a Mac

System Settings › Accessibility › Spoken Content (or Read & Speak) › System voice › Manage Voices (or the ⓘ button), download an English voice marked **Premium** or **Enhanced** (e.g. Ava, Zoe), quit and reopen the browser. Alternative: VoiceOver Utility › Speech › Voice › Customize…
