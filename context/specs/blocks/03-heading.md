# Block Spec 03 — Heading

**Status:** Not started
**Slug:** `heading`
**Depends on:** spec 03 (typography control)
**Touches:** `src/assets/blocks/heading/`, `config/blocks.php`

## Goal

A heading block wired to the shared `TypographyControl`, with a level selector and an
optional highlight/underline treatment. Deliberately the third block: it is small enough to
be a clean proof that the Phase 1 control layer actually composes.

## Scope

**In:** rich-text heading, level `h1`–`h6` + `p`, full typography, text colour + gradient
text, highlight background behind the text, and a decorative bottom line.
**Out:** dynamic content binding (spec 16 adds it later without changing this block's shape).

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `content` | string (rich-text source) | `''` |
| `level` | number | `2` |
| `textAlign` (+`Tablet`/`Mobile`) | string | `''` |
| `textColor` | string | `''` |
| `textGradient` | string | `''` |
| `highlightColor` | string | `''` |
| `showBottomLine` | boolean | `false` |
| `bottomLineColor` / `bottomLineWidth` / `bottomLineHeight` / `bottomLineAlign` | string | `''` |

Plus the `<prefix>`-based typography keys from spec 03 (prefix `heading`).

## Rich text

Use `RichText` with `allowedFormats` limited to bold, italic, link, and the highlight format.
An unconstrained heading that accepts arbitrary inline formats produces unmaintainable markup.

## Gradient text

`background-clip: text` + `color: transparent`. Two required guards:

- Provide a `color` fallback first so a browser without support renders visible text, not
  invisible text.
- Gradient text and `highlightColor` are mutually exclusive — disable one when the other is
  set, rather than shipping a combination that renders as a solid block.

## Accessibility

- `level` sets the real tag — this is the one block where the heading level is content, not a
  wrapper choice, so it does **not** use spec 10's `HtmlTagControl`.
- Warn when an `h1` is added to a page that already has one, and when levels are skipped
  (h2 → h4). Warn, don't block.
- The `p` option exists for "looks like a heading, isn't one" — keep it, it prevents users
  from reaching for `h3` purely for its size.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Type a heading, set level 3 → renders `<h3>` in editor and front end.
2. All typography controls apply; responsive font size works at three breakpoints.
3. Gradient text renders; with gradient support disabled the text is still visible.
4. Setting a highlight colour disables the gradient control (and vice versa).
5. Bottom line renders at the chosen width/alignment, and is `aria-hidden` (decorative).
6. Bold/italic/link work inside the heading; disallowed formats are unavailable.
7. Add a second `h1` → editor warns.
8. Empty heading → renders nothing, not an empty `<h2>`.
9. Paste formatted text from a document → sanitised to the allowed formats.

## Done when

- [ ] Level renders as the real tag; a11y warnings present
- [ ] Typography comes entirely from the shared control (no block-local copy)
- [ ] Gradient text degrades to visible text
- [ ] Empty heading emits no markup
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
