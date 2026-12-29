# Deploy to GitHub Pages

1. github.com › **+** › **New repository** › name `well-said` › **Public** › Create.
2. **uploading an existing file** › drag `index.html` (from `dist/`), `README.md`, `LICENSE` › **Commit changes**. Do not upload `data/private/`.
3. **Settings › Pages** › Source **Deploy from a branch** › Branch **main**, folder **/ (root)** › Save.
4. After 1–2 minutes: `https://irenejuanli.github.io/well-said/`.
5. Updating: **Add file › Upload files**, upload the new `index.html` (same name), commit. Hard-refresh with Cmd+Shift+R.

If the repo is managed locally with git instead, publish `dist/index.html` as the site root (e.g. a GitHub Actions Pages workflow that uploads `dist/`), and keep `data/private/` ignored.

Users' data is stored per site address. Moving from a local file to the GitHub URL needs Export backup → Import data.
