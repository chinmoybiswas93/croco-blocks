# Spec 11 — Link Control

**Status:** Not started
**Depends on:** 10 (shares wrapper-tag handling)
**Touches:** `src/assets/components/controls/LinkControl/`, `src/assets/blocks/hero-slider/index.js`, `src/assets/blocks/*/render.php`

## Goal

A reusable link control with URL, open-in-new-tab, `rel`, and `title` — plus an optional
**container link** that makes an entire block clickable. Today the hero-slider stores button
URLs inside its `slides` array with no rel/title support, and there is no shared control.

## Scope

**In:** a `LinkControl` component (URL search/picker, new tab, rel, title) and a container-link
option in the shared Advanced tab.
**Out:** link colour/hover styling — that is typography (spec 03) and hover (spec 04).

## Attributes

Shared, for the container link:

| Attribute | Type | Default |
|---|---|---|
| `rbContainerLinkUrl` | string | `''` |
| `rbContainerLinkNewTab` | boolean | `false` |
| `rbContainerLinkRel` | string | `''` |
| `rbContainerLinkTitle` | string | `''` |

Per-block links (hero-slider buttons) reuse the same `LinkControl` component but keep their
own attribute storage inside `slides` — do not restructure that array in this spec.

## Container link implementation

Do **not** wrap the block in an `<a>`. A block can contain buttons, other links, and headings;
nesting interactive elements inside an anchor is invalid HTML and breaks keyboard navigation.

Instead use the stretched-overlay pattern:

- Render a single absolutely-positioned `<a class="rb-container-link">` covering the wrapper,
  with the wrapper set to `position: relative`.
- The overlay anchor needs accessible text — use the link title, or the block's own heading
  text, in a visually-hidden span. An empty anchor is a screen-reader dead end.
- Any real links/buttons inside the block need a higher `z-index` so they stay clickable;
  test this, it is the failure mode of this pattern.

## rel handling

- When `newTab` is on, force `noopener` into `rel` (add it, don't overwrite user values).
- Sanitise `rel` to a known token list (`nofollow noopener noreferrer sponsored ugc external`)
  — free-text `rel` is an attribute-injection vector.
- `esc_url()` the href and reject non-http(s)/mailto/tel schemes server-side.

## Editor UI

- `LinkControl` wraps core's `__experimentalLinkControl` so users get post search and the
  familiar UI, with the rel/title fields added below it.
- Container link lives in a `Link` `PanelBody` in the Advanced tab, with a warning when the
  block already contains its own links.
- In the editor the container-link overlay must **not** be active — clicking the block should
  select it, not follow the link.

## Test plan

1. Set a container link → the whole block is clickable on the front end.
2. A button inside the same block still activates the button's own link, not the container's.
3. Keyboard: Tab reaches the container link once, with an announced accessible name; inner
   links remain reachable.
4. New tab on → `target="_blank"` and `rel` contains `noopener`.
5. Enter `rel` = `nofollow" onmouseover="alert(1)` → sanitised to `nofollow`. **Run this test.**
6. Enter `javascript:alert(1)` as the URL → rejected server-side, no href rendered.
7. In the editor, clicking the block selects it and does not navigate.
8. No link set → no overlay anchor and no `position: relative` added to the wrapper.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Container link works without nesting interactive elements
- [ ] Inner links/buttons stay clickable and keyboard-reachable
- [ ] Overlay anchor has an accessible name
- [ ] `rel` and URL sanitised server-side
- [ ] Editor click selects rather than navigates
- [ ] `context/issues.md` updated
