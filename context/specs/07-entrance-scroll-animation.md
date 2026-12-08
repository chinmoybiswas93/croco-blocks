# Spec 07 — Entrance & Scroll Animation

**Status:** Done (2026-12-08, built for SinajetBD)
**Depends on:** none in the end: it uses the CSS `translate`/`scale` properties, not spec 06's transform plumbing
**Touches:** `src/assets/components/controls/AnimationControl/`, new `src/assets/shared/rb-animation.js`, `src/Controllers/BlockController.php` (script enqueue)

## As built

- **Any block, core included** (`src/BlockSupport/Animation.php`, `src/assets/animation/`): the
  attributes are added to every block type (`register_block_type_args`, hooked at plugin boot so
  core blocks registered on `init` get them, else the REST block renderer rejects them with 400),
  and in the editor via `blocks.registerBlockType`, so static blocks keep them. A skip list
  (freeform, HTML, template part, post content, patterns) and the `rivoblocks_animation_supported`
  filter decide which blocks.
- **`rbAnimationStagger`** (ms), beyond the original scope: the block's items animate instead of the
  block (a list's or Query Loop's entries, else its direct children; single wrappers such as a
  Query's `<ul>` are descended, a lone card is not). Items revealed in the same observer batch are
  delayed one after another (`--rb-animation-index`, capped at 6 steps). A stagger block inside a
  stagger block adds its items to the outer cascade rather than moving as one piece.
- **Theme defaults:** `--rb-animation-duration`, `--rb-animation-distance`, `--rb-animation-easing`,
  `--rb-animation-stagger` on `:root`; the per-block attributes override them inline.
- **Already in view at load:** left alone (no flash, no LCP/CLS cost). `display: contents`
  elements are replaced by their first child (they have no box to observe or fade).
- **Editor:** an "Animation" panel on every supported block (default Inspector group) with a Play
  button; the preview is a keyframe run restarted by flipping two classes on the block wrapper.

## Goal

Let a block animate in when it scrolls into view (fade, slide, zoom), with configurable
speed and delay. This is the first spec that needs a **shared frontend script** — today each
block ships its own `view.js` and there is no cross-block runtime.

## Scope

**In:** entrance animations (fade / slide up-down-left-right / zoom), speed, delay, and a
"once vs every time" toggle.
**Out:** scroll-*linked* animation (progress tied to scroll position, parallax). Different
mechanism, much heavier, and it needs `scroll-timeline` or a rAF loop. Separate spec.
**Out:** animating individual inner blocks in sequence (stagger).

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `rbAnimation` | string | `''` (`''`\|`fade`\|`slide-up`\|`slide-down`\|`slide-left`\|`slide-right`\|`zoom-in`\|`zoom-out`) |
| `rbAnimationDuration` | number | `null` (ms) |
| `rbAnimationDelay` | number | `null` (ms) |
| `rbAnimationOnce` | boolean | `true` |

## Frontend runtime

- One shared script, `rb-animation`, registered in `BlockController` and enqueued **only**
  when a rendered block on the page actually has `rbAnimation` set. Reuse the existing
  on-demand pattern already used for per-block frontend CSS in
  `enqueue_frontend_block_style_on_render` — do not enqueue unconditionally.
- Implementation is `IntersectionObserver` adding a `.rb-is-visible` class. No polling, no
  scroll listener.
- The pre-animation state (`opacity: 0`, `transform: …`) must be applied by a class the
  **script** adds on init, never by the server-rendered CSS. If the class came from PHP and
  JS failed to load, the content would be permanently invisible. This is the one hard
  requirement in this spec.
- `@media (prefers-reduced-motion: reduce)`: skip the animation entirely, show content
  immediately. Non-negotiable.

## Editor UI

- `Animation` `PanelBody` in the Advanced tab.
- A "Play" button that re-triggers the animation in the canvas so it can be previewed
  without reloading.
- Animations must **not** run continuously in the editor while typing — trigger on demand only.

## Test plan

1. Set slide-up on a hero-slider, reload the front end, scroll down → animates once.
2. `rbAnimationOnce: false` → re-animates when scrolled away and back.
3. Disable JavaScript entirely → **content is fully visible**, no blank block. This is the
   critical test; run it before anything else.
4. No block on the page has an animation → `rb-animation` script is not enqueued (check the
   page source).
5. Two animated blocks → script enqueued once, not twice.
6. OS "reduce motion" on → content appears immediately, no movement.
7. Delay 500ms → measurably delayed.
8. Editor Play button re-triggers; typing in the block does not re-trigger.
9. `php -l` clean; `npm run build` clean.

## Done when

- [x] Content is visible with JS disabled (checked: 0 elements below opacity 1)
- [x] Script enqueued on demand, once per page (absent on agrotexbd, which sets no animation)
- [x] Reduced-motion fully honoured (no pending class, no transition)
- [x] Editor preview is on-demand, not continuous
- [x] `context/architecture.md` updated (first shared frontend script — document the pattern)
- [x] `context/issues.md` updated
