# Block Spec 07 — Icon

**Status:** Superseded by WordPress core: `core/icon` ships in WP 7.1 (verified on 7.1.5, 2026-12-08). Do not build; style the core block from the theme instead. Reopen only if a site must support WP < 7.0.
**Slug:** `icon`
**Depends on:** spec 12 (icon library) — hard dependency, nothing to build without it
**Touches:** `src/assets/blocks/icon/`, `config/blocks.php`

## Goal

A standalone icon block: pick an icon, size and colour it, optionally shape it and link it.
Thin by design — once spec 12 exists this block is mostly assembly, which is why it sits
here rather than earlier.

## Scope

**In:** icon selection, responsive size, colour + hover colour, rotation, shape
(circle/square) with its own background/padding/radius, alignment, and an optional link.
**Out:** the icon picker itself and the icon set — those are spec 12.
**Out:** icon + text composites (`icon-label`, `icon-box`) — see [00-backlog.md](00-backlog.md).

## Attributes

All from spec 12's shared set (`rbIconName`, `rbIconSize*`, `rbIconColor`, `rbIconRotation`,
`rbIconShape*`), plus:

| Attribute | Type | Default |
|---|---|---|
| `iconAlign` (+`Tablet`/`Mobile`) | string | `''` |
| `iconLabel` | string | `''` |
| `isDecorative` | boolean | `true` |

Plus spec 11's link attributes.

## Build check

If this block ends up needing icon controls that spec 12 doesn't provide, add them **to spec
12's shared control**, not to this block. A block-local icon control here would immediately
diverge from the one used by buttons and (later) icon-box.

## Accessibility

The default is `isDecorative: true` → `aria-hidden="true"`, `focusable="false"`, no label.
That is correct for the overwhelming majority of icon usage.

When `isDecorative` is false, `iconLabel` is required and renders as `role="img"` +
`aria-label`. Warn in the editor if it's empty. When the icon is linked, the label belongs on
the anchor, not the SVG — an unlabelled icon link is one of the most common a11y failures.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Pick an icon → renders inline SVG, editor and front end identical.
2. Size responsive across three breakpoints; colour from the theme palette applies.
3. Hover colour changes on hover (spec 04 system, not a block-local implementation — check
   the generated CSS to confirm which).
4. Rotation applies; shape circle with padding and background renders correctly.
5. Alignment left/centre/right, per breakpoint.
6. Decorative (default) → `aria-hidden="true"`, absent from the accessibility tree.
7. Non-decorative with a label → announced as an image with that label.
8. Non-decorative with an empty label → editor warns.
9. Linked icon → the accessible name is on the anchor; keyboard Tab reaches it and announces
   the name.
10. No icon selected → renders nothing, no empty SVG wrapper.

## Done when

- [ ] Uses spec 12's shared control with no block-local fork
- [ ] Decorative by default and correctly hidden
- [ ] Linked icons have an accessible name on the anchor
- [ ] Unset icon emits no markup
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
