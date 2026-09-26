# Spec 05 — Size & Position Controls

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/inspector/AdvancedControls/AdvancedControls.js`, `src/BlockSupport/AdvancedSpacingAttributes.php`, `src/BlockSupport/SpacingCss.php`

## Goal

The Advanced tab can size nothing. Add width, max-width, min-height, z-index, overflow,
opacity and mix-blend-mode to the shared tab.

## Scope

**In:** the properties listed above, responsive where it matters (width, max-width,
min-height), flat where it doesn't (z-index, overflow, opacity, blend mode).
**Out:** `position: absolute` free placement with top/right/bottom/left offsets. It is a
support burden (blocks that vanish off-canvas, no editor drag handles) and should be its own
spec once there is demand. Ship `position: relative | sticky` only.
**Out:** flexbox controls for inner blocks — that belongs to the container block (Phase 3).

## Attributes

| Attribute | Type | Responsive | Notes |
|---|---|---|---|
| `rbWidth` (+`Tablet`/`Mobile`/`Unit`) | string | yes | |
| `rbMaxWidth` (+`Tablet`/`Mobile`/`Unit`) | string | yes | |
| `rbMinHeight` (+`Tablet`/`Mobile`/`Unit`) | string | yes | |
| `rbZIndex` | string | no | plain number, empty = unset |
| `rbOverflow` | string | no | `''`\|`visible`\|`hidden`\|`auto`\|`scroll` |
| `rbOpacity` | number | no | 0–100, `null` = unset |
| `rbBlendMode` | string | no | `''`\|`multiply`\|`screen`\|`overlay`\|… |
| `rbPosition` | string | no | `''`\|`relative`\|`sticky` |
| `rbStickyOffset` | string | `''` | only meaningful when `rbPosition` is `sticky` |

Follow the existing three-breakpoint pattern exactly (`Desktop` implicit, `Tablet`, `Mobile`
suffixes, one shared `*Unit` key) so `ResponsiveUnitControl` can drive them unchanged.

## Editor UI

New `Size & Position` `PanelBody` in `AdvancedControls.js`, below Border and above
Background. Reuse `ResponsiveUnitControl` for the three responsive fields and
`SliderUnitControl` for opacity — no new controls needed.

`rbStickyOffset` stays hidden unless `rbPosition === 'sticky'`.

## Rendering

- Emits `--rb-width`, `--rb-max-width`, `--rb-min-height` (+ `-tablet` / `-mobile` variants
  consumed through the existing `$rb-spacing-bp-*` min-width mixins) and flat
  `--rb-z-index`, `--rb-overflow`, `--rb-opacity`, `--rb-blend-mode`, `--rb-position`.
- `mix-blend-mode` only has an effect against a backdrop; that is the user's problem, but the
  control help text should say so.
- Sticky needs no ancestor `overflow: hidden`. If `rbOverflow` is `hidden` **and**
  `rbPosition` is `sticky` on the same block, show an editor warning — this is the single
  most common "why isn't sticky working" support ticket.

## Test plan

1. Set max-width 800px desktop / 100% mobile on a hero-slider → correct at both widths.
2. Min-height 400px → block grows; content still vertically positioned as before.
3. Opacity 50 → applies; opacity unset → **no** `opacity` declaration (not `opacity: 1`).
4. z-index: two overlapping blocks stack in the specified order.
5. `position: sticky` + offset 20px → sticks on scroll on the front end.
6. Set overflow hidden with sticky → the editor warning appears.
7. Overflow `auto` on a narrow block with wide content → scrollbar appears, page body does
   not scroll horizontally.
8. All controls empty → the block's CSS output is unchanged from before this spec.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Nine properties render responsively where specced, editor and front end matching
- [ ] Unset values emit nothing
- [ ] Sticky + overflow conflict warns in the editor
- [ ] `context/issues.md` updated
