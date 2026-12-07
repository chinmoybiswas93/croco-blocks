# Spec 07 — Entrance & Scroll Animation

**Status:** Not started
**Depends on:** 06 (shares the transform plumbing)
**Touches:** `src/assets/components/controls/AnimationControl/`, new `src/assets/shared/rb-animation.js`, `src/Controllers/BlockController.php` (script enqueue)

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

- [ ] Content is visible with JS disabled
- [ ] Script enqueued on demand, once per page
- [ ] Reduced-motion fully honoured
- [ ] Editor preview is on-demand, not continuous
- [ ] `context/architecture.md` updated (first shared frontend script — document the pattern)
- [ ] `context/issues.md` updated
