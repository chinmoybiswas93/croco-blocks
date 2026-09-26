# Block Spec 04 — Text

**Status:** Not started
**Slug:** `text`
**Depends on:** block spec 03 (heading)
**Touches:** `src/assets/blocks/text/`, `config/blocks.php`

## Goal

A paragraph/body-text block with the shared typography control, multi-column text, and
drop-cap. Build it immediately after `heading` — the two share most of their implementation,
and doing them together is the cheapest way to factor the shared parts out honestly.

## Scope

**In:** rich text, full typography, text colour, link colour + hover, multi-column text
(CSS columns), drop cap.
**Out:** dynamic content (spec 16).
**Out:** a separate `subtitle` block — see [00-backlog.md](00-backlog.md); it should be a
style variation of this block, and this spec should make that possible.

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `content` | string (rich-text) | `''` |
| `textAlign` (+`Tablet`/`Mobile`) | string | `''` |
| `textColor` | string | `''` |
| `linkColor` / `linkHoverColor` / `linkUnderline` | string / boolean | `''` / `true` |
| `textColumns` (+`Tablet`/`Mobile`) | number | `1` |
| `textColumnGap` (+`Unit`) | string | `''` |
| `dropCap` | boolean | `false` |
| `dropCapColor` / `dropCapSize` / `dropCapLines` | string / number | `''` / `3` |

Plus spec 03's typography keys with prefix `text`.

## Shared with heading

Factor `RichText` + alignment + colour into a small internal helper used by both blocks
rather than copy-pasting. If a third text-bearing block later needs the same thing, it should
consume the helper, not a fourth copy. (This plugin already has three copies of typography
handling — don't start the same pattern in a new place.)

## Link styling

Link colour must reach `a` elements *inside* the rich text, scoped to the instance selector.
`linkUnderline: false` should still leave links distinguishable by colour contrast — warn if
the link colour is too close to the body colour, since removing the underline without a
contrast difference makes links unidentifiable.

## Drop cap

Implement with `::first-letter`, not a wrapping span — a span would end up in post content
and break when the text is edited. Note that `::first-letter` behaviour varies by font;
`dropCapLines` is approximate, and the help text should say so.

## Test plan

Plus the shared plan in [README.md](README.md):

1. Type multi-paragraph text; formatting persists.
2. Typography controls apply, responsive across three breakpoints.
3. Two-column text on desktop, one on mobile → correct, with the specified gap.
4. Drop cap on → first letter enlarges; editing the text does not leave stray markup.
5. Insert a link → link colour and hover apply; hover works on the front end.
6. Disable underline with a low-contrast link colour → warning shown.
7. Text columns + drop cap together → renders sanely (or the combination is explicitly
   prevented; decide and document which).
8. Empty text → no empty `<p>` in the output.
9. Paste from Word/Google Docs → sanitised, no inline styles carried in.

## Done when

- [ ] Shared rich-text/alignment helper used by both this and `heading` — no copy-paste
- [ ] Link styling scoped to the instance
- [ ] Drop cap adds no markup to post content
- [ ] Empty block emits nothing
- [ ] Slug added to `config/blocks.php`; `context/issues.md` updated
