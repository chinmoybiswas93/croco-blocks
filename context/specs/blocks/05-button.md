# Block Spec 05 — Button / Button Group

**Status:** Not started
**Slugs:** `button`, `button-group`
**Depends on:** spec 04 (hover), spec 11 (link), spec 12 (icons)
**Touches:** `src/assets/blocks/button/`, `src/assets/blocks/button-group/`, `config/blocks.php`

## Goal

A button block with real hover states, icon support, and style presets, plus a group block
for laying out multiple buttons. The first block in the tranche that exercises the hover,
link, and icon systems together — treat it as the integration test for Phase 1 and 2.

## Scope

**In:** label, link, style presets (filled / outline / ghost / link), size presets, icon with
position and gap, full hover state, and a group block with direction/gap/alignment/wrapping.
**Out:** social-network buttons with branded colours. Separate spec if wanted.
**Out:** submit buttons / form integration.

## Relationship to the hero-slider's existing button

The hero-slider already has a hand-rolled button (`buttonBgColor`, `buttonBgColorHover`,
`buttonPaddingY`, `buttonIconId`, `buttonStyle`, …). Once this block exists, that is a second
implementation of the same thing.

Decide explicitly and record it here: either (a) refactor the hero-slider to place real
`rivoblocks/button` blocks in an InnerBlocks slot, or (b) leave it and accept the duplication.
**Do not leave it undecided** — that is exactly how the plugin acquired three typography
implementations. Option (a) is preferred; it is a breaking content change, so it needs a
migration path (deprecation entry mapping the old attributes onto an inserted button block).

## Attributes

**`button`:** `text`, `linkUrl` / `linkNewTab` / `linkRel` / `linkTitle` (from spec 11),
`buttonStyle` (`filled`|`outline`|`ghost`|`link`), `buttonSize` (`small`|`medium`|`large`|`custom`),
`iconName` / `iconPosition` (`left`|`right`) / `iconGap` / `iconSize` (from spec 12),
`fullWidth` (+`Tablet`/`Mobile`), plus shared background/border/shadow/typography and their
hover pairs.

**`button-group`:** `direction` (+`Tablet`/`Mobile`), `gap` (+`Tablet`/`Mobile`/`Unit`),
`justify` (+`Tablet`/`Mobile`), `wrap` (boolean), `fullWidthChildren` (boolean).

`button` sets `parent` to allow both loose use and use inside `button-group`.

## Accessibility

- Render `<a>` when there is a link, `<button>` when there isn't. Do not render a `<div>` with
  a click handler, and do not render an `<a>` without `href`.
- Icon-only button (no `text`) **requires** an accessible label — block saving is not the
  place to enforce it, but the editor must show a prominent warning and the icon must be
  `aria-hidden` with the label on the button element.
- Focus state must be visible and distinct from hover. Hover styles alone are not enough;
  if the user sets a hover style and no focus style, derive focus from hover rather than
  leaving focus unstyled.
- Minimum target size: warn below 24×24px.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Button with a link → renders `<a href>`; without → renders `<button>`.
2. All four style presets render distinctly; hover state applies with a transition.
3. Icon left and right, with gap; icon is `aria-hidden`.
4. Icon-only button → editor warns; with a label, a screen reader announces it correctly.
5. Keyboard: Tab focuses the button with a visible focus ring distinct from hover.
6. Button group: three buttons, row on desktop, column on mobile, gap respected, wrapping
   works at narrow widths.
7. `fullWidth` on mobile only → correct at each breakpoint.
8. The hero-slider decision above is implemented, and if option (a), old hero-slider content
   still renders after the migration. **Test with real pre-existing content.**
9. Long label text → button wraps or truncates predictably, doesn't overflow its container.

## Done when

- [ ] Correct element per link state; never a clickable `div`
- [ ] Focus visible and distinct from hover
- [ ] Icon-only buttons labelled
- [ ] Hero-slider button duplication resolved, with migration if refactored
- [ ] Both slugs added to `config/blocks.php`; `context/issues.md` updated
