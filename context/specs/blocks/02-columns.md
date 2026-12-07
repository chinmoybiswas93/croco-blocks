# Block Spec 02 — Columns / Column

**Status:** Not started
**Slugs:** `columns`, `column`
**Depends on:** block spec 01 (container)
**Touches:** `src/assets/blocks/columns/`, `src/assets/blocks/column/`, `config/blocks.php`

## Goal

A responsive columns block with per-breakpoint column widths and arrangement. Two blocks in
one spec because a `column` is meaningless without its `columns` parent — they are developed
and tested together.

## Scope

**In:** column count, per-column widths per breakpoint, column gap, vertical alignment,
stacking behaviour on tablet/mobile, and column reordering per breakpoint.
**Out:** nested column *grids* with span/row controls. If a CSS-grid layout is wanted, that
is a separate `grid` block, not an option on this one.

## Attributes

**`columns`:** `columnCount` (number, 2), `columnWidths` (array of numbers per breakpoint —
percentages summing to 100), `columnGap` (+`Tablet`/`Mobile`/`Unit`),
`rowGap` (+`Tablet`/`Mobile`/`Unit`), `verticalAlign` (+`Tablet`/`Mobile`),
`stackOn` (string, `'mobile'` | `'tablet'` | `'never'`), `reverseOnStack` (boolean).

**`column`:** `columnWidth` (+`Tablet`/`Mobile`), `order` (+`Tablet`/`Mobile`),
`verticalAlign`.

`column` sets `parent: [ 'rivoblocks/columns' ]` in its `block.json` so it can't be inserted
loose, and `columns` sets `allowedBlocks: [ 'rivoblocks/column' ]`.

## Width model

Store widths as percentages on the **child** (`columnWidth`), with the parent's
`columnWidths` array as the editor's drag-resize convenience. One of the two must be
authoritative — make it the child, and treat the parent array as derived. Two sources of
truth for column width is the classic bug in this kind of block.

Widths must account for the gap: use `flex-basis: calc(<pct>% - <gap adjustment>)` or
`grid-template-columns`, or columns will overflow their row once a gap is set.

## Editor UI

- Drag handles between columns for resizing, with a numeric field as the accessible
  alternative — drag-only resizing is not keyboard operable.
- Preset layouts on insertion (50/50, 33/33/33, 70/30, …).
- Adding/removing a column redistributes widths sensibly rather than leaving a gap.

## Accessibility

Columns are layout, not semantics — default both blocks to `div` and do not expose list or
table roles. Reordering with `order` changes visual order only; **DOM order stays the source
of truth for keyboard and screen readers**, so warn in the control's help text that heavy
reordering will desync visual and reading order.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Insert columns → default 50/50, both columns accept inner blocks.
2. Resize by drag → widths update; resize by number field → same result.
3. Different widths per breakpoint → each honoured.
4. `stackOn: mobile` → side by side above 782px, stacked below.
5. `reverseOnStack` → order flips when stacked, and only when stacked.
6. Column gap 40px with 50/50 widths → no horizontal overflow, no scrollbar on `body`.
7. Add a third column → widths redistribute, total stays 100%.
8. Delete a column → remaining columns redistribute.
9. `column` cannot be inserted outside `columns`; `columns` accepts nothing but `column`.
10. Container (block spec 01) nested inside a column → renders correctly.
11. Keyboard: every resize action reachable without a mouse.

## Done when

- [ ] Widths responsive per breakpoint, single source of truth on the child
- [ ] No overflow when gaps are set
- [ ] Stacking and reversing behave at the right breakpoints
- [ ] Resizing is keyboard-accessible
- [ ] Both slugs added to `config/blocks.php`; `context/issues.md` updated
