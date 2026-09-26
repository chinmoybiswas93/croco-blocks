# Block Spec 06 — Image

**Status:** Not started
**Slug:** `image`
**Depends on:** specs 01–05, spec 11 (link)
**Touches:** `src/assets/blocks/image/`, `config/blocks.php`

## Goal

An image block with aspect-ratio cropping, object-fit, hover effects, caption styling, an
optional lightbox, and shape masking — the things core's image block doesn't do.

## Scope

**In:** media selection, size/ratio, object-fit + object-position, border/radius/shadow from
the shared tab, hover effects (zoom/greyscale/blur), caption with its own typography,
link, and lightbox.
**Out:** an image *gallery*. Separate block, separate spec.
**Out:** client-side cropping/editing — WordPress's media editor owns that.

## Performance requirements

This is the block where getting it wrong is measurable. Non-negotiable:

- Always emit `width` and `height` attributes (or an `aspect-ratio`) so the browser reserves
  space. Missing dimensions here is a direct CLS regression — see the plugin's Core Web
  Vitals exposure.
- Use `wp_get_attachment_image()` so `srcset`, `sizes`, and `decoding` come from core rather
  than being hand-rolled.
- `loading="lazy"` by default, with an explicit **"this is the LCP image"** toggle that
  switches to `loading="eager"` + `fetchpriority="high"`. A lazy-loaded hero image is a
  guaranteed LCP regression, and users need a way to opt out without editing code.

## Attributes

`imageId`, `imageUrl`, `imageAlt`, `imageSize` (registered size slug), `aspectRatio`
(`''`|`1/1`|`4/3`|`16/9`|`3/4`|`custom`), `customAspectRatio`, `objectFit`, `objectPosition`,
`width` (+`Tablet`/`Mobile`/`Unit`), `align`, `hoverEffect`, `enableLightbox` (boolean),
`caption`, `captionPosition` (`below`|`overlay`), plus spec 11's link attributes and spec 03's
typography with prefix `caption`.

## Lightbox

- Reuse core's lightbox behaviour (`core/image`'s `lightbox` support) if it can be applied to
  a custom block; only write a bespoke one if it genuinely cannot.
- A bespoke lightbox must trap focus, close on Escape, restore focus to the trigger, and
  have an accessible close button. A lightbox without focus management is worse than none.
- Lightbox and link are mutually exclusive — disable one when the other is set.

## Accessibility

- Alt text field prominent, not buried in Advanced. Offer an explicit "decorative image"
  checkbox that sets `alt=""` — that is the only acceptable way to have an empty alt.
- Warn when alt is empty and the decorative box is unchecked.
- Caption renders as `<figcaption>` inside `<figure>`.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Select an image → `srcset` and `sizes` present in the output; `width`/`height` set.
2. Aspect ratio 16/9 with `object-fit: cover` → crops without distortion at all breakpoints.
3. Lighthouse/CLS check on a page with several images → no layout shift from this block.
4. LCP toggle on → `loading="eager"` and `fetchpriority="high"`; off → `loading="lazy"`.
5. Hover zoom → smooth, and clipped by the container (`overflow: hidden` needed — verify).
6. Caption below and as overlay; caption typography controls apply.
7. Lightbox: opens, traps focus, Escape closes, focus returns to the image.
8. Setting a link disables the lightbox control and vice versa.
9. Empty alt without the decorative checkbox → editor warns; with it → `alt=""` renders.
10. Delete the underlying attachment → block degrades to a placeholder, no broken `<img>` and
    no PHP notice.

## Done when

- [ ] Dimensions/`srcset` always emitted; no CLS from this block
- [ ] LCP opt-out toggle works
- [ ] Lightbox is focus-managed and keyboard-closable
- [ ] Alt-text handling correct, decorative case explicit
- [ ] Missing attachment degrades cleanly
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
