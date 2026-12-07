# Block Spec 10 — Posts

**Status:** Not started
**Slug:** `posts`
**Depends on:** block specs 03 (heading), 04 (text), 06 (image)
**Touches:** `src/assets/blocks/posts/`, `config/blocks.php`

## Goal

A query-driven post listing: grid or list layout, configurable fields (image, title, excerpt,
meta, read-more), taxonomy filtering, ordering, and pagination.

The largest block in the tranche and the only one that touches the database. Do it last.

## Scope

**In:** post type selection, count, offset, order/orderby, taxonomy filter, include/exclude by
ID, layout (grid/list) with responsive columns, per-field toggles and styling, excerpt length,
read-more link, and a no-results message.
**Out:** infinite scroll and AJAX filtering. Both need a REST endpoint and client state;
separate spec.
**Out:** a full query-loop replacement. Core's Query Loop exists — this block is the
styled/simple alternative, not a competitor. If a user needs full control, they should use
Query Loop.

## Query safety

Every input here reaches `WP_Query`. This is the block where a mistake is a vulnerability,
not a visual bug.

- Whitelist `orderby` against a fixed list. Never pass a user string through — it reaches SQL.
- Sanitise post type against `get_post_types()`; taxonomy against `get_taxonomies()`; term IDs
  as integers.
- Cap `postsPerPage` (e.g. 100). An unbounded value is a trivial DoS on a large site.
- Respect post status and capability: only `publish` for anonymous visitors. Never expose
  drafts or private posts in the front-end query.
- Use `WP_Query`, not `get_posts()` with raw args, and never `$wpdb` directly.

## Performance

- Set `'no_found_rows' => true` when pagination is off — the `SQL_CALC_FOUND_ROWS` it avoids
  is the single biggest cost of a listing query.
- `'update_post_meta_cache' => false` when no meta is displayed.
- Use `wp_get_attachment_image()` for thumbnails (inherits `srcset`/lazy, per block spec 06).
- Consider a short transient cache for identical queries; make it optional and invalidate on
  `save_post`.

## Attributes

`postType`, `postsPerPage`, `offset`, `orderBy`, `order`, `taxonomy`, `terms` (array of IDs),
`includeIds`, `excludeIds`, `layout` (`grid`|`list`), `columns` (+`Tablet`/`Mobile`),
`gap` (+`Unit`), field toggles (`showImage`, `showTitle`, `showExcerpt`, `showMeta`,
`showReadMore`), `excerptLength`, `titleTag`, `imageSize`, `imageRatio`, `metaSeparator`,
`readMoreText`, `noResultsText`, plus pagination attributes.

## Accessibility & semantics

- Render as a `<ul>`/`<li>` list, or as `<article>` elements — not a pile of `div`s.
- Post titles use a configurable heading level (`titleTag`) so a listing on a page doesn't
  break the outline.
- The read-more link needs context: "Read more" repeated ten times is useless to a screen
  reader. Append the post title in a visually-hidden span.
- Pagination is a `<nav>` with an accessible label and a marked current page.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Default settings → latest posts render with image, title, excerpt.
2. Grid 3 columns desktop / 2 tablet / 1 mobile → correct at each breakpoint.
3. Filter by category → only matching posts; filter with no matches → the no-results message.
4. Order by title ascending → correct; try an invalid `orderby` via a crafted block update →
   falls back to the default, no SQL error. **Run this test.**
5. `postsPerPage: 9999` → capped, no timeout.
6. Create a draft and a private post → neither appears for an anonymous visitor.
7. Custom post type appears in the picker and queries correctly.
8. Query count on the page (Query Monitor) is reasonable — no N+1 per post.
9. Thumbnails have `srcset` and dimensions; no CLS on load.
10. Read-more links announce their target post; pagination is keyboard-operable.
11. Post with no featured image → layout doesn't collapse; no broken `<img>`.
12. Empty excerpt → falls back to trimmed content or renders nothing, not `[…]` alone.

## Done when

- [ ] All query inputs whitelisted/sanitised; invalid input falls back safely
- [ ] Drafts and private posts never leak
- [ ] `postsPerPage` capped; query flags tuned
- [ ] Semantic list/article markup with configurable heading level
- [ ] Read-more links and pagination accessible
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
