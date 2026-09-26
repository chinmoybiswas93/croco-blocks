# Spec 02 — Background: Image, Video & Gradient

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/controls/BackgroundControl/`, `src/assets/components/inspector/AdvancedControls/AdvancedControls.js`, `src/assets/utils/advancedBackground.js`, `src/BlockSupport/AdvancedSpacingAttributes.php`

## Goal

The shared Advanced tab's Background panel is currently a **single flat colour**
(`rbAdvancedBackgroundColor`). Grow it into a real background control: colour *or* gradient,
plus an optional image/video layer with position/size/repeat and a tint overlay.

## Scope

**In:** background type switch (colour / gradient), image layer (media library), video layer
(self-hosted `<video>`), position / size / repeat / attachment, overlay tint colour + strength.
**Out:** background *shapes* and top/bottom *separators* — those are decorative SVG layers and
are a separate, later spec. Note the omission rather than half-building them.
**Out:** per-breakpoint background images (desktop image, different mobile image). Ship v1
single-image; revisit if asked.

## Attributes

| Attribute | Type | Default | Notes |
|---|---|---|---|
| `rbBackgroundType` | string | `'color'` | `color` \| `gradient` |
| `rbAdvancedBackgroundColor` | string | `''` | **already exists — do not rename** |
| `rbBackgroundGradient` | string | `''` | full CSS gradient value from core's gradient picker |
| `rbBackgroundImageId` | number | `0` | |
| `rbBackgroundImageUrl` | string | `''` | |
| `rbBackgroundVideoUrl` | string | `''` | |
| `rbBackgroundPosition` | string | `'center center'` | |
| `rbBackgroundSize` | string | `'cover'` | `cover` \| `contain` \| `auto` \| `custom` |
| `rbBackgroundSizeCustom` | string | `''` | shown when size is `custom` |
| `rbBackgroundRepeat` | string | `'no-repeat'` | |
| `rbBackgroundAttachment` | string | `'scroll'` | `scroll` \| `fixed` |
| `rbBackgroundTintColor` | string | `''` | |
| `rbBackgroundTintOpacity` | number | `0` | 0–100 |

`rbAdvancedBackgroundColor` keeps its existing name and meaning so no migration is needed
for content already saved.

## Editor UI

- New `BackgroundControl` replacing the inline `ColorOpacityControl` currently in the
  Background `PanelBody` of `AdvancedControls.js`.
- Gradient picker: use core's `__experimentalUseMultipleOriginColorsAndGradients` gradients
  origin — the same hook `ColorOpacityControl` already uses for colours, so theme.json
  gradients show up for free.
- Image/video pickers: `MediaUpload` / `MediaUploadCheck`, with a Remove button.
- Position/size/repeat controls stay hidden until an image is actually chosen.

## Rendering

- PHP: extend the advanced-background declarations to emit `--rb-bg-image`, `--rb-bg-position`,
  `--rb-bg-size`, `--rb-bg-repeat`, `--rb-bg-attachment`, `--rb-bg-tint`.
- Tint is a `::before` overlay on the wrapper (`background: var(--rb-bg-tint)`), not a
  blended background — keeps it independent of the image.
- Video background renders a real `<video autoplay muted loop playsinline>` in `render.php`,
  positioned behind content; **must** be `muted` + `playsinline` or iOS will refuse to autoplay.
- Escape the image URL with `esc_url()` before it reaches a CSS custom property.
- Mirror all of it in `advancedBackground.js` for the editor preview.

## Test plan

1. Existing content with only `rbAdvancedBackgroundColor` set still renders unchanged
   after the upgrade — this is the migration check, do it first.
2. Set a gradient → editor and front end match; theme.json gradients appear in the picker.
3. Add a background image, size `cover`, position `top center` → correct on both sides.
4. Switch size to `custom`, enter `400px auto` → applied.
5. Set tint colour + 40% strength → overlay sits above image, below content.
6. Add a video background → autoplays muted and loops on desktop Chrome and iOS Safari.
7. Remove the image → all `--rb-bg-*` properties disappear from the output, no empty
   `background-image: url()`.
8. Repeat on navigation-menu.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Pre-existing flat-colour backgrounds render unchanged (no migration needed)
- [ ] Gradient, image, video, tint all render identically editor vs front end
- [ ] Video autoplays on iOS
- [ ] Unset background emits no CSS
- [ ] `context/issues.md` updated
