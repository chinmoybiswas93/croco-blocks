# Spec 01 — Shadow Control

**Status:** Not started
**Depends on:** 00 (feature framework) — declare the shadow attributes in `config/features.json`
rather than hand-adding them to the PHP/JS attribute pair
**Touches:** `src/assets/components/controls/ShadowControl/`, `src/assets/components/inspector/AdvancedControls/`, `src/BlockSupport/AdvancedSpacingAttributes.php`, `src/BlockSupport/SpacingCss.php`, `src/assets/utils/rivoInstanceCssAdvanced.js`

## Goal

Add `box-shadow` to the shared Advanced tab, so every `rivoblocks/*` block gets a shadow
without per-block wiring. There is currently no shadow control anywhere in the plugin —
grep for `boxShadow` returns only unrelated `.scss` hits.

## Scope

**In:** preset shadows + custom (X, Y, blur, spread, colour), normal state, per-block-wrapper.
**Out:** hover shadow (that arrives with spec 04 — but name the attributes so the hover pair
slots in without a migration, i.e. `rbShadow*` / `rbShadowHover*`, matching the existing
`rbBorder*` / `rbBorderHover*` pairing).
**Out:** inset shadows, multiple shadow layers, `text-shadow` (that belongs to spec 03).

## Attributes

Merged in `AdvancedSpacingAttributes.php` alongside the existing `rb*` advanced attributes:

| Attribute | Type | Default |
|---|---|---|
| `rbShadowPreset` | string | `''` (`''`\|`none`\|`1`…`9`\|`custom`) |
| `rbShadowX` | string | `''` |
| `rbShadowY` | string | `''` |
| `rbShadowBlur` | string | `''` |
| `rbShadowSpread` | string | `''` |
| `rbShadowColor` | string | `''` |
| `rbShadowUnit` | string | `'px'` |

Not responsive. Shadows rarely need per-breakpoint values and three breakpoints × five
numbers is 15 extra attributes for very little; revisit only if asked.

## Editor UI

- New `ShadowControl` in `src/assets/components/controls/ShadowControl/`, rendered inside
  the existing **Border** `PanelBody` in `AdvancedControls.js` — retitle it
  `Border & Shadow` rather than adding a fourth panel.
- A 9-swatch preset grid (visual previews, like the core "Box Shadow" duotone grid) plus a
  `custom` option that reveals the five numeric fields.
- Colour picker must be `ColorOpacityControl`, not a bare `ColorPicker` — that is what pulls
  the theme.json palette in (see `context/architecture.md`).

## Rendering

- PHP: a `SpacingCss::shadow_declarations()` sibling emitting a single
  `--rb-shadow: <x> <y> <blur> <spread> <color>` custom property (or nothing when unset).
- SCSS: consume as `box-shadow: var(--rb-shadow, none);` on the block wrapper.
- Editor parity: extend `rivoInstanceCssAdvanced.js` to emit the same property, so the
  editor preview matches the front end.
- Emit **nothing** when `rbShadowPreset` is `''` — an unset shadow must not add a rule.

## Test plan

1. `npm run build` completes clean.
2. Insert a hero-slider; Advanced tab → Border & Shadow shows the preset grid.
3. Pick preset 5 → shadow appears in the editor canvas immediately.
4. Save, view front end → identical shadow. Inspect: `--rb-shadow` is an inline custom
   property on the block root and `box-shadow: var(--rb-shadow, none)` comes from the
   stylesheet. All instance CSS is inline — there is no shared `<style>` block
   (`context/architecture.md`).
5. Switch to `custom`, set X=0 Y=10 blur=30 spread=-5, colour from the theme palette →
   editor and front end agree.
6. Set preset back to `''` → no `--rb-shadow` and no `box-shadow` rule in the output.
7. Repeat 2–6 on navigation-menu — proves it is genuinely shared, not hero-only.
8. Two hero-sliders with the *same* shadow → each carries its own inline `--rb-shadow`,
   and both render correctly. (There is no dedup to test; if that changes, it changes in
   spec 18.)
9. `php -l` clean on every PHP file touched.

## Done when

- [ ] Shadow renders identically in editor and front end on both blocks
- [ ] Unset shadow emits no CSS
- [ ] Attribute names leave room for the `rbShadowHover*` pair (spec 04)
- [ ] `context/issues.md` updated
