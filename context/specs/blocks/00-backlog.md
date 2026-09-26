# Block Backlog

Blocks identified in the Stackable gap analysis that are **not yet specced**. Promote one to
a full spec file (same format as the rest of `context/specs/`) when it comes up for work.

Roughly ordered by usefulness within each group. "Covered by" means the block may not need to
exist at all once the listed work lands — check before building it.

## Layout

| Block | Note |
|---|---|
| `hero` | Largely covered by `container` (spec 01) + a pattern. Probably a pattern, not a block. |
| `card` | Same — `container` + pattern. Only spec it if card-specific controls emerge. |
| `spacer` | Trivial, but core already ships `core/spacer`. Justify before duplicating. |
| `divider` / `separator` | Core has `core/separator`; the gap is decorative SVG shapes. Spec the shapes, not the block. |

## Content

| Block | Note |
|---|---|
| `subtitle` | Almost certainly a style variation of `text`, not a block. |
| `blockquote` | Core has one; the gap is styling, which the shared controls close. |
| `icon-list` / `icon-list-item` | Needs spec 12 (icons). Real gap — core lists can't do per-item icons. |
| `icon-label` | Thin composite of `icon` + `text`. Low priority. |

## Composite / marketing

| Block | Note |
|---|---|
| `icon-box` | Icon + heading + text. Common, worth a real spec after the tranche. |
| `feature` / `feature-grid` | Composite of container + columns + icon-box. Likely patterns. |
| `image-box` | Image with overlay text. Distinct enough to warrant a block. |
| `number-box` | Icon-box with a number. Style variation candidate. |
| `call-to-action` | Pattern, not a block. |
| `pricing-box` / `price` | `price` has real formatting logic (currency, decimals). Worth a spec. |
| `team-member`, `testimonial` | Patterns over container + image + text. |
| `notification` | Dismissible state needs JS + a persistence decision. Own spec. |
| `timeline` | Genuinely custom layout/CSS. Own spec. |

## Interactive

| Block | Note |
|---|---|
| `carousel` | The InnerBlocks-based sibling of the existing `hero-slider`. Consider generalising `hero-slider` instead of adding a second slider — two slider implementations is a maintenance trap. |
| `horizontal-scroller` | Simpler than carousel; CSS scroll-snap. |
| `expand` / show-more | Small; shares the accordion a11y pattern. |
| `video-popup` | Needs a lightbox. Bundle with `image` lightbox work. |
| `countdown` | Timezone handling is the whole difficulty. Own spec. |
| `count-up` | IntersectionObserver + number animation. Depends on spec 07. |
| `map` | Requires a third-party API key. Decide the privacy/consent story first. |

## Data

| Block | Note |
|---|---|
| `progress-bar` / `progress-circle` | Simple; needs correct ARIA (`role="progressbar"`). |
| `table-of-contents` | Must parse headings server-side. Own spec; harder than it looks. |

## Excluded on purpose

- `design-library` — that is spec 17, not a block.
- Anything that duplicates a core block without adding a control the shared Advanced tab
  doesn't already provide. Check core first, every time.
