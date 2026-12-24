"""Builds office/index.html from the pieces in office/src. Run: python3 office/build.py"""
from pathlib import Path

src = Path(__file__).parent / "src"
shell = (src / "shell.html").read_text()
script = "\n".join((src / f).read_text() for f in ["pre.js", "lib.js", "portrait.js", "eggs.js", "eggs-css.js", "world.js", "scene.js", "leaders.js", "game.js", "fp-build.js", "fp-onboard.js", "fp-quips.js", "fp-people.js", "fp-quests.js", "fp-ornaments.js", "fp-decor.js", "fp-map.js", "fp-play.js"])
import base64
css = (src / "style.css").read_text()
# the fonts we use most go inside the page, so they work where outside fonts are blocked
for f in (src.parent / "fonts").glob("*.woff2"):
    css = css.replace("https://cdn.prod.website-files.com/63413ad4dec8a91fe53f4fb0/" + f.name, "data:font/woff2;base64," + base64.b64encode(f.read_bytes()).decode())
page = shell.replace("/*STYLE*/", css).replace("/*LOGO*/", (src / "logo.txt").read_text().strip()).replace("/*SCRIPT*/", script)
# the link preview points at each site's own copy of og.jpg
# Google Tag Manager, the same container as the rest of plumhq.com, so GA sees the game. Only on plumhq.com:
# test plays on the Vercel preview stay out of Plum's numbers.
GTM = "GTM-NRWNV4G"
GTM_HEAD = f"""<script>(function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}})(window,document,'script','dataLayer','{GTM}');</script>"""
GTM_BODY = f"""<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>"""
(Path(__file__).parent / "index.html").write_text(page.replace("/*SITE*/", "https://plum-office.vercel.app/").replace("<!--GTM-HEAD-->\n", "").replace("<!--GTM-BODY-->\n", ""))
(Path(__file__).parent / "webflow-app" / "src" / "game.html").write_text(page.replace("/*SITE*/", "https://www.plumhq.com/office/").replace("<!--GTM-HEAD-->", GTM_HEAD).replace("<!--GTM-BODY-->", GTM_BODY))  # what plumhq.com/office serves
print(f"office/index.html: {len(page) // 1024} KB")
