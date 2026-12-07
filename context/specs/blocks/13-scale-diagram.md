# Block Spec 13 — Scale diagram

**Status:** Done (branch `feature/spec-13-scale-diagram`). The "Done when" machine page is built in SinajetBD Phase 2.
**Slug:** `scale-diagram`
**Depends on:** spec 00 (feature framework)
**Touches:** `src/assets/blocks/scale-diagram/`, `config/blocks.php`

## Goal

Draw a set of rectangles (W × H, one unit) **to one shared scale**, so their real sizes can be
compared at a glance. Typical uses:
- machine working areas
- room or bed sizes
- packaging formats
- screen or paper sizes

SinajetBD's machine page ("six bed sizes, drawn to scale") is the first user.

## Scope

**In:**
- **Items:** a repeater of `{ label, width, height, note }`, all in one `unit` (mm, cm, m, in).
- **Arrangement:**
  - `nested`: all items share the bottom-left corner, outlines only, smallest on top
  - `row`: side by side on a shared baseline
  - `grid`: each in its own cell, but still on the shared scale
- **Scale:** the largest item fills the available width, everything else is proportional, and the
  scale is the same at every breakpoint.
- **Labels:** each item's `W × H unit` on or beside its box. The optional legend lists label +
  size, and hovering or focusing a legend row highlights its box.
- **Selection:** `highlight` marks one item as the default emphasis (for example "this model's
  area").
- **Text:** an optional caption.
- **Styling:** box line, fill, highlight colour and label type come from theme presets.

**Out:**
- shapes other than rectangles
- unit conversion between items
- dimension arrows with tolerances
- import from a datasheet

## Attributes

| Key | Type | Default |
|---|---|---|
| `items` | array of `{label,width,height,note}` | 3 sample items |
| `unit` | string | `mm` |
| `arrangement` | string | `nested` |
| `highlight` | number (index) | `-1` |
| `showLegend` / `showDimensions` | bool | `true` / `true` |
| `caption` | string | `""` |
| `maxHeight` | number (px) | `420` (limits very tall sets; the scale still holds) |

## Rendering

- `render.php` outputs an inline `<svg role="img">` with a `viewBox` in real units (no JS needed
  to draw it). It contains:
  - `<title>`/`<desc>` summarising the items
  - `<rect>` per item with `vector-effect: non-scaling-stroke`
  - `<text>` labels
- The legend is a `<table>` (label, width, height) so screen readers get the numbers as data.
- Highlighting on hover and focus is CSS only (`:has()` with `data-index`); no `view.js`.
- `nested` draws the largest first; `row` and `grid` lay out in SVG units with a gap of 2% of the
  largest width.

## Test plan

1. Six items (e.g. 1600×2500 … 2500×3500 mm) in `nested`: the boxes are proportional (measure two
   in devtools) and labels don't overlap at 1440 or 390.
2. `row` and `grid` keep the same scale: a 1000-wide item is half the width of a 2000-wide one.
3. The legend table matches the items, and hovering a row highlights its box (and vice versa).
4. `highlight` marks the item at rest.
5. A screen reader reads the SVG title/desc and the table.
6. The editor preview equals the front end, with no layout shift.

## Done when

SinajetBD's machine detail page draws the published cutting areas from block attributes only
(sizes from the source datasheet; no invented model-to-size pairing).

## Outcome notes (built)

**Changed from the spec, to match the first real use (the SinajetBD machine page board):**
- **Groups instead of `grid`.** Each item has a `group`; in `nested`, items of one group share the top-left corner (largest area drawn first) and groups stack downwards. This covers "long beds" vs "standard beds" in one drawing. `grid` was dropped; `row` remains (bottom-aligned, gap 2% of the largest width).
- **Selection is buttons, not hover.** The legend is a row of `aria-pressed` buttons (`selectable`). The chosen box is highlighted and painted last (SVG has no z-index), and a readout shows "W × H unit" plus a line from `readoutTemplate` (`{area}`, `{areaUnit}` m² or ft², `{unit}`) or the item's `note`. A tiny `view.js` handles it. `highlight` is the selection at load.
- **Readout placement.** In `nested`, it is drawn in the SVG beside the narrowest cluster when at least 40% of the width is free; otherwise it is the HTML readout under the drawing. The HTML readout is always present as a `role="status"` region (visually hidden when drawn in the SVG). On small screens (≤768px) the SVG text is hidden and the HTML readout shows.
- **Size labels per item:** `labelPosition` `end` (after the box), `below` (under its end) or `none` (nested boxes sharing an end would overlap).

**Added:** a ruler (`showRuler`, `rulerStep`, `rulerMajorEvery`, `rulerDivisor`, `rulerUnit`), `areaDecimals`, `ariaLabel`, `buttonClassName`, colours (`lineColor`, `highlightColor`, `highlightFill`, `textColor`, `readoutColor`, all sanitised), and the font variables `--rb-scale-font` / `--rb-scale-readout-font` for the theme.

**Proportions.** All spacing, tick and font sizes scale with the largest width (base 12000). With SinajetBD's six DG sizes the output equals the approved board: the same viewBox (`-120 -560 12260 4460`), boxes, label and readout coordinates.

**Area rounding** is PHP `round()` (half up): 2500 × 2100 mm = 5.25 m² shows as 5.3 at one decimal (the board, computed elsewhere, says 5.2).

**Verified:**
- **Test 1:** nested boxes are proportional (9000 vs 12000 → 587.3 / 783 px = 0.75).
- **Test 2:** `row` keeps the scale (1000 vs 2000 wide = 0.500).
- **Test 3:** clicking or pressing Enter on a size button highlights its box (painted last) and updates both readouts.
- **Test 4:** `highlight` marks the item at load; without JS the buttons are hidden and the default box stays highlighted.
- **Test 5:** the SVG has `<title>`/`<desc>` via `aria-labelledby`; a visually hidden table lists size, width and height.
- **Test 6:** the editor preview is the same server render.
- **Mobile 390:** no overflow, SVG text hidden, HTML readout shown, buttons in one scrolling row.
- Labels and colours with markup are escaped or dropped.
