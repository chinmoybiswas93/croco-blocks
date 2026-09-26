# Block Spec 01 — Container

**Status:** Not started
**Slug:** `container`
**Depends on:** specs 01–05 (shadow, background, typography, hover, size/position)
**Touches:** `src/assets/blocks/container/`, `config/blocks.php`

## Goal

The foundational wrapper block: an `InnerBlocks` container with the full shared Advanced tab
plus content-width and inner-layout controls. Every other block in this tranche either nests
inside it or borrows from it, so build it first and get it right.

## Scope

**In:** InnerBlocks, content width (boxed / full / custom), inner alignment
(horizontal + vertical), inner block gap, min-height, and the shared Advanced tab.
**Out:** background shapes and top/bottom separators (deferred from spec 02).
**Out:** absolute positioning of children.

## Why not `core/group`

Core's group block exists and does some of this. Justify the difference in one line in the
block's `description`: this block carries the plugin's responsive spacing/border/shadow
system and per-breakpoint controls that core's supports don't express. If that stops being
true, this block should be a style variation of `core/group` instead.

## Attributes

| Attribute | Type | Default | Notes |
|---|---|---|---|
| `contentWidth` | string | `'boxed'` | `boxed` \| `full` \| `custom` |
| `customContentWidth` (+`Tablet`/`Mobile`/`Unit`) | string | `''` | shown when `custom` |
| `innerDirection` (+`Tablet`/`Mobile`) | string | `'column'` | `row` \| `column` |
| `innerJustify` (+`Tablet`/`Mobile`) | string | `''` | main-axis alignment |
| `innerAlign` (+`Tablet`/`Mobile`) | string | `''` | cross-axis alignment |
| `innerGap` (+`Tablet`/`Mobile`/`Unit`) | string | `''` | |

`supports`: `align: [ 'wide', 'full' ]`, `anchor: true`, `html: false`, and
`color`/`spacing`/`typography` **false** — matching both existing blocks, for the reason
given in `context/architecture.md` (the custom Advanced tab replaces them; enabling core
supports adds a redundant second panel).

## Editor UI

- `InspectorTabs` with General (width, layout) / Style / Advanced, same as the existing blocks.
- Use `ResponsiveAlignmentControl` for the alignment fields — it already exists.
- An empty container must show a visible placeholder with the block appender, not a
  zero-height invisible element that can't be clicked.

## Accessibility

Wrapper tag comes from spec 10's `HtmlTagControl`; default `div`. Nothing else block-specific.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Nest three blocks inside; reorder them; they persist correctly.
2. `contentWidth: boxed` centres with a max-width; `full` spans; `custom` respects the
   per-breakpoint values.
3. `innerDirection: row` on desktop, `column` on mobile → correct at each breakpoint.
4. Inner gap applies between children, not as padding on the container.
5. Empty container is selectable and shows the appender.
6. Container inside a container → both render correctly, no CSS bleed between instances.
7. Full-width alignment with a background image (spec 02) → background spans the full width,
   content stays boxed.
8. Min-height + vertical centring → children centre correctly.

## Done when

- [ ] InnerBlocks works, including nesting containers
- [ ] Content width and inner layout responsive across all three breakpoints
- [ ] Empty state usable
- [ ] Shared Advanced tab fully applies
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
