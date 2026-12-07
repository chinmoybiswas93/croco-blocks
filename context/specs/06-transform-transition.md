# Spec 06 — Transform & Transition

**Status:** Not started
**Depends on:** 04 (hover state system)
**Touches:** `src/assets/components/controls/TransformControl/`, `src/assets/components/inspector/AdvancedControls/AdvancedControls.js`, `src/BlockSupport/AdvancedSpacingAttributes.php`

## Goal

Add translate / rotate / scale / skew with a transform origin, in both normal and hover
states, plus a configurable transition duration and easing. This is what makes "lift the card
on hover" possible without custom CSS.

Do this **after** spec 04, not before — transform is only interesting as a hover effect, and
building it first means building the hover plumbing twice.

## Scope

**In:** translateX/Y, rotate, scaleX/Y, skewX/Y, transform-origin, transition duration +
easing. Normal and hover.
**Out:** 3D transforms (perspective, rotateX/Y, translateZ). Rarely used, and they interact
badly with `overflow` and stacking contexts.
**Out:** named "hover effect" presets (lift / zoom / float). Once the primitives exist a
preset layer is cheap — make it a follow-up spec, not a v1 requirement.

## Attributes

Normal: `rbTranslateX`, `rbTranslateY`, `rbRotate`, `rbScaleX`, `rbScaleY`, `rbSkewX`,
`rbSkewY`, `rbTransformOrigin`, `rbTransformUnit`.
Hover: the same list with `Hover` inserted per the spec-04 convention
(`rbTranslateHoverX`, `rbRotateHover`, …).
Transition: `rbTransitionDuration` (number, ms, default `null`),
`rbTransitionEasing` (string, default `''` → `ease`).

All strings default `''`; empty means "not part of the transform".

## Editor UI

- New `TransformControl` in a `Transform & Transition` `PanelBody`, Advanced tab, below
  Size & Position.
- Sliders for rotate (−180…180°) and scale (0…2), unit-aware number fields for translate,
  a nine-point grid picker for transform-origin.
- Transition duration/easing appear **once**, not per state — a transition is a property of
  the block, not of a state.
- A Reset button per sub-field; `transform` composed of six half-set values is hard to undo
  by hand.

## Rendering

- Compose a single `--rb-transform` value in the documented order —
  `translate() rotate() scale() skew()`. Order matters in CSS; fix it and document it, or
  the same numbers will produce different results between editor and front end.
- Omit identity components: no `rotate(0deg)` filler in the output. If every component is
  empty, emit no `transform` at all.
- `transition` merges with whatever spec 04 set for colour/shadow — build one combined
  `transition` declaration rather than two competing ones.
- `@media (prefers-reduced-motion: reduce)` must neutralise the transition (not the
  transform — a static transform is a layout choice, not motion).

## Test plan

1. translateY −10px on hover + 300ms duration → the block lifts smoothly on the front end.
2. Rotate 45° normal state → applied in editor and front end identically.
3. Scale 1.05 hover on a block that also has a hover background (spec 04) → **one**
   `transition` declaration covering both, not two.
4. Transform origin `top left` → rotation pivots correctly.
5. Set every transform field empty → no `transform` property in the output.
6. Enable OS "reduce motion" → transition is suppressed, transform still applied.
7. Transform on a block with `overflow: hidden` (spec 05) → confirm the interaction is
   sane and documented if it clips.
8. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Normal + hover transforms render identically editor vs front end
- [ ] Component order is fixed and documented in the code
- [ ] Empty transform emits nothing
- [ ] One merged `transition` declaration, reduced-motion respected
- [ ] `context/issues.md` updated
