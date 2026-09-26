# Spec 12 — Icon Library

**Status:** Not started
**Depends on:** none
**Touches:** new `src/Core/Icons.php`, `src/assets/components/controls/IconControl/`, `src/assets/blocks/hero-slider/index.js`

## Goal

There is no icon system. The hero-slider's "button icon" is a media-library **image**
(`buttonIconId` / `buttonIconUrl`), and the nav menu's dropdown indicator is drawn in CSS.
Several Phase 3 blocks (icon-box, icon-list, number-box, feature) are not buildable without
a real icon picker.

## Scope

**In:** a bundled inline-SVG icon set, a searchable picker, and shared icon styling
(size, colour, rotation, shape/background, padding).
**Out:** FontAwesome Pro kits, remote icon CDNs, user SVG upload. Uploading arbitrary SVG is
a well-known XSS vector and would need a sanitiser (`safe-svg`-class) this plugin should not
own. Say no to it explicitly rather than leaving it as a maybe.

## Icon source

Bundle a curated set as inline SVG, not an icon font:

- No webfont request, no FOIT, and icons inherit `currentColor`.
- Start from `@wordpress/icons` (already a dependency, so zero new supply chain) plus a
  small curated additions file. Prefer this over pulling in a large third-party set.
- Icons are stored by **name** (`rbIconName: 'arrow-right'`), never as raw SVG markup in
  post content. Storing markup would put unsanitised SVG into the database and make every
  render a sanitisation problem.
- PHP resolves name → SVG at render time from a map in `src/Core/Icons.php`. An unknown name
  renders nothing.

## Attributes (shared, per icon-bearing block)

`rbIconName`, `rbIconSize` (+`Tablet`/`Mobile`/`Unit`), `rbIconColor`, `rbIconRotation`,
`rbIconShape` (`''`\|`circle`\|`square`), `rbIconShapeColor`, `rbIconShapePadding`,
`rbIconShapeBorderRadius`.

## Editor UI

- `IconControl`: a searchable grid in a `Popover`, grouped by category, with a "None" option.
- Search must filter on both name and keyword aliases (`bin` should find `trash`).
- Styling sub-controls appear only once an icon is selected.

## Accessibility

Decorative icons render `aria-hidden="true"` and `focusable="false"`. An icon that carries
meaning on its own (an icon-only button) needs a label — the control should ask for one and
warn when it's missing. Get this right in the shared component and every consuming block
inherits it.

## Migration

The hero-slider's existing image-based button icon keeps working. Do **not** silently convert
`buttonIconId` into `rbIconName` — there is no mapping from an arbitrary uploaded image to a
library icon. Support both: if `rbIconName` is set it wins, otherwise fall back to the
existing image path.

## Test plan

1. Pick an icon on a hero-slider button → renders as inline SVG, editor and front end.
2. Existing content using `buttonIconId` still renders its image, unchanged. Regression check.
3. Set icon colour from the theme palette → applied via `currentColor`.
4. Size responsive across all three breakpoints.
5. Shape `circle` + shape colour + padding → correct circular background.
6. Set `rbIconName` to a name not in the map via a crafted REST update → renders nothing,
   no PHP notice. **Run this test.**
7. Search "bin" → finds the trash icon (alias matching works).
8. Icon-only button with no label → editor warns; with a label → screen reader announces it.
9. Page with icons makes **no** external font/CDN request (check the network tab).
10. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Icons stored by name, resolved server-side, unknown names render nothing
- [ ] No raw SVG in post content, no SVG upload path
- [ ] No external requests
- [ ] Existing hero-slider image icons still work
- [ ] a11y: decorative hidden, meaningful labelled
- [ ] `context/architecture.md` + `context/issues.md` updated
