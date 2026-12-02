"""Pack template.html (this folder) into the skill's assets/v.svg, the locked library agents load.

T3's html_preview/html_render block local scripts and stylesheets but inline local images, including image
paths written as JS strings. So the library ships as an SVG whose <desc> holds the JS (with the CSS inside it).
A page loads it with one line and never contains the styles or helpers, so an agent can't edit them.

Run after every template change:  python pack.py
"""
import json, pathlib

src = pathlib.Path(__file__).resolve().parent
skill = src.parent if (src.parent / "SKILL.md").exists() else pathlib.Path.home() / ".claude" / "skills" / "visualize"   # inside a skill folder (src/) or the maintainer's skills-src
t = (src / "template.html").read_text(encoding="utf-8")
css = t.split("<style>", 1)[1].split("</style>", 1)[0]
js = t.split("<script>", 1)[1].split("/* ── Build", 1)[0]

dither = (src / "dither.js").read_text(encoding="utf-8")   # dithercn bayer8 masks -> :root vars the CSS uses
lib = f"""(() => {{
{dither}  const s = document.createElement("style"); s.dataset.v = ""; s.textContent = {json.dumps(css)}; s.textContent += dither; document.head.append(s);
  if (!document.querySelector("meta[charset]")) document.head.prepend(Object.assign(document.createElement("meta"), {{ httpEquiv: "content-type", content: "text/html; charset=utf-8" }}));
}})();
{js}
window.V = V;
if (typeof build === "function") {{
  try {{ build(); }} catch (e) {{ console.error("visualize: build() threw", e); V.note(null, `build() threw: ${{e.message}}`); }}
}} else console.warn("visualize: no build() function on the page. Put every V.* call inside function build() {{ ... }}.");
"""
assert "]]>" not in lib
out = f'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><desc id="lib"><![CDATA[\n{lib}\n]]></desc></svg>\n'
(skill / "assets" / "v.svg").write_text(out, encoding="utf-8")
print(f"{skill / 'assets' / 'v.svg'}  {len(out.encode()) / 1024:.0f} KB")
