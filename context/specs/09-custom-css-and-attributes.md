# Spec 09 — Custom CSS & Custom Attributes

**Status:** Not started
**Depends on:** none
**Touches:** `src/assets/components/inspector/AdvancedControls/AdvancedControls.js`, `src/BlockSupport/InstanceCss.php`, `src/BlockSupport/AdvancedSpacingAttributes.php`

## Goal

Two escape hatches: per-block custom CSS scoped to that block instance, and arbitrary
HTML attributes on the wrapper. These are what let a user unblock themselves while the rest
of this folder is still being built, so they earn their place early despite being unglamorous.

## Security note

This is the highest-risk spec in the folder. Both features let a user put raw strings into
page output. Read this section before writing code.

- Gate the whole panel behind `current_user_can( 'edit_theme_options' )` **on the server**,
  not just by hiding the UI. An editor-role user must not be able to POST these attributes
  and have them render. Check the capability in `render.php` / the render filter, and drop
  the values if it fails.
- Custom CSS: strip `</style`, `<script`, and `@import` before output. Reject anything
  containing `javascript:` or `expression(`. Run the result through `wp_strip_all_tags()`.
- Custom attributes: hard **deny-list** every `on*` handler and `style`, and deny `href`/`src`
  with a non-http(s) scheme. Escape names with `sanitize_key()` and values with `esc_attr()`.
  Do not allow arbitrary `data-` values to bypass this.
- Never allow a custom attribute to overwrite `class` or the instance key — merge, don't replace.

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `rbCustomCss` | string | `''` |
| `rbCustomAttributes` | array | `[]` (items: `{ name, value }`) |

## Custom CSS scoping

The user writes rules against the token `selector`, which is replaced at render time with
the block's instance selector from `InstanceCss::selector()`:

```css
selector { border: 1px solid red; }
selector:hover .rb-hero-slider__title { color: blue; }
```

Rules without `selector` are rejected with an editor warning rather than being silently
emitted unscoped — unscoped user CSS in a shared `<style>` block would leak to the whole page.

## Editor UI

- `Custom CSS` and `Custom Attributes` panels at the **bottom** of the Advanced tab.
- CSS field: a `TextareaControl` with monospace styling. A real code editor
  (`wp.codeEditor`/CodeMirror) is a nice-to-have, not a requirement — do not block on it.
- Show the resolved selector above the textarea so the user knows what `selector` becomes.
- Custom attributes: a repeater of name/value rows with an Add button; invalid names flagged
  inline as you type.
- Live-preview the custom CSS in the editor canvas through the existing instance stylesheet
  hooks, so it behaves like every other control.

## Test plan

1. `selector { outline: 2px solid red }` → applies to that block only; a second instance of
   the same block is unaffected.
2. CSS without the `selector` token → editor warning, nothing emitted.
3. Paste `</style><script>alert(1)</script>` into the CSS field → sanitised, no script runs,
   page markup not broken. **Run this test.**
4. Add attribute `data-foo` = `bar` → present on the wrapper.
5. Add `onclick` = `alert(1)` → rejected, not rendered.
6. Add `class` = `evil` → does not replace the block's existing classes.
7. As an Editor-role (not Administrator) user: the panels are hidden **and** a hand-crafted
   POST with `rbCustomCss` set does not render. Test the second half properly, via the REST
   block-update endpoint.
8. Empty fields → no `<style>` rule, no extra attributes.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Custom CSS is instance-scoped; unscoped rules are refused
- [ ] Sanitisation verified against the injection cases above
- [ ] Capability gate enforced server-side, not just in the UI
- [ ] Custom attributes cannot overwrite `class` or inject handlers
- [ ] `context/architecture.md` + `context/issues.md` updated
