# Spec 10 — HTML Tag Control

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/controls/HtmlTagControl/`, `src/assets/blocks/*/render.php`

## Goal

Let the wrapper element's tag be chosen per block (`div`, `section`, `article`, `aside`,
`header`, `footer`, `main`, `nav`). Everything currently renders a hardcoded `div` (or `nav`),
which makes correct document outline impossible.

Small spec, real accessibility and SEO value.

## Scope

**In:** a tag selector for the block wrapper, per block, with a per-block allow-list.
**Out:** heading-level selection (`h1`–`h6`) inside content blocks — that belongs to the
heading block's own spec, where the level is content, not a wrapper choice.

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `rbHtmlTag` | string | `''` (empty = the block's own default) |

Shared attribute, merged like the rest of the `rb*` advanced set.

## Allow-list

Each block declares which tags make sense for it; the control only offers those. The
navigation-menu block should default to `nav` and probably offer nothing else. The list is
defined **in PHP** and passed to the editor, so the server can validate against the same
source when rendering:

```php
// Never render an arbitrary attribute value as a tag name.
$tag = in_array( $attributes['rbHtmlTag'], $allowed, true ) ? $attributes['rbHtmlTag'] : $default;
```

That validation is the whole security surface of this spec. An unvalidated tag name is
markup injection.

## Editor UI

- A `SelectControl` at the top of the Advanced tab.
- Help text noting that `main` should appear once per page and `header`/`footer` have
  landmark meaning — users will otherwise reach for `section` on everything.
- Warn (don't block) if `main` is chosen on a block inside a reusable/synced pattern.

## Test plan

1. Set a hero-slider to `section` → front-end markup uses `<section>`, all classes and the
   instance key preserved.
2. Leave the tag empty → markup is byte-identical to before this spec. Regression check.
3. Send an invalid tag (`script`, `img`, `sectio`) via a crafted REST update → falls back to
   the default, does not render. **Run this test.**
4. Navigation-menu offers only its allowed tags; picking one works.
5. The editor canvas uses the same tag as the front end (block-editor wrapper parity).
6. Check the document outline with an a11y tool after setting `header`/`main`/`footer` on
   three blocks → landmarks reported correctly.
7. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Tag renders from a server-validated allow-list
- [ ] Invalid values fall back silently to the default
- [ ] Empty value produces byte-identical markup to today
- [ ] Editor and front end agree on the tag
- [ ] `context/issues.md` updated
