# Spec 14 — Global Settings

**Status:** Not started
**Depends on:** 03 (typography), 13 (breakpoints — shares the settings plumbing)
**Touches:** `src/assets/admin/`, `src/Rest/SettingsController.php`, new `src/Core/GlobalStyles.php`

## Goal

Site-wide defaults for the plugin's blocks: global colours, global typography, global
spacing/border defaults, and global button styling — so a site doesn't restyle every block
by hand.

## Scope decision — read this first

WordPress already has a global styles system: **theme.json** plus the Site Editor's Styles
panel. The plugin already inherits theme.json colours correctly
(`ColorOpacityControl` → `useMultipleOriginColorsAndGradients`) and reads its font-size and
spacing presets.

So this spec is **not** "build a parallel design system". It is:

**In:** deepening theme.json *inheritance* — making font sizes and spacing behave as live
`var(--wp--preset--*)` references rather than the one-shot copied numbers documented in
`context/issues.md`, plus plugin-specific defaults that theme.json genuinely has no concept
of (default slider arrow style, default toggle breakpoint).
**Out:** a plugin-owned colour palette, a plugin-owned typography system, a plugin-owned
spacing scale. Those compete with theme.json, drift from it, and give users two places to
change the same thing. Stackable ships them for historical reasons; this plugin should not
copy that.

If a stakeholder specifically wants the Stackable-style parallel system, that is a different
decision and should be reopened as its own spec with that trade-off stated.

## The real work: live preset binding

Today `ResponsiveUnitControl`'s presets are one-shot — picking "Large" copies `32px` into the
attribute, and the block never tracks theme.json again.

- Store the **preset slug** when a preset is chosen (`headingFontSizePreset: 'large'`),
  falling back to the existing numeric attribute when it's empty.
- Render `var(--wp--preset--font-size--large)` instead of a literal value.
- Changing the theme's Large size then updates every block that uses it, which is the whole
  point.
- Keep the numeric attributes working untouched for content that already exists — the preset
  slug is additive, not a replacement.

Same approach for spacing (`--wp--preset--spacing--*`).

## Plugin-specific defaults

A small settings section for things theme.json cannot express — defaults for new blocks only,
never retroactively restyling existing ones:

- Default hero-slider autoplay / speed / arrow + dot visibility
- Default navigation-menu toggle breakpoint

Stored in the existing `rivoblocks_*` option pattern, exposed through the existing REST
namespace.

## Test plan

1. Pick the "Large" font-size preset → the rendered CSS uses
   `var(--wp--preset--font-size--large)`, not a literal `32px`. Check the actual output.
2. Change Large in the Site Editor → the block updates without being re-saved. This is the
   test that proves the whole spec.
3. Content saved before this spec (numeric attributes, no preset slug) renders identically.
4. Fluid typography (`typography.fluid: true`) → the preset var still resolves correctly;
   `parsePresetSize.js` is no longer on the critical path for preset values.
5. Switch to a theme whose theme.json lacks the `large` slug → falls back gracefully to the
   stored numeric value, does not render an unresolved `var()`.
6. Set a default autoplay speed → new hero-sliders get it; existing ones are untouched.
7. Non-admin cannot write the settings via REST.
8. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Font-size and spacing presets are live theme.json bindings, not copies
- [ ] Missing presets fall back to stored numbers, never an unresolved `var()`
- [ ] Pre-existing content renders unchanged
- [ ] No plugin-owned parallel palette/typography system was built
- [ ] `context/architecture.md` updated (it currently documents the one-shot behaviour)
- [ ] `context/issues.md` updated
