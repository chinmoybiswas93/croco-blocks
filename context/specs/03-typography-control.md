# Spec 03 — Shared Typography Control

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/controls/TypographyControl/`, `src/assets/blocks/hero-slider/index.js`, `src/assets/blocks/navigation-menu/index.js`, `src/assets/utils/parsePresetSize.js`

## Goal

Typography is currently hand-rolled per block: hero-slider has `headingFontSize*`,
`headingLineHeight*`, `textFontSize*`; navigation-menu has `menuItemFontSize*`,
`menuItemFontWeight`, `menuItemLineHeight*`, `menuItemLetterSpacing*`. Same concept, three
copies, and neither block exposes font family, style, transform, or text shadow.

Replace with **one reusable `TypographyControl`** that takes an attribute prefix and drives
the whole set.

## Scope

**In:** font family, size (responsive, already exists via `ResponsiveUnitControl`), weight,
style, line height, letter spacing, text transform, text decoration, text shadow.
**Out:** a global typography *system* (site-wide defaults) — that is spec 14.
**Out:** rewriting the existing attribute names. The control is parameterised by prefix, so
`headingFontSize` / `menuItemFontSize` keep working; new sub-controls add new keys under the
same prefix (`headingFontFamily`, `menuItemTextTransform`, …). No content migration.

## API

```js
<TypographyControl
    label={ __( 'Heading', 'rivoblocks' ) }
    prefix="heading"           // → headingFontSize, headingFontWeight, headingFontFamily…
    attributes={ attributes }
    setAttributes={ setAttributes }
    presets={ useSetting( 'typography.fontSizes' ) }
    features={ [ 'family', 'size', 'weight', 'lineHeight', 'letterSpacing', 'transform' ] }
/>
```

`features` lets a block opt out of what it doesn't need (the nav menu has no use for
text-shadow) without forking the component.

## Attributes (per prefix)

`<prefix>FontFamily`, `<prefix>FontWeight`, `<prefix>FontStyle`, `<prefix>TextTransform`,
`<prefix>TextDecoration`, `<prefix>TextShadow` — all `string`, default `''`.

Size / line-height / letter-spacing keys already exist on both blocks in the
`<prefix>FontSize{Desktop,Tablet,Mobile}` + `<prefix>FontSizeUnit` shape — **reuse them
verbatim**, don't invent a parallel set.

## Font family

Read families from `useSetting( 'typography.fontFamilies' )` — theme.json / the Font Library
is the source of truth. Do **not** ship a bundled Google-Fonts list or enqueue webfonts from
the plugin; if a family isn't registered by the theme it isn't offered. This keeps the plugin
free of a font-loading subsystem it doesn't otherwise need.

## Rendering

- Emits `--rb-<prefix>-font-family`, `--rb-<prefix>-font-weight`, etc. through the existing
  `InstanceCss` path — no new mechanism.
- Font size keeps its current per-breakpoint custom properties and mobile-first min-width
  media queries (782px / 960px, `$rb-spacing-bp-*`).
- `parsePresetSize.js` stays the parser for preset values, including the fluid `clamp()` path.

## Test plan

1. Before touching anything, record the rendered CSS of a configured hero-slider and nav
   menu. After the refactor the output must be **byte-identical** for unchanged attributes.
2. Hero-slider heading: set family, weight 700, uppercase transform, 2px letter spacing →
   editor and front end match.
3. Font-size preset dropdown still works, still applies to the active breakpoint only
   (deliberate, see `context/issues.md`).
4. Test with theme.json `typography.fluid: true` → `clamp()` presets still parse.
5. Nav menu: `features` excludes text-shadow → the control is absent, not disabled.
6. A family registered by the theme renders; the plugin enqueues no extra font files
   (check the network tab).
7. Set every field back to empty → no typography custom properties emitted.
8. `npm run build` clean.

## Done when

- [ ] One `TypographyControl` drives both blocks; the three hand-rolled copies are gone
- [ ] Output byte-identical for pre-existing content
- [ ] Font families come from theme.json only, no plugin-side font loading
- [ ] `context/architecture.md` updated (it currently documents the per-block wiring)
- [ ] `context/issues.md` updated
