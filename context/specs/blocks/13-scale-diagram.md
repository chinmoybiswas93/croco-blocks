# Block Spec 13 — Scale diagram

**Status:** Not started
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
