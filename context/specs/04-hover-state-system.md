# Spec 04 — Hover State System

**Status:** Not started
**Depends on:** 00 (feature framework — supplies the shared stylesheet the hover rules live in,
and the `hover: true` schema flag), 01 (shadow), 02 (background) — their hover pairs land here
**Touches:** `src/assets/components/controls/StateSwitcher/`, every control under `src/assets/components/controls/`, `src/BlockSupport/SpacingCss.php`, `src/assets/utils/rivoInstanceCssSelectors.js`

## Goal

Hover today is ad-hoc: `rbBorderHover*` and `rbBorderRadiusHover*` in the shared tab, plus a
handful of per-block one-offs (`buttonBgColorHover`, `menuItemTextHoverColor`,
`submenuTextHoverColor`). Every new control re-litigates whether it gets a hover twin.

Make it systematic: a **Normal / Hover state switcher** at the top of the Style and Advanced
tabs that swaps which attribute set the controls below are editing.

## Why now

This is the spec whose retrofit cost grows fastest. Doing it after the ten-block tranche
means touching ten blocks; doing it now means touching two.

## Scope

**In:** normal + hover states for background, shadow, border, border-radius, text colour,
transform (spec 06). A state switcher UI. An editor preview toggle that forces the hover
state on so it can be styled without holding the mouse still.
**Out:** "parent hover" (styling a child when an ancestor block is hovered). It needs a
block-tree relationship the plugin has no concept of yet. Note it, don't build it.
**Out:** focus / active states.

## Convention

Hover attributes are the normal key with `Hover` inserted **before** the side/breakpoint
suffix, matching what `rbBorderHover*` and `spacingKeys.js` already do:

```
rbShadowColor      → rbShadowHoverColor
rbBackgroundGradient → rbBackgroundHoverGradient
rbBorderTopTablet  → rbBorderHoverTopTablet   ← existing, don't change
```

Extend `getSpacingAttrKey()` in `src/assets/utils/spacingKeys.js` rather than adding a
second key-building helper.

## Editor UI

- `StateSwitcher` — a two-tab control (`Normal` / `Hover`) rendered once per tab, holding
  state in React (**not** a block attribute; which tab you last had open must not be saved
  into post content).
- When `Hover` is active, controls below read/write the `*Hover*` keys.
- A tab shows a dot indicator when any hover value is set, so users can tell at a glance
  that a block has hover styling.
- `ColorOpacityControl` already supports a default/hover pair internally — reuse that
  pattern, don't duplicate it.

## Rendering

- **Do not generate a `<selector>:hover { … }` rule.** All instance CSS is inline on the block
  root and an inline `style` attribute cannot hold a pseudo-class
  (`context/architecture.md`). Adding a `:hover` variant to `rivoInstanceCssSelectors.js`
  would produce CSS with nowhere to live.
- Follow what `rbBorderHover*` already does: emit inline **custom properties**
  (`--rb-shadow-hover`, `--rb-background-hover`, …) and consume them from a **static**
  `.rb-block:hover { … }` rule in the shared stylesheet that spec 00 introduces. One rule
  per property, written once, serving every block.
- Emit a hover custom property **only** when its attribute is non-empty. An unset hover state
  must add no properties, and the static rule must fall back to the normal value
  (`var(--rb-shadow-hover, var(--rb-shadow, none))`) so a block with no hover styling does not
  visibly change on hover.
- Add a `transition` on the wrapper for the properties that actually have hover values, so
  hover isn't a hard snap. Spec 06 makes the duration configurable; until then use a fixed
  `0.3s ease`.

## Test plan

1. Set a hover background on hero-slider → hovering the block on the front end changes it,
   with a transition.
2. No hover values set → the block root carries **no** `--rb-*-hover-*` properties, and the
   block looks identical hovered and not (the static rule falls back to the normal value).
3. Toggle the editor "preview hover state" control → canvas shows hover styling without
   a real mouse hover; toggling off restores normal.
4. Reload the editor → the state switcher is back on `Normal` (state is not persisted).
5. Pre-existing `rbBorderHover*` content still renders — this is the regression check.
6. Per-block one-offs (`buttonBgColorHover`, `menuItemTextHoverColor`) either migrate to
   the system or are explicitly left alone and documented. Do not leave it ambiguous.
7. Keyboard: hover styles must not be the *only* affordance — confirm focus is still visible.
8. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Normal/Hover switcher drives background, shadow, border, radius, colour
- [ ] Empty hover state emits zero hover custom properties and no visible hover change
- [ ] Existing hover attributes still render (no migration break)
- [ ] Switcher state is not saved into post content
- [ ] `context/architecture.md` + `context/issues.md` updated
