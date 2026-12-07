# Spec 08 — Responsive Visibility

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/inspector/AdvancedControls/AdvancedControls.js`, `src/BlockSupport/AdvancedSpacingAttributes.php`, `src/BlockSupport/SpacingCss.php`

## Goal

Per-breakpoint show/hide toggles: hide this block on mobile, show it only on desktop. Small,
self-contained, and one of the most-used controls in any page builder.

## Scope

**In:** three boolean toggles (desktop / tablet / mobile) that hide the block wrapper.
**Out:** hiding for logged-in/out users, by role, by date — that is spec 15
(conditional display) and it is a *server-side* concern, not a CSS one. Keep them separate:
this spec is purely responsive.

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `rbHideDesktop` | boolean | `false` |
| `rbHideTablet` | boolean | `false` |
| `rbHideMobile` | boolean | `false` |

## Rendering

- CSS-only, via a class on the wrapper (`rb-hide-desktop` etc.) and static rules in the
  shared stylesheet — **not** per-instance `InstanceCss`. Three fixed rules serve every block
  on the site; generating them per instance would be pure waste.
- Breakpoints must match the existing `$rb-spacing-bp-tablet` (782px) /
  `$rb-spacing-bp-desktop` (960px) variables. Do not introduce a fourth breakpoint value.
- Use `display: none`, and pair it with a `!important` — these rules must beat whatever the
  block's own layout CSS sets. This is the one place `!important` is justified; say so in a
  comment.

## Editor UI

- Three `ToggleControl`s in a `Visibility` `PanelBody`, Advanced tab.
- In the **editor**, a hidden block must stay visible but be visually marked (reduced opacity
  + a small badge saying which breakpoints it's hidden on). A block that disappears from the
  editor when you hide it on mobile is unrecoverable without the list view.
- Warn when all three are on — the block will never render anywhere.

## Test plan

1. Hide on mobile → block visible above 782px, gone below, on the front end.
2. Resize across each breakpoint boundary → transitions at exactly 782px / 960px, matching
   the spacing controls' breakpoints.
3. In the editor, the hidden block is still visible and badged, at every editor device preview.
4. All three toggles on → editor warns; front end renders nothing visible.
5. All toggles off → no visibility classes on the wrapper at all, no CSS emitted.
6. Confirm the rules live in the shared stylesheet, not in a per-instance `<style>` block.
7. Screen reader: a `display: none` block is correctly absent from the accessibility tree
   (this is intended — note it, since "visually hide but keep for screen readers" is a
   different feature this spec does not provide).
8. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Three toggles work at the existing breakpoints
- [ ] Hidden blocks remain visible and badged in the editor
- [ ] Rules are static/shared, not per-instance
- [ ] No classes or CSS when all toggles are off
- [ ] `context/issues.md` updated
