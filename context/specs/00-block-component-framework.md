# Spec 00 — Block Feature Framework

**Status:** Done (branch `feature/spec-00-feature-framework`)
**Depends on:** none
**Touches:** `config/features.json`, `src/BlockSupport/Features.php`, `src/BlockSupport/AdvancedSpacingAttributes.php`, `src/Controllers/BlockController.php`, `src/assets/features/`, `src/assets/components/inspector/InspectorTabs/InspectorTabs.js`, `src/assets/components/inspector/AdvancedControls/advancedAttributes.js`, `src/assets/scss/shared/`

## Goal

Specs 01–11 each add a control. Written as-is, every one of them will hand-declare its
attributes **twice** (`AdvancedSpacingAttributes.php` and `advancedAttributes.js`, ~90 keys
each today, kept in sync by hand), hand-write its `:hover` and media-query rules **once per
block** in that block's `style.scss`, and hand-wire itself into `AdvancedControls.js`.

By spec 11 that is eleven copies of the same four chores, and the ten-block tranche then
multiplies the SCSS half by ten. Build the shared plumbing first so each control spec is
"declare a feature" rather than "wire a feature into every place a feature has to be wired".

This is the piece the gap comparison against Stackable actually turned up: not that Stackable
has more controls, but that it has `addAttributes` / `addStyles` / `InspectorControls` as a
per-feature triple, so a control is declared once and lands everywhere.

> This spec runs past the folder's ~100-line "then it is two specs" rule, deliberately. Its
> three parts — schema, registry, shared stylesheet — can't ship separately: the registry needs
> the schema to declare attributes, and a feature can't own its hover rules without somewhere
> shared to put them. Splitting would create two specs that are each untestable alone.

## Scope

**In:** a single-source attribute schema with responsive/hover/sides expansion; a feature
registry that routes a feature's panel to a tab; a shared frontend stylesheet so static
`:hover` and breakpoint rules are written once for all blocks.

**Out:** changing any existing attribute name, default, or emitted CSS. This spec is a pure
refactor — the rendered output must be byte-identical before and after. It adds no user-visible
control.

**Out:** generating CSS declarations from the schema. Shadow composes five attributes into one
property, background composes colour + gradient + image; a declarative `cssVar` field would not
survive contact with either. Each feature keeps its own `declarations()` function, mirrored in
PHP — the mirroring stays manual, but is now localised to one small file per feature instead of
one 400-line class per block.

**Out:** the per-block `HeroSliderStyleDeclarations` / `NavigationMenuStyleDeclarations` pair.
They are block-specific, not feature-specific. Leave them.

## Attribute schema and expansion

One file, `config/features.json`, read by PHP (`Features::schema()`, statically cached) and
imported by JS. This deletes the hand-sync problem rather than documenting it.

```json
{
  "padding":      { "sides": true, "responsive": true, "unit": "px", "linked": true },
  "border":       { "sides": true, "responsive": true, "unit": "px", "linked": true,
                    "hover": true, "extra": { "Style": "", "Color": "" } },
  "borderRadius": { "sides": true, "responsive": true, "unit": "px", "linked": true,
                    "hover": true }
}
```

`Features::expand()` (PHP) and `expandFeature()` (JS) turn each entry into the flat
`{ key: { type, default } }` map that `register_block_type_args` and `block.json` want. Key
order is fixed and reproduces the names already in use:

```
rb + Feature + [Hover] + [Side] + [Tablet|Mobile]     → rbBorderRadiusHoverLeftMobile
rb + Feature + [Hover] + Unit                          → rbBorderHoverUnit
rb + Feature + [Hover] + Linked                        → rbBorderHoverLinked
```

`Hover` before the side/breakpoint suffix is the existing convention and what spec 04 assumes.
`extra` is an escape hatch for keys that don't fit the grid (`rbBorderStyle`, `rbShadowPreset`),
and is expanded across `hover` but not across sides or breakpoints.

**The acceptance test for the expander is that it regenerates today's ~90 keys exactly** — same
names, same types, same defaults. Diff the generated map against the current
`AdvancedSpacingAttributes::get_block_attributes()` output and require an empty diff before
deleting the hand-written one.

`getSpacingAttrKey()` / `getSpacingUnitKey()` / `getSpacingLinkedKey()` in
`src/assets/utils/spacingKeys.js` become thin wrappers over the shared key builder rather than
the if-else ladders they are now. Their signatures stay — every existing call site keeps working.

## Feature registry

Each feature is a directory under `src/assets/features/<name>/` exporting three things, mirroring
the shape Stackable settled on:

```js
export const shadow = {
    name: 'shadow',
    tab: 'advanced',                          // 'settings' | 'styles' | 'advanced'
    Panel: ShadowPanel,                       // ( { attributes, setAttributes } ) => JSX
    declarations: ( attributes ) => '…',      // CSS custom properties, PHP twin required
};
```

`registerBlockFeature( shadow )` adds it to an ordered registry. `InspectorTabs` renders the
registry for each tab instead of hardcoding `<AdvancedControls />`, so the Advanced tab stops
being a fixed component and becomes "whatever features declared `tab: 'advanced'`". The existing
padding/margin/border/background panels are migrated into features as part of this spec — they
are the proof the registry works.

Blocks opt out through `block.json`:

```json
"rivoblocks": { "disableFeatures": [ "shadow" ] }
```

Absent key means all features, matching how `get_active_blocks()` already fails open. PHP reads
the same key so a disabled feature's attributes are not registered either.

## Shared frontend stylesheet

All instance CSS is inline on the block root (see `context/architecture.md`) — an inline `style`
attribute cannot hold a `:hover` rule or a media query. Today's hover borders work because
`hero-slider/style.scss` carries static `.wp-block-rivoblocks-hero-slider…:hover` rules that read
inline custom properties, and `navigation-menu/style.scss` carries its own copy.

Move those to one stylesheet keyed on the shared `.rb-block` class (already emitted by
`InstanceCss::wrapper_class_string()`), enqueued once when any `rivoblocks/*` block renders.
A feature contributes its static rules there; a new block gets them for free. The existing
per-block hover/breakpoint includes are deleted, not left as dead duplicates.

This is what makes spec 04 buildable — hover is inline custom properties plus one shared static
rule, not a generated `:hover` selector.

## Test plan

1. Generated attribute map diffed against `AdvancedSpacingAttributes::get_block_attributes()`
   → **empty diff**. Do this before deleting anything.
2. `npm run build` clean, including the `config/features.json` import resolving from
   `src/assets/` (it sits outside `WP_SOURCE_PATH`).
3. `php -l` clean on every PHP file touched.
4. Record the full rendered HTML + CSS of a configured hero-slider and navigation-menu before
   the refactor. After: **byte-identical**. Diff, don't eyeball.
5. Editor: Advanced tab shows Padding, Margin, Border, Background exactly as before, same order,
   same panel open/closed defaults.
6. Existing saved content loads with no attribute-validation warnings in the console.
7. Hover border still works on both blocks on the front end, now from the shared stylesheet —
   confirm the per-block copies are gone from `build/blocks/*/style-index.css`.
8. Add `"rivoblocks": { "disableFeatures": [ "background" ] }` to hero-slider temporarily →
   its Background panel disappears, its `rbAdvancedBackgroundColor` attribute is not registered,
   navigation-menu is unaffected. Revert.
9. Register a throwaway feature with one attribute and a one-line panel → it appears in its
   declared tab on both blocks without either block being edited. This is the whole point of
   the spec; if step 9 needs a per-block change, the spec is not done.

## Done when

- [x] One schema file drives both PHP and JS attribute registration; the hand-synced pair is deleted
- [x] Expander reproduces every existing key name, type, and default
- [x] Rendered output byte-identical for pre-existing content
- [x] `InspectorTabs` renders a registry, not a hardcoded `AdvancedControls`
- [x] A new feature reaches every block without touching a block
- [x] Static hover/breakpoint rules live in one shared stylesheet
- [x] `context/architecture.md` + `context/issues.md` updated

## Outcome notes

- Attribute **order** changed (background now follows border, matching panel and declaration order); names, types and defaults are identical, and order has no runtime effect.
- Byte-identical output was checked with a render fixture against a build of the previous commit, not only by eye. The old hero/nav builders could join fragments with `;;`; the rendered markup never contained it (it is cleaned up before output), and the new builder joins fragments without it, so the fixture is byte-identical either way.
- Test 8 used `disableFeatures: [ "border" ]` on hero-slider (same path as `background`).
