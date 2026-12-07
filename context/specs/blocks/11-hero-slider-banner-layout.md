# Block Spec 11 — Hero slider: `banner` layout

**Status:** Done (branch `feature/spec-11-hero-banner`). The "Done when" homepage mirror check runs in SinajetBD Phase 2, once the theme exists.
**Slug:** `hero-slider` (existing block, new `layout` value)
**Depends on:** spec 00 (feature framework)
**Touches:** `src/assets/blocks/hero-slider/{block.json,index.js,render.php,style.scss,view.js}`, `src/Blocks/*HeroSliderStyleDeclarations*` (+ JS twin)

## Goal

A third layout beside `overlay` and `split`: a full-width photo banner with the copy on one side and a
soft scrim behind it, and the slide controls grouped in one compact strip. This is the common
"corporate banner" slider. SinajetBD's homepage is the first user (three 1920×810 manufacturer
banners, each with the machine on one side).

## Scope

**In:**
- **Per slide:** `textSide` (`start` | `end`): the copy column sits on that side, and the scrim
  gradient runs from that side, fading to transparent around 58%.
- **Block level:**
  - `scrimColor` and `scrimStrength` (0–1). The default is a white scrim at 0.9 → 0.7 → 0, which
    keeps dark text readable.
  - `controlsPosition` (`bottom-end` | `bottom-start` | `bottom-center`) and `controlsStyle`
    (`plain` | `panel`). `panel` puts the dots and arrows in one strip with a translucent
    background and `backdrop-filter: blur()`.
  - `dotStyle` (`dot` | `bar`).
- **Image:** a real `<img>` (not a CSS background), so the image gets `srcset`/`sizes` from the
  attachment ID, `object-fit: cover` and `object-position` from the slide's `focalPoint`. The
  first slide gets `fetchpriority="high"` and no lazy loading; the rest get `loading="lazy"`.
  This fixes LCP for every layout that adopts it.
- **Mobile** (below the block's mobile breakpoint): `stack`. The copy comes first, the image is
  shown under it at a set height (`mobileImageHeight`), the scrim is off, and each slide has its
  own `mobileFocalPoint`.

**Out:**
- video slides
- Ken Burns or parallax effects
- per-slide colour themes (dark copy on a light scrim only, for now; light-on-dark is a later
  option)

## Attributes (new)

| Key | Type | Default |
|---|---|---|
| `layout` | string | existing; add `banner` |
| `scrimColor` | string | `#ffffff` |
| `scrimStrength` | number | `0.9` |
| `controlsPosition` | string | `bottom-end` |
| `controlsStyle` | string | `panel` |
| `dotStyle` | string | `dot` |
| `mobileImageHeight` | number (px) | `240` |
| slide `textSide` | string | `start` |
| slide `imageId` | number | `0` (keeps `imageUrl` as the fallback) |
| slide `mobileFocalPoint` | object | = `focalPoint` |

The existing slide fields are reused: eyebrow, heading, text, two buttons, alt.

## Editor UI

- A **Layout** select gains "Banner".
- The **Slide** panel gains a "Text side" toggle and a mobile focal point picker.
- A new **Controls** panel holds the position, the style and the dot style.
- A **Scrim** panel holds the colour and the strength.

## Rendering

- `render.php` gains a `banner` branch. Markup:

  ```
  .rb-hero-slider--banner > .rb-hero-slider__track > .rb-hero-slide[data-side]
    > img.rb-hero-slide__media + .rb-hero-slide__inner (constrained width)
      > eyebrow, h1/h2 (first slide h1 only when `headingLevel` says so), text, buttons
  .rb-hero-slider__controls--panel (dots + prev/next) positioned per `controlsPosition`
  ```

- The scrim is `::after` on the slide, colour and strength set as custom properties, and the
  direction comes from `data-side`.
- `view.js` doesn't change: the existing slide engine, autoplay, pause on hover, and keyboard
  arrows.

## Test plan

1. Banner with 3 slides, sides start/end/start. The copy and the scrim flip per slide, and text
   contrast is ≥ 4.5:1 on the scrim's solid part.
2. `controlsStyle` panel sits bottom-end inside the content width, and the dots and arrows work by
   mouse and keyboard.
3. The first `<img>` has `fetchpriority="high"` and no `loading` attribute; the others are lazy;
   `srcset` is present.
4. At 390px: the copy is above the image, the image is 240px, there is no scrim, and the mobile
   focal point is used.
5. The editor preview matches the front end, and the `overlay` and `split` layouts are unchanged
   (diff agrotexbd's home: 0%).

## Done when

The SinajetBD homepage hero passes its mirror check at 1440 and 390 using only block settings and
theme tokens, with no hero CSS in the theme beyond colour tokens.

## Outcome notes (built)

**Attributes added beyond the table above.** They came from the SinajetBD artboard, and each is generic:
- **Layout and spacing:**
  - `controlsOffsetY` (px): lifts the controls above content that overlaps the banner
  - `bannerEndOffset` (`50%`): where end-side copy starts
  - `bannerHeadingMaxWidth`, `bannerTextMaxWidth`
  - `bannerPaddingBottomDesktop`, `bannerPaddingTopMobile`, `bannerPaddingBottomMobile`
- **Controls look:**
  - `dotSkew`: slant for the `bar` dot style
  - `dotColor`; the active dot and arrow hover use the existing `accentColor`
- **Copy:**
  - `firstHeadingLevel`: `h1`/`h2` for the first slide only
  - class hooks `eyebrowClassName`, `headingClassName`, `buttonClassName`, `secondaryButtonClassName`
  - `eyebrowMarker`: an empty `<i>` for a theme mark
  - `secondaryIcon`: `none`, `whatsapp`, `phone`, `mail` or `arrow`

**Design choice.** Banner copy uses its own element classes and zero-specificity defaults, so a theme styles it with tokens and its own component classes. Block typography attributes apply only when they are set (`--set-*` classes). See `context/architecture.md`.

**Mobile breakpoint.** 768px, the block's existing one. The SinajetBD artboard stacks at 800px, so 769–800px differs; the mirror check runs at 390 and 1440.

**Verified:**
- **Test 1:** sides and scrim flip per slide.
- **Test 2:** the panel strip sits inside the content width, and Enter/Space work on the arrows and dots.
- **Test 3:** first image `fetchpriority="high"` with no `loading`, the others lazy, `srcset` present.
- **Test 4:** at 390, copy first, image 240px, no scrim, per-slide mobile focal point, no overflow.
- **Test 5:** overlay and split render byte-identical (fixture); agrotexbd home/shop/about at 1440 and 390 unchanged. The only diff is a product image that loads inconsistently between runs, also seen before.
- **Editor:** the SSR preview equals the front end.
- **Geometry against the SinajetBD artboard at 1440:** heading, text, buttons and control strip at the same offsets and sizes.
