# Deploy to GitHub Pages

The site is live at `https://irenejuanli.github.io/Well-said/` (capital W: the repository is `irenejuanli/Well-said`). Published 2026-12-29 (D45).

## How it is published

The whole repository is pushed to GitHub, and a GitHub Actions workflow (`.github/workflows/pages.yml`) uploads the `dist/` folder as the site. So the site root is `dist/index.html`. Nothing is built on GitHub: `dist/index.html` is the committed single-file build.

Why this method: Pages "Deploy from a branch" can only serve the repository root or `/docs`, and the built page lives in `dist/`. The workflow uses only GitHub's own Pages actions, is free for a public repository, and adds nothing to the app.

Repository setting (already made): **Settings › Pages › Source: GitHub Actions**.

## Updating the site

1. Change `src/`, rebuild `dist/` and run the tests (`AGENTS.md` › Workflow for a change).
2. Commit and merge into `main`.
3. Push the `main` branch only, by name: `git push origin main`.
4. GitHub runs the workflow (repository › **Actions** tab; about one minute). Then hard-refresh the site with Cmd+Shift+R.

## Rules for pushing

- Push only `main`, by name. Never use `--all`, `--mirror`, `--tags`, or a refspec that includes `refs/orca`: local Orca checkpoint refs and old task branches must stay off GitHub.
- `data/private/` stays git-ignored and is never committed.
- Pushing publishes. Only the owner decides when (`AGENTS.md` › Who does what).

Users' data is stored per site address. Moving from a local file to the GitHub address needs Export backup → Import data.
