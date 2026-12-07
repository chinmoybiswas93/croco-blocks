# Block Spec 08 — Accordion

**Status:** Superseded by WordPress core: `core/accordion (with accordion-item/heading/panel)` ships in WP 7.1 (verified on 7.1.5, 2026-12-08). Do not build; style the core block from the theme instead. Reopen only if a site must support WP < 7.0.
**Slugs:** `accordion`, `accordion-item`
**Depends on:** block spec 01 (container)
**Touches:** `src/assets/blocks/accordion/`, `src/assets/blocks/accordion-item/`, `config/blocks.php`

## Goal

A collapsible accordion whose panels hold arbitrary inner blocks. The first block in the
tranche with real frontend interactivity beyond the existing sliders, so it sets the pattern
that `tabs` will follow.

## Scope

**In:** multiple items, single-open vs multi-open, default-open item, icon indicator with
position and rotation, header/panel styling, smooth open/close.
**Out:** nested accordions inside accordions. Allow it if it falls out naturally, but do not
spend effort making it work.
**Out:** deep-linking to an open panel (URL hash). Nice, but separate.

## Implementation: use `<details>`/`<summary>`

Build on native `<details>`/`<summary>` rather than divs plus ARIA and a click handler:

- Keyboard operation, screen-reader semantics, and open/close state come free and correct.
- **Content is visible and expandable with JavaScript disabled** — which the current
  block set has no precedent for, and which matters for SEO and resilience.
- JS is then only needed for the "single open at a time" behaviour and the animation, both
  of which are progressive enhancements.

Animating `<details>` requires care (`content-visibility` / grid-rows `0fr`→`1fr`, not
`height: auto`). Accept a slightly less flexible animation in exchange for the semantics;
do not abandon `<details>` to get an easier transition.

## Attributes

**`accordion`:** `allowMultipleOpen` (boolean, `false`), `iconName` / `iconPosition` /
`iconRotateOnOpen` (spec 12), `gap` (+`Unit`), plus shared styling for headers and panels.

**`accordion-item`:** `title`, `isOpenByDefault` (boolean), `anchor`.

`accordion-item` sets `parent: [ 'rivoblocks/accordion' ]`; the panel is `InnerBlocks`.

## Frontend script

Follow spec 07's pattern: register once, enqueue only when an accordion is actually rendered.
Do not add a second ad-hoc script-loading approach.

## Accessibility

- Native `<summary>` handles focus and Enter/Space. Do not add `tabindex` or `role="button"`.
- The indicator icon is decorative (`aria-hidden`).
- Respect `prefers-reduced-motion` — no animation, instant open.
- Panel headings: let the user choose the heading level for the `<summary>` content so the
  accordion doesn't break the document outline.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Insert an accordion with three items; each panel accepts arbitrary inner blocks.
2. **JavaScript disabled → all panels are expandable and their content is in the HTML.**
   Run this first; it is the point of the `<details>` approach.
3. `allowMultipleOpen: false` → opening one closes the others; `true` → independent.
4. `isOpenByDefault` on item 2 → open on load, correct on the front end.
5. Keyboard: Tab to a header, Enter and Space both toggle it.
6. Screen reader announces expanded/collapsed state without any custom ARIA.
7. Icon rotates on open; reduced-motion → no animation, still toggles.
8. Script enqueued only on pages containing an accordion, once.
9. Heading level for item titles is configurable and renders correctly.
10. Long panel content → animation doesn't clip or jump.

## Done when

- [ ] Works fully with JS disabled
- [ ] Native `<details>` semantics, no custom ARIA or tabindex
- [ ] Single/multi open modes both correct
- [ ] Reduced motion respected; script enqueued on demand
- [ ] Both slugs added to `config/blocks.php`; `context/issues.md` updated
