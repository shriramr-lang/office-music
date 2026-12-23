"""Builds office/index.html from the pieces in office/src. Run: python3 office/build.py"""
from pathlib import Path

src = Path(__file__).parent / "src"
shell = (src / "shell.html").read_text()
script = "\n".join((src / f).read_text() for f in ["pre.js", "lib.js", "portrait.js", "eggs.js", "eggs-css.js", "world.js", "scene.js", "leaders.js", "game.js", "fp-build.js", "fp-onboard.js", "fp-people.js", "fp-quests.js", "fp-ornaments.js", "fp-decor.js", "fp-map.js", "fp-play.js"])
page = shell.replace("/*STYLE*/", (src / "style.css").read_text()).replace("/*LOGO*/", (src / "logo.txt").read_text().strip()).replace("/*SCRIPT*/", script)
(Path(__file__).parent / "index.html").write_text(page)
print(f"office/index.html: {len(page) // 1024} KB")
