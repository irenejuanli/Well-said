# What this package could not include

Compiled on 2026-12-28 from the working session that built Well Said. Items below were not available, or were left out on purpose.

## Not accessible

- **Early conversation detail.** The session that built the speaking module (mid to late December 2026) was long and was partly compacted into a summary. Decisions are recorded here as summarized; exact wording of some early feedback is lost.
- **Other chats and projects.** Anything discussed in separate Claude conversations, ChatGPT, Orca, Codex or elsewhere was not visible.
- **Data in users' browsers.** Well Said stores practice in each browser's `localStorage`. Nothing anyone (including the owner) practiced in the standalone app could be read from here. Export it from the app (**History › Export backup**) and add it yourself if wanted.
- **Deployment state.** Whether the GitHub repository and GitHub Pages site exist yet, the GitHub username and the live URL are unknown. README still has `<your-username>` placeholders.
- **Real-device testing.** Microphone dictation, speech playback and Premium voices were tested by the owner on her Mac, not here. Automated checks ran in headless Chromium with mocked voices and typed answers.
- **User feedback beyond the owner.** No classmates or outside testers had tried it yet.

## Left out on purpose

- **Secrets.** No API keys, passwords or tokens exist in the code or docs. The app's key field is empty by default and keys are never exported.
- **The rest of the "Next step" dashboard.** Job-search records, contacts, notes and plans are unrelated to Well Said and personal.
- **Practice log from the dashboard** ("speaks": dated transcripts and Claude feedback). Personal and not needed to run the app; can be exported on request.
- **Owner's model answers** are included only under `data/private/` (git-ignored), because they contain career history.

## Available elsewhere, not copied

- Design canvas "Answer First design options" (Claude Design): https://claude.ai/artifact/YbsTX4DtErQfMCN8Wf4Wx3. Its source files are in `design/canvas/`.
- Preview of the app as a Claude artifact: https://claude.ai/artifact/MZ8u9qhpRWCaK6gSzoM6MZ (owner-only).
- Original dashboard: https://claude.ai/artifact/EZNPJKZk5SPJZ6WzenxGjE (owner-only).
