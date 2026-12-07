# Spec 18 — CSS Optimization

**Status:** Not started
**Depends on:** Phase 1 complete (there is little to optimise before then)
**Touches:** `src/BlockSupport/InstanceCss.php`, `src/Controllers/BlockController.php`

## Goal

Reduce the CSS the plugin ships per page. Performance work, not a feature — which is exactly
why it belongs after Phase 1 and not before: optimising a control layer that is still
changing shape means doing it twice.

## Starting position (read this before scoping)

Block stylesheets are already enqueued on demand through the `render_block` filter — that
part is good and this spec extends it.

**But instance CSS is not deduplicated and does not use a shared `<style>` block.** Every
block instance carries its full declaration string inline on its root; `InstanceCss::try_queue()`
is a no-op returning `false` and `InstanceCss::bootstrap()` is empty (`context/architecture.md`).
Ten identical cards on a page means ten copies of the same declarations in the HTML.

So "revive dedup" is a real, unclaimed item — decide here whether it is worth it. The reason it
was removed was to avoid injecting `<style>` nodes into post content, and that reason still
stands; the honest options are (a) leave inline and accept the repetition, (b) emit one
`<style>` in `wp_head` keyed by content hash, which needs the declarations known before
`the_content` runs. Do not assume (b) is already half-built.

## Scope

**In:**
- Merge the per-block `style-index.css` files that are actually used on a page into one
  request instead of N.
- Decide the inline-vs-shared-`<style>` question above, and either implement dedup or record
  the decision not to in `context/architecture.md`.
- Drop rules for controls a page doesn't use (no shadow anywhere → no shadow rules).
- Inline small critical CSS in `wp_head` rather than issuing a request for a few hundred bytes.
- Cache the generated per-page CSS with a transient keyed by the set of blocks present.

**Out:** a full unused-CSS purge (PurgeCSS-style static analysis). It cannot see dynamically
added classes and will eventually delete something needed at runtime.
**Out:** minifying at request time. Minify at build time; doing it per request trades CPU for
bytes on every page load.

## Correctness constraints

Every optimisation here can break rendering in ways that only show on some pages. Non-negotiable:

- The cache key must include **every** input: the block set, the plugin version, the
  breakpoint option (spec 13), and the theme. A stale key serving old CSS after an update is
  the classic failure.
- Invalidate on plugin update, theme switch, and any settings save.
- Provide an off switch (filter or constant) so a site hitting a bug can disable the whole
  optimisation layer without deactivating the plugin.
- Never optimise in the **editor** — the editor needs the full stylesheet, always.

## Measure before and after

State the numbers in the PR: CSS bytes and request count for a representative page, before
and after. An optimisation spec with no measurement is not done, it is just changed.

## Test plan

1. Baseline: record CSS request count and total bytes for a page with both blocks.
2. After: fewer requests, fewer bytes, and the page renders **pixel-identically**.
   Screenshot-compare, don't eyeball.
3. Page with no shadows → no shadow rules in the output; add a shadow → they reappear
   (cache invalidates).
4. Update the plugin version → cache invalidates, no stale CSS.
5. Switch theme → cache invalidates.
6. Change a breakpoint (spec 13) → cache invalidates.
7. Turn the off switch on → behaviour reverts to today's, page still correct.
8. Editor is unaffected: full CSS, everything styleable.
9. Two different pages with different block sets → each gets its own correct CSS, no bleed
   between cache entries.
10. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Measured improvement stated in the PR
- [ ] Pixel-identical rendering, verified by screenshot comparison
- [ ] Cache key covers version, theme, settings, block set — invalidation tested for each
- [ ] Off switch exists and works
- [ ] Editor untouched
- [ ] `context/architecture.md` + `context/issues.md` updated
