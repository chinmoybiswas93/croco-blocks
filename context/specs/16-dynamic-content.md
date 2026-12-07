# Spec 16 — Dynamic Content

**Status:** Not started
**Depends on:** 03 (typography), and ideally the Phase 3 text/heading blocks
**Touches:** new `src/BlockSupport/DynamicContent.php`, `src/assets/components/controls/DynamicSourceControl/`

## Goal

Let a text field pull its value from the site instead of being typed: post title, excerpt,
featured image, author, date, custom field, site title, current date.

Large spec. Do it last in Phase 2, and only if there is a concrete use case — it is the
kind of feature that gets built because competitors have it and then goes unused.

## Prefer core's mechanism

WordPress has **Block Bindings** (`metadata.bindings`) since 6.5, with a registered-source
API. Use it:

- Register sources via `register_block_bindings_source()` rather than inventing a
  `{{post_title}}` token syntax and a parser to go with it.
- Bindings are stored in block metadata, understood by core, and survive the plugin being
  deactivated more gracefully than a custom token in post content would.
- The plugin's job is then a **UI** for choosing a source, plus a few custom sources core
  doesn't ship.

If a token-parsing approach is chosen instead, that is a deliberate departure and the reason
belongs in this file.

## Scope

**In:** post title, excerpt, date, modified date, author name, featured image URL, permalink,
site title/tagline, current date, and a custom-field source.
**Out:** dynamic *queries* (listing posts) — that is the posts block, Phase 3.
**Out:** ACF/Meta Box-specific integrations. The generic custom-field source covers the
common case; named integrations are separate specs with separate dependencies.

## Custom fields — the security boundary

- Expose **only** fields the current user may read, and never fields whose key starts with
  `_` (WordPress's protected-meta convention) unless explicitly registered.
- Escape on output according to context: `esc_html()` for text, `esc_url()` for image/link
  sources. A custom field can contain anything.
- Do not allow a custom field to supply a *block attribute* (e.g. a colour or a URL that
  becomes CSS) in v1 — text content only. Widening this later is easy; narrowing is not.

## Editor UI

- A small "dynamic" toggle beside supported text fields; when on, the field is replaced by a
  source picker and shows a live preview of the resolved value.
- Show a clear placeholder when the source resolves to empty (a post with no excerpt), rather
  than rendering nothing and looking broken.
- The preview must resolve against the post being edited, not the front page.

## Fallbacks

Every dynamic field needs a fallback string. A block whose only content is an unresolved
dynamic source must render the fallback, or nothing — never a raw token, never `null`.

## Test plan

1. Bind a hero-slider heading to post title → correct on the front end, correct preview in
   the editor.
2. Bind to an excerpt on a post with no excerpt → fallback renders, not an empty element.
3. Custom field with a plain value → renders escaped; a value containing `<script>` renders
   as text, not markup. **Run this test.**
4. Protected meta (`_edit_lock`) is not offered in the picker and is refused if forced
   through a crafted update.
5. A user without `read` access to a field gets the fallback, not the value.
6. Deactivate the plugin → post content still contains readable text (or degrades
   predictably); document what happens.
7. Same block used in a reusable pattern across two posts → each resolves to its own post.
8. Featured image source with no featured image → fallback, no broken `<img>`.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Built on core Block Bindings (or the departure is justified in this file)
- [ ] Every source has a working fallback
- [ ] Custom fields escaped per context; protected meta inaccessible
- [ ] Dynamic values cannot reach CSS/attributes in v1
- [ ] `context/architecture.md` + `context/issues.md` updated
