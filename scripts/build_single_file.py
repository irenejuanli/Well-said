#!/usr/bin/env python3
"""Bundle src/index.html + src/style.css + src/app.js into one self-contained dist/index.html.

The single file is what GitHub Pages serves and what the Claude artifact preview needs
(the preview did not load separate .css/.js files). Run from the repo root:
    python3 scripts/build_single_file.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DIST = ROOT / "src", ROOT / "dist"
SEARCH_META = ('<meta name="claude:search" content="Well Said, a calm speaking coach in a hand-painted watercolor style. '
               'Choose a framework such as STAR, SCQA or PRO, pause three seconds, answer out loud against a timer, then see your first '
               'sentence, filler-word counts and coaching feedback, and rehearse a model answer.">')

html = (SRC / "index.html").read_text(encoding="utf-8")
css = (SRC / "style.css").read_text(encoding="utf-8")
js = (SRC / "app.js").read_text(encoding="utf-8")

assert '<link rel="stylesheet" href="style.css">' in html and '<script src="app.js"></script>' in html
html = html.replace('<link rel="stylesheet" href="style.css">', SEARCH_META + "\n<style>\n" + css + "\n</style>")
wrapped = ("try {\n" + js + "\n} catch (e) { document.getElementById('main').textContent = "
           "'Something went wrong while loading: ' + e.message; }")
html = html.replace('<script src="app.js"></script>', "<script>\n" + wrapped.replace("</script>", "<\\/script>") + "\n</script>")
DIST.mkdir(exist_ok=True)
(DIST / "index.html").write_text(html, encoding="utf-8")
print("wrote", DIST / "index.html", len(html), "bytes")
