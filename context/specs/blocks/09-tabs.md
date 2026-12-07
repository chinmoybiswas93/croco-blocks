# Block Spec 09 — Tabs

**Status:** Superseded by WordPress core: `core/tabs (with tab-list/tab-panel/tab-panels)` ships in WP 7.1 (verified on 7.1.5, 2026-12-08). Do not build; style the core block from the theme instead. Reopen only if a site must support WP < 7.0.
**Slugs:** `tabs`, `tab-labels`, `tab-content`
**Depends on:** block spec 08 (accordion — shares the interactivity and a11y groundwork)
**Touches:** `src/assets/blocks/tabs/`, `src/assets/blocks/tab-labels/`, `src/assets/blocks/tab-content/`, `config/blocks.php`

## Goal

A tabbed content block. Three slugs because the labels and panels need independent styling
and independent block-level placement (Stackable splits them the same way, and for the same
reason: users want the label row somewhere other than directly above the panels).

## Scope

**In:** horizontal/vertical tab layout, label styling with active state, panel content as
InnerBlocks, initial active tab, and mobile behaviour (scrollable row or collapse to
accordion).
**Out:** URL-hash deep-linking to a tab. Same call as the accordion; separate spec.
**Out:** dynamically added/removed tabs at runtime.

## Structure

`tabs` (parent, holds shared state) → `tab-labels` (the button row) + `tab-content`
(the panels). `tab-labels` and `tab-content` both set `parent: [ 'rivoblocks/tabs' ]`.

The tab **count** lives on `tabs` and both children read it. Adding a tab must add both a
label and a panel atomically — a label with no matching panel is the main structural failure
mode of this design, so test it deliberately.

## No-JS behaviour

Unlike the accordion, tabs have no native HTML element, so this cannot degrade as cleanly.
Choose and document one:

- **Preferred:** with JS off, render all panels visible and stacked, with labels as
  in-page anchor links. Content stays readable and indexable.
- Not acceptable: panels hidden by server-rendered CSS with only JS able to reveal them —
  that hides content from anyone whose script fails to load.

## Accessibility

Implement the ARIA tabs pattern properly, or not at all:

- `role="tablist"` / `role="tab"` / `role="tabpanel"`, `aria-selected`, `aria-controls`,
  `aria-labelledby`.
- **Roving tabindex**: only the active tab is in the tab order; Left/Right (or Up/Down when
  vertical) move between tabs; Home/End jump to first/last.
- Tab key moves from the tablist *into* the active panel, not to the next tab.
- Panels need `tabindex="0"` when they contain no focusable element.

Half-implemented ARIA tabs are worse than plain links. If the roving tabindex isn't done,
the block isn't done.

## Mobile

`mobileBehavior`: `scroll` (horizontal scrolling label row) or `accordion` (collapse into
the accordion pattern below the breakpoint). If `accordion` is chosen, reuse block spec 08's
implementation rather than writing a second collapsible.

## Attributes

**`tabs`:** `tabCount`, `initialTab`, `orientation` (+`Tablet`/`Mobile`),
`mobileBehavior`, `equalHeightPanels` (boolean).
**`tab-labels`:** `labels` (array of strings), `labelAlign`, `labelGap`, active-state styling.
**`tab-content`:** per-panel `InnerBlocks`, panel padding/background from the shared tab.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Three tabs; clicking each shows its panel and hides the others.
2. **JS disabled → all panel content is present and readable**, per the chosen degradation.
3. Keyboard: Left/Right move between tabs, Home/End jump, Tab enters the panel. Verify with
   a screen reader that the tab/panel relationship is announced.
4. Only the active tab is in the tab order (roving tabindex verified).
5. Add and remove a tab → labels and panels stay in sync, no orphans.
6. `initialTab: 2` → second tab active on load, front end and editor.
7. Vertical orientation on desktop, horizontal on tablet → correct at each breakpoint.
8. `mobileBehavior: accordion` → collapses below the breakpoint and is keyboard-operable in
   that mode too.
9. `mobileBehavior: scroll` → label row scrolls horizontally; the page body does not.
10. Nested block (container, image) inside a panel renders correctly.

## Done when

- [ ] Full ARIA tabs pattern including roving tabindex, verified with a screen reader
- [ ] Documented, acceptable no-JS behaviour
- [ ] Labels and panels never desync
- [ ] Accordion mobile mode reuses block spec 08, not a second implementation
- [ ] All three slugs added to `config/blocks.php`; `context/issues.md` updated
