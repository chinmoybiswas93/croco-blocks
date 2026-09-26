# Block Specs (Phase 3)

## Scoping note — read before asking "where are the other 38?"

The gap analysis found 48 Stackable blocks with no RivoBlocks equivalent. Writing 48 specs
up front would be waste: most would be stale before anyone reached them, and the later ones
depend on decisions made while building the earlier ones.

This folder specs a **first tranche of ten**, chosen because they unlock the most layouts per
unit of work. The remaining blocks are listed in [00-backlog.md](00-backlog.md) with a
one-line note each — promote one to a full spec when it comes up for work, using the same
file format as the rest of `context/specs/`.

## Prerequisite

**Do not start Phase 3 until specs 01–04 are done** (shadow, background, typography, hover).
Every block here needs them, and retrofitting them into ten finished blocks costs far more
than building the blocks on top of a finished control layer. Spec 12 (icon library) is a hard
dependency for four of the ten.

## Order

| # | Spec | Depends on | Why this position |
|---|---|---|---|
| 01 | [container](01-container.md) | 01–05 | Everything else nests inside it |
| 02 | [columns](02-columns.md) | container | The layout primitive |
| 03 | [heading](03-heading.md) | 03 (typography) | Simplest content block; proves the pattern |
| 04 | [text](04-text.md) | heading | Nearly identical; do them together |
| 05 | [button](05-button.md) | 04, 11, 12 | First block with states + links + icons |
| 06 | [image](06-image.md) | 01–05 | Needs its own sizing/ratio work |
| 07 | [icon](07-icon.md) | 12 | Thin wrapper once the icon library exists |
| 08 | [accordion](08-accordion.md) | container | First block needing frontend interactivity |
| 09 | [tabs](09-tabs.md) | accordion | Shares the a11y pattern with accordion |
| 10 | [posts](10-posts.md) | 03, 04, 06 | Largest; the only query-driven block here |

## Rules for every block in this tranche

Beyond `context/ai-workflow.md`'s "Adding a new block" checklist:

- **Dynamic render.** Both existing blocks use `render.php`, and the shared `InstanceCss`
  path assumes it. Do not introduce the plugin's first static-save block here.
- **InnerBlocks where it makes sense.** A container that can only hold a fixed set of
  children is a dead end. Prefer `InnerBlocks` over bespoke repeater attributes — the
  hero-slider's `slides` array is the pattern to *not* copy for new blocks.
- **Shared controls only.** If a block needs a control that doesn't exist, that is a Phase 1
  spec, not an inline one-off. This is how the plugin ended up with three hand-rolled
  typography implementations.
- **`rb-` prefix** on every class and custom property.
- **Register the slug** in `config/blocks.php` — a block not listed there is never registered.
- **Accessibility is in the definition of done**, not a follow-up. Keyboard operation and
  screen-reader semantics are listed per block below.

## Shared test plan

Every block spec's test plan assumes these, so they aren't repeated in each file:

1. Block is insertable from the inserter under the Rivo Blocks category.
2. Renders identically in editor and on the front end.
3. Shared Advanced tab (padding/margin/border/background/shadow) applies to it.
4. Deactivating the block in the admin active-blocks screen removes it cleanly.
5. Works at all three breakpoints.
6. `php -l` clean on every PHP file touched; `npm run build` clean.
7. No PHP notices with `WP_DEBUG` on.
