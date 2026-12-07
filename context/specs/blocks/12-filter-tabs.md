# Block Spec 12 — Filter tabs

**Status:** Done (branch `feature/spec-12-filter-tabs`). The "Done when" SinajetBD pages are built in Phase 2.
**Slug:** `filter-tabs`
**Depends on:** spec 00 (feature framework)
**Touches:** `src/assets/blocks/filter-tabs/`, `config/blocks.php`

## Goal

A row of filter buttons that shows or hides items in a target container on the client. Unlike
`tabs` (switching between hand-made panels), it filters **existing items** by a key. It works over
anything that renders a list:
- a core Query Loop (post-template items already carry `{taxonomy}-{term}` classes from `post_class()`)
- a gallery
- a set of groups

This one block replaces the filtering part of spec 10 (posts) without a REST endpoint.

## Scope

**In:**
- **Tab source:**
  - `taxonomy`: the terms of a taxonomy, ordered by name, count or term order, with chosen terms excluded
  - `manual`: a label + key list
- **Matching:** an item matches when it has the class `{prefix}{key}`. The prefix defaults to
  `{taxonomy}-` and can be edited (for example `is-` for hand-tagged groups).
- **Options:**
  - an optional **All** tab (label editable)
  - the default tab
  - a count badge per tab (the number of matching items, computed on the client from the target)
  - `hideEmpty`
- **Target:** a CSS selector, or "next sibling block" (the default). The items are the target's
  direct children, or `itemSelector`.
- **URL sync:** `?filter=` or `#filter-` is read on load and updated with `replaceState`, so filtered
  views can be linked.
- **Layout:** button row, wrapping or horizontally scrollable on mobile (`mobileBehavior`).

**Out:**
- multi-select
- server-side filtering and pagination across pages (a filter shows only the items rendered on the
  page; the docs say so)
- animations beyond a CSS fade

## Attributes

| Key | Type | Default |
|---|---|---|
| `source` | string | `taxonomy` |
| `taxonomy` | string | `category` |
| `terms` | array | `[]` (empty = all terms) |
| `manualTabs` | array of `{label,key}` | `[]` |
| `classPrefix` | string | `""` (= `{taxonomy}-`) |
| `showAll` / `allLabel` | bool / string | `true` / `All` |
| `defaultKey` | string | `""` (= All, or the first tab) |
| `showCounts` | bool | `true` |
| `hideEmpty` | bool | `true` |
| `target` / `itemSelector` | string | `""` (next sibling) / `""` |
| `urlSync` | string | `none` (`query` / `hash`) |
| `mobileBehavior` | string | `scroll` |

## Rendering and behaviour

- `render.php` prints `<div role="toolbar" aria-label="…">` holding `<button aria-pressed>` items,
  each with `data-key`, and a hidden count `<span>`.
- `view.js` uses the Interactivity API (`data-wp-interactive="rivoblocks/filter-tabs"`), the
  plugin's first store-based block. It:
  - finds the target and computes the counts
  - toggles `hidden` on items (not `display` via inline style)
  - updates `aria-pressed`
  - announces "N items" through an `aria-live="polite"` region
- **No JS:** every item stays visible and the buttons are hidden (they're rendered with a
  `rb-filter-tabs--js` gate class added by the script), so content is never hidden server-side.
- **Groups pattern** (documented): to show "All grouped by term", put one group per term in the
  target, each a heading + its own query loop, with the class `is-{key}`; set `classPrefix: "is-"`.

## Test plan

1. **Query Loop** of posts, taxonomy `category`: the tabs list the terms, the counts match the
   rendered items, clicking filters, and All restores.
2. **Gallery** with images classed by hand: a manual source works.
3. **Groups pattern:** All shows every group, and a tab shows only its group.
4. **Keyboard:** Tab reaches the buttons, Enter/Space toggles, focus stays on the button, and the
   live region announces the count.
5. **URL sync:** loading `?filter=guides` opens that tab, and clicking updates the URL without
   adding to history.
6. **JS disabled:** all items are visible and no buttons show.
7. **Editor:** the tabs preview from the taxonomy, and the target highlight shows which block is
   filtered.

## Done when

SinajetBD's Home product filter, Machines list, News list and Solution set-up gallery all use this
block with no custom JS in the theme.

## Outcome notes (built)

**Changes from the spec:**
- **Plain `viewScript`, not the Interactivity API.** The items live outside the block (in the target), so they can't carry `data-wp-*` directives, and a store would only wrap DOM calls. The script is small, has no dependencies and runs once per block.
- **`role="group"`, not `toolbar`.** A toolbar promises arrow-key roving focus; these are ordinary Tab-reachable toggle buttons (`aria-pressed`).
- **Item auto-detection looks only at the target or its direct child** (`.wp-block-post-template`, `.wp-block-gallery`), else the target's children. Otherwise a groups wrapper whose groups each hold a Query Loop picks the first loop's posts.

**Added beyond the table:**
- `excludeTerms`, `orderBy` (name, count, include = as listed)
- `countSelector`: counts distinct posts (`post-N` class) inside the matching items, so a post shown in two groups counts once (the Machines "All" view)
- `urlParam`, `label` (accessible name)
- status line: `showStatus` (always announced to screen readers; shown when on), `statusSingular`, `statusPlural`, `statusAllText` with `{count}`
- look: `tabClassName` hook, `tabTextColor`, `tabBorderColor`, `activeBgColor`, `activeTextColor`, `countColor` (all colour-sanitised), `tabRadius`, `gap`
- event `rivoblocks:filter` on the target (`detail.key`, `detail.count`)

**Styling.** Button defaults are `:where()` (zero specificity), so a theme's class hook wins. The active fill falls back to the `contrast` preset, never `currentColor` (that resolved to the white active text).

**Verified (test page with 3 cases: Query Loop by category, gallery with manual tabs, two groups with a query each):**
- **Tests 1–3:** counts match the rendered items (All 6 / 3 / 1; gallery 2 / 1; groups All = 4 distinct posts, not 5), each tab filters, All restores.
- **Test 4:** Enter and Space toggle, focus stays on the button, and the status region updates.
- **Test 5:** `?filter=ft-events` and `#setup-line` open their tabs; clicks update the URL with `replaceState` (no new history entries); an unknown key falls back to the default.
- **Test 6:** without JS, every item shows and the buttons are hidden (space kept, no layout shift when JS adds them).
- **Mobile 390:** one scrolling row bleeding to the screen edges, no page overflow.
- **Editor:** the server preview lists the taxonomy's terms; the next block gets a dashed outline while the tabs are selected.
