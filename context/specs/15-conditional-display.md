# Spec 15 — Conditional Display

**Status:** Not started
**Depends on:** 08 (responsive visibility — keep the two clearly separate)
**Touches:** new `src/BlockSupport/DisplayConditions.php`, `src/Controllers/BlockController.php`, `src/assets/components/inspector/`

## Goal

Show or hide a block based on server-side conditions: login status, user role, date/time
range, post type, and singular/archive context.

Distinct from spec 08. That one is CSS hiding a block that is still in the HTML; this one
means the block **never reaches the page**. Do not merge them — the security properties differ.

## Scope

**In:** logged in/out, user role, date range, post type, front page / singular / archive,
and an any/all combinator across multiple rules.
**Out:** conditions on ACF/meta values, WooCommerce state, geolocation, referrer, cookies.
Each is a plugin dependency or a caching hazard; add them individually later if asked.

## Attributes

| Attribute | Type | Default |
|---|---|---|
| `rbConditionsEnabled` | boolean | `false` |
| `rbConditionsRelation` | string | `'all'` (`all`\|`any`) |
| `rbConditions` | array | `[]` |

Each condition: `{ type, operator, value }`, e.g.
`{ type: 'userRole', operator: 'is', value: 'administrator' }`.

## Rendering

- Filter on `render_block` (the plugin already hooks it for CSS enqueueing in
  `BlockController::enqueue_frontend_block_style_on_render` — extend that path rather than
  adding a competing filter).
- Returning an empty string is the whole mechanism. Also skip the block's CSS enqueue when
  it is hidden, or hidden blocks will still ship their stylesheet.
- Evaluate conditions in PHP only. Never send the condition set to the browser — a
  logged-out visitor must not be able to read the rules for admin-only content.

## Caching — the thing that will break

Page caching will serve one visitor's version to everyone. This is not a hypothetical.

- When any block on the page has conditions that depend on the **user** (login status, role),
  call `nocache_headers()` and set `DONOTCACHEPAGE`. Accept the performance cost; the
  alternative is leaking admin-only content to anonymous visitors.
- Date-based conditions are safe to cache only if the cache expires; document the caveat in
  the control's help text rather than trying to solve it.
- Test with a real page cache enabled, not just with caching off.

## Editor UI

- A `Conditions` panel with a rule repeater and an any/all selector.
- The editor always **shows** the block (with a badge listing active conditions) — hiding it
  in the editor would make it uneditable.
- A plain-language summary of the rule set ("Shown when: logged in AND role is Editor") —
  rule builders are easy to misread.

## Test plan

1. "Logged out only" → visible signed out, absent from the HTML source signed in.
2. "Role is Administrator" → an Editor-role user gets no trace of the block in the source,
   not merely hidden. Check the raw HTML.
3. Date range in the past → not rendered.
4. `any` vs `all` with two rules → both combinators behave correctly.
5. Hidden block does **not** enqueue its stylesheet.
6. **With a page cache active**: log in as admin, load the page, log out, reload → the
   admin-only block is not served. This is the test that matters most.
7. Conditions enabled but the list empty → block renders (fail-open, matching how
   `get_active_blocks()` treats a missing option).
8. Condition rules do not appear anywhere in the front-end HTML or in any REST response
   available to unauthenticated users.
9. Editor shows the block with an accurate summary badge.
10. `php -l` clean; `npm run build` clean.

## Done when

- [ ] Hidden blocks are absent from the HTML, not CSS-hidden
- [ ] No stylesheet enqueued for a hidden block
- [ ] Rules never exposed to the browser
- [ ] Verified against a real page cache
- [ ] Empty rule set fails open
- [ ] `context/architecture.md` + `context/issues.md` updated
