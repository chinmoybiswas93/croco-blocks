# Spec 17 — Design Library

**Status:** Not started
**Depends on:** most of Phase 3 (there is nothing to make designs out of until the blocks exist)
**Touches:** new `src/Core/Patterns.php`, `src/assets/admin/`, `src/assets/blocks/`

## Goal

A browsable library of ready-made designs users can insert — Stackable's biggest single
differentiator.

## Sequencing warning

This is the largest item in the folder and the one most likely to be started too early.
A design library with two blocks in it is not a design library. **Do not start this until
Phase 3 is substantially done.** It is listed here so it isn't forgotten, not because it is
next.

## Scope decision — patterns, not a remote service

Stackable ships a remote design library with its own API, CDN, and versioning. That is a
service to operate, not a feature to build.

**Recommended:** ship designs as **core block patterns**
(`register_block_pattern` / the `patterns/` directory in the plugin), bundled with the plugin.

- Zero infrastructure, zero network calls, works offline.
- Appears in the editor's existing pattern inserter — no custom modal to build or maintain.
- Versioned with the plugin, so a design can never reference a block version that isn't installed.
- Users can already save their own patterns; the plugin doesn't need to reimplement that.

**Out (unless separately justified):** a remote library, a per-user favourites/sync service,
an account system, and design *previews* rendered from a remote screenshot pipeline.

If the product requirement is genuinely a remote, updatable library, that is a much larger
project — reopen it as its own spec covering hosting, caching, versioning, offline behaviour,
and privacy (a remote library means the plugin phones home, which needs disclosure).

## Implementation sketch

- Register a `rivoblocks` pattern category.
- Designs live in `patterns/*.php` with the standard pattern header comment; each uses only
  `rivoblocks/*` and core blocks.
- Group patterns by intent (hero, features, pricing, testimonials, CTA, footer).
- Every pattern must render acceptably with **no configuration** — placeholder images bundled
  with the plugin (not hotlinked), sensible default text.
- Patterns must not hardcode colours that fight the active theme; lean on theme.json presets
  so a pattern adapts to the site.

## Test plan

1. Insert each pattern into a default-theme page → renders correctly with no console errors.
2. Insert into a theme with a very different palette → still legible, no invisible text.
3. Every pattern's blocks are all registered (no pattern referencing a block that was
   disabled in the admin active-blocks screen — test with a block toggled **off**).
4. Placeholder images load from the plugin, with no external requests.
5. Patterns appear under the Rivo Blocks category in the inserter.
6. Insert, then modify, then save → content persists correctly.
7. Front-end render matches the editor for every pattern.
8. Check each pattern at mobile width — patterns are where responsive bugs surface.
9. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Patterns ship with the plugin; no remote service, no external requests
- [ ] Every pattern works on an unconfigured site and adapts to the theme palette
- [ ] Patterns degrade sanely when a block they use is deactivated
- [ ] All patterns verified at mobile width
- [ ] `context/architecture.md` + `context/issues.md` updated
