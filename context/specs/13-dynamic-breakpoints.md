# Spec 13 — Dynamic Breakpoints

**Status:** Not started
**Depends on:** none (but cheaper before Phase 3 than after)
**Touches:** `src/assets/scss/shared/_responsive-spacing-frontend.scss`, `src/BlockSupport/SpacingCss.php`, `src/Rest/SettingsController.php`, `src/assets/admin/`

## Goal

Tablet and mobile breakpoints are hardcoded in two places that must agree: SCSS
(`$rb-spacing-bp-tablet: 782px`, `$rb-spacing-bp-desktop: 960px`) and the PHP that emits the
per-breakpoint custom properties. Make them site-configurable from the admin screen.

## Why it matters beyond configurability

The duplication itself is the bug. Today, changing a breakpoint means editing SCSS *and*
rebuilding *and* remembering the PHP side. This spec collapses that to one source of truth,
which is worth doing even if nobody ever changes the default values.

## Scope

**In:** two configurable values (tablet, mobile), stored as a site option, surfaced in the
existing Rivo Blocks admin screen, applied to every responsive control.
**Out:** per-block breakpoint overrides. Site-wide only.
**Out:** adding a fourth breakpoint. Three devices is the model every control is built
around; changing that count is a much larger spec.

## Storage

- Option `rivoblocks_breakpoints` → `[ 'tablet' => 782, 'mobile' => 480 ]`.
- Extend the existing `rivoblocks/v1` REST namespace and the admin React app rather than
  adding a second settings surface — `SettingsController` already owns the pattern.
- Missing option means defaults; never let a missing option produce a `0px` breakpoint.

## Applying the values

Media queries can no longer be compiled into the stylesheet at build time. Options, in order
of preference:

1. **Emit the media-query wrappers from PHP** into the same `InstanceCss` `<style>` block that
   already carries per-instance declarations. The per-breakpoint custom properties move
   inside PHP-generated `@media` rules; SCSS stops owning the breakpoints entirely.
2. Emit a small `<style>` in `wp_head` overriding a CSS custom property used by the SCSS —
   **does not work**, `@media` conditions cannot read custom properties. Do not attempt it.

Take option 1. Note explicitly in the code that option 2 is impossible, because it looks
attractive and someone will try it.

## Validation

- Clamp to a sane range (mobile 320–768, tablet 600–1200) and enforce `mobile < tablet`.
  Reject and show an inline error rather than saving an inverted pair.
- Sanitise as integers on the REST side; never trust the client.

## Test plan

1. Change tablet to 900px in the admin screen → a block with tablet padding switches at
   900px on the front end.
2. The editor's device preview also respects the new value.
3. Set mobile > tablet → rejected with an inline error, option unchanged.
4. Delete the option from the database → defaults apply, nothing breaks.
5. Existing content renders identically at the default values after the migration off SCSS
   breakpoints. **This is the main regression check** — run it against a page using
   padding, margin, border, and font-size responsive values.
6. Confirm no `@media` rule anywhere still uses a hardcoded 782/960 (grep the built CSS).
7. Save settings as a non-admin → rejected by the REST permission callback.
8. `php -l` clean; `npm run build` clean.

## Done when

- [ ] One source of truth for breakpoints; no hardcoded values left in SCSS or PHP
- [ ] Admin UI + REST validation, integer-sanitised, inverted pairs rejected
- [ ] Editor device preview matches the front end
- [ ] Default values reproduce today's output exactly
- [ ] `context/architecture.md` + `context/issues.md` updated
