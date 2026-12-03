---
name: visualize
description: Show anything that is easier to see than to read, in the house style - charts and boards of data, diagrams of systems, flows, pipelines, dependencies and trees, timelines and plans, comparisons, and visual explainers. Use when the user wants to see, chart, plot, map, diagram, compare, rank, break down or explain something visually, asks a question answered mostly by numbers or structure, or ends their response with "html". Not for designing app UI, mockups or prototypes.
---

# Visualize

## The page
You write only `build()`. The last line loads the locked house library; copy it exactly, with `SKILL_DIR` replaced by this skill's base directory as an absolute path with forward slashes (e.g. `C:/Users/you/.claude/skills/visualize`).

```html
<!doctype html>
<meta charset="utf-8">
<script>
function build() {
  V.header("C: is 81% full, and a third of it is one Steam library", "Scanned 2026-10-17 · 954 GB · folders over 1 GB");
  const g = V.grid();
  V.bars(V.panel(g, "Largest folders", "GB on disk"), {Steam: 244e9, Users: 121e9}, {format:"bytes"});
}
fetch("SKILL_DIR/assets/v.svg").then((r) => r.text()).then((t) => (0, eval)(t.split("<![CDATA[")[1].split("]]>")[0]));
</script>
```

## Brand rules (never bend)
- Dark only. No light theme, no light previews.
- All text is Paper Mono (installed locally; the library sets it). Never add a font.
- Every fill is the house dither (bayer, even 2px cells): solid, 75/50/25% masks, and the stepped ramp with a solid tip. Never write dither CSS of your own.
- Only `V.*` calls inside `build()`. No `<style>`, style attributes, hex colors or DOM code. Never open, edit or copy the library. Anything the forms can't draw goes through the free path below, which keeps these rules for you.

## Workflow
- Use real data. If something can't be measured, say so in the deck.
- `html_preview` once and read the console. Fix any `visualize:` warnings and preview once more. Then `html_render`, even if a warning remains. Never preview more than twice. Reply with only the takeaway; the user sees the page.
- Outside T3: save the page, run `python scripts/page.py page.html out.html` and open `out.html`.

## Pick the path
1. **A form fits** → use it (table below). Fastest and most consistent.
2. **It's boxes and arrows** (flow, pipeline, architecture, dependency graph, state machine, tree, org chart) → `V.flow`.
3. **Nothing fits** (maps, annotated sketches, custom marks, a chart type the library lacks) → `V.draw`.
4. **It needs words** (explainer, walkthrough) → `V.text` paragraphs between panels; `V.kv` for facts about one thing.

Mix freely on one page: a flow, then the numbers behind it, then a note.

## Forms
`V.helper(panel, data, opts)`. Data may be rows, `{label: value}` or `[label, value]` pairs.

| Data | Call |
|---|---|
| One number per thing | `V.bars(p, {Steam: 244e9, Users: 121e9}, {format:"bytes"})` |
| Signed change per thing | `V.diverging(p, {api: 12, web: -8}, {format:"pct"})` |
| A whole in ≤7 parts | `V.strip(p, {used: 771e9, empty: 183e9}, {format:"bytes"})` (or `V.waffle`) |
| A whole in many parts | `V.treemap(p, {src: 120, docs: 40, …})` |
| Parts per thing | `V.stacked(p, [{label:"opus", parts:{design: 14, debug: 9}}], {format:"usd"})` |
| Spread per thing | `V.range(p, [{label:"api", min: 40, median: 90, max: 300}], {format:"ms"})` |
| Used vs capacity | `V.meter(p, {label:"C:", value: 771e9, total: 954e9, format:"bytes"})`; several → `V.meters` |
| Amount per time bucket | `V.columns(p, [{label:"00:00", value: 4}, …], {format:"usd"})` |
| Level over time | `V.line(p, [{label:"free", points:[240, 220, 183]}], {start:"Oct 1", end:"today"})` |
| Trend inside a stat or table cell | `V.spark([3, 5, 4, 8], "blue")` returns HTML for the cell |
| Hour × weekday | `V.heatmap(p, {Mon:[0, 3, 1, …], Tue:[…]}, {cols:["00", "06", "12", "18"]})` |
| Spans across a day | `V.timeline(p, [{label:"backup", start: 2, end: 3.5}])` (hours; `min`/`max`/`ticks` change the axis) |
| Discrete events | `V.ticks(p, [{label:"errors", events:[0.1, 0.4, 0.42]}])` |
| Nested steps with times | `V.spans(p, [{label:"build", start: 0, end: 168, hi: true}, {label:"tsc", start: 4, end: 90, depth: 1}])` |
| Many spans by kind | `V.lanes(p, [{label:"Bash", spans:[[0, 4], [9, 12]]}], {idle: 30})` |
| Plans with progress | `V.gantt(p, [{label:"v2", start:"2026-10-01", end:"2026-11-20", done: 0.4}])` |
| Pass/fail runs | `V.statusKey(p); V.status(p, {build:["ok", "fail", "skip", null]})` |
| Many values of one measure | `V.dist(p, [92, 88, 104, …], {format:"secs", noun:"runs"})` |
| Two measures per thing | `V.scatter(p, [{x: 120, y: 3600, label:"pr 41"}], {x:{format:"k", label:"lines"}, y:{format:"dur", label:"time to merge"}})` |
| Before vs after per part | `V.change(p, {app:[486e3, 241e3]}, {format:"bytes", better:"lower"})`, or `V.dumbbell` |
| Headline numbers | `V.stats(null, [{value:"771", unit:"GB", label:"used", delta:"+22 GB", bad: true}])` |
| Exact values | `V.table(p, [{label:"thread"}, {label:"cost", num: true}], [["Viz", "$12.40"]])` |
| Facts about one thing | `V.kv(p, [["owner", "infra"], ["region", "us-east"]])` |

Formats: `bytes` `usd` `pct` (0–100) `int` `k` `ms` `secs` `dur` `day`, or omit for auto. No data for a slice: `V.empty(p, "why")`.

**Popovers are automatic.** Every bar, segment, heatmap cell, point and span shows its exact numbers on hover (tap on touch). Status grids and `V.flow` diagrams have none on purpose. Help them read well: give `V.line` `labels:[…]` (one per point, e.g. dates) and `V.heatmap` `labels:[…]` / `format` when the columns aren't hours. On the free path, any primitive takes `tip:"text"` or `tip:{title, rows:[["k","v"]], key}`. Only add one where it tells the reader something the mark doesn't.

## Diagrams: `V.flow`
```js
V.flow(V.panel(null, "Request path", "left to right"), {
  nodes: [{id:"edge", sub:"cdn", key:"blue"}, {id:"auth", sub:"no cache", bad: true}, "db"],
  edges: [["edge", "api", "GET /"], ["api", "auth"], "api -> db", ["db", "api", "retry"]],
}, {dir: "right"});            // "down" for trees and hierarchies; "right" falls back to down when too wide
```
Nodes are optional (edges create them); `label` defaults to `id`; `sub` is a muted second line; `key` colors the outline and label; `bad` marks a problem red; `rank` pins a row or column exactly (edges that then skip or go backwards route around the outside). Edges may be `[from, to, label]`, `"a -> b"`, or `{from, to, label, key, dash}`. Loops back draw dashed. Edges that skip a step or loop back are drawn around the outside. Each edge gets its own port and bend track, and labels are placed where they don't cover boxes or other labels. Keep edge labels to 1–3 words and put detail in a node's `sub` or the panel's `V.kv`; a sentence on an edge is what makes a diagram crowded. Aim for ≤8 nodes and ≤10 edges per diagram; split bigger ones.

## Free path: `V.draw`
```js
V.draw(V.panel(g, "Rack layout", "front view"), (d) => {
  const a = d.node(0, 0, 140, 36, "web-1", {key:"blue", sub:"nginx"});
  const b = d.node(200, 0, 140, 36, "db-1", {key:"violet"});
  d.arrow(a, b, {label:"5432"});
  d.rect(0, 60, 220, 14, {key:"amber", fill:"ramp"});          // a bar, tip right
  d.text(0, 100, "84% of disk", {size:"callout", weight: 600});
  return 110;                                                   // height in px (default 200)
});
```
`d.w` is the panel width. Primitives, all in house style:
- `d.rect(x, y, w, h, {key, fill, dir})` fill: `solid` `ramp` `75` `50` `25` `free` `outline` `none`; `dir` points a ramp's tip (`right` `left` `up` `down`).
- `d.line([[x, y], …], {key, width: 1|2, dash, round})` corners bend on a 12px radius; dashes are rounded.
- `d.path(svgPath, {key, fill, stroke, width})` for regions, maps, shapes.
- `d.dot(x, y, {key})` the 6px square end mark.
- `d.text(x, y, str, {key, size, weight, anchor})` size: `tick` 12, `body` 13, `title` 15, `callout` 18, `head` 26, `stat` 36. `y` is the baseline.
- `d.node(x, y, w, h, label, {key, sub, bad, fill})` a rounded box (outline + label in the key color); returns a box for `d.arrow`.
- `d.arrow(from, to, {label, key, width, dash, points})` from/to are boxes or `[x, y]`; bends at right angles.
- `d.measure(str, size)` approximate text width; `d.color(key)` for reuse.

Keys are entity names, hue names (`blue` `mint` `pink` `amber` `violet` `cyan` `orange` `lime` `red` `lavender`), or neutrals (`ink` `muted` `rule` `rule-strong` `faint`). Keep to the 4px grid: gaps of 6, 10, 14, 20, 28.

## Choices (defaults; bend when the content needs it)
- Usually 1–4 panels, one measure per panel. Prefer bars over pies, small multiples over dual axes; avoid 3D.
- Bars sort descending; `sort:"asc"` when lower is better (say so in the note). Around 10 rows; fold the rest into `other`. Free space is `empty`.
- Color is identity: a label keeps its color in every panel, diagrams included (`V.keys({Steam:"blue"})` pins it). Red = problems (`bad:true`), lavender = baseline, orange = outliers. Unkeyed diagram nodes stay ink.

## Writing
- Title: the finding in one sentence, with the number or fact that proves it. Not a label like "Disk usage" or "Architecture". For diagrams, state what the structure shows ("Every request waits on auth, the one uncached hop").
- Deck: scope · window · source. Panel note: how to read it ("lower is better", "left to right"). No footer; the page ends with its last panel.
