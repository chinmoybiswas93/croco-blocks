# Specs

One file = one independently developable, independently testable unit of work.

Derived from a feature-gap comparison against Stackable (48 blocks + a full page-builder
control layer). This folder is the **backlog**, not a promise — nothing here is implemented
unless its own file says `Status: Done`.

## How to work a spec

1. Read the spec file **and** `context/architecture.md` + `context/coding-standard.md`.
2. Check the spec's `Depends on` line — don't start one whose dependency is still open.
3. Implement. Reuse `InstanceCss` / `useRivoInstanceKey` / `useRivoInstanceStylesheet`
   rather than inventing a second scoped-CSS mechanism.
4. Run the spec's own **Test plan** — every step, by hand, in the editor and on the front end.
   There is no automated test suite (`context/issues.md`), so the checklist *is* the test.
5. Flip the spec's `Status` to `Done`, and update `context/issues.md`.

## Order

Framework before controls, controls before blocks. Every control spec lifts *both* existing
blocks and every future one; a block spec only adds one block. Do not start the block tranche
until at least 00–04 are done, or you will be retrofitting them into 10 blocks later.

### Phase 0 — the plumbing every control spec needs

| # | Spec | Why it's first |
|---|---|---|
| 00 | [block-feature-framework](00-block-component-framework.md) | Every Phase 1 spec otherwise hand-declares its attributes twice and its static CSS once per block |

**Phase 1 depends on 00.** Not as a formality: without it, spec 01 adds seven attribute keys to
two hand-synced files, spec 02 adds a dozen more, and by spec 11 the duplication `context/issues.md`
already complains about has been reproduced eleven times over — then multiplied by ten when the
block tranche lands. 00 is a pure refactor with no user-visible output, which is exactly why it is
the one that gets skipped; don't.

### Phase 1 — shared control layer

| # | Spec | Why it's first |
|---|---|---|
| 01 | [shadow-control](01-shadow-control.md) | Highest visual return, smallest surface — the first feature declared through 00 |
| 02 | [background-media-gradient](02-background-media-gradient.md) | Current background is a flat colour only |
| 03 | [typography-control](03-typography-control.md) | Font size/weight are hand-rolled per block today |
| 04 | [hover-state-system](04-hover-state-system.md) | Retrofit cost grows with every block added |
| 05 | [size-position-controls](05-size-position-controls.md) | Width / min-height / z-index / overflow / opacity |
| 06 | [transform-transition](06-transform-transition.md) | Depends on 04 |
| 07 | [entrance-scroll-animation](07-entrance-scroll-animation.md) | First spec needing a frontend script |
| 08 | [responsive-visibility](08-responsive-visibility.md) | Small, self-contained |
| 09 | [custom-css-and-attributes](09-custom-css-and-attributes.md) | Escape hatch; unblocks users while the rest lands |
| 10 | [html-tag-control](10-html-tag-control.md) | Small, semantics/a11y win |
| 11 | [link-control](11-link-control.md) | rel / title / container-link |

### Phase 2 — plugin-level systems

| # | Spec | Notes |
|---|---|---|
| 12 | [icon-library](12-icon-library.md) | Blocks 06/07/09 of the block tranche depend on this |
| 13 | [dynamic-breakpoints](13-dynamic-breakpoints.md) | Breakpoints are hardcoded 782/960 today |
| 14 | [global-settings](14-global-settings.md) | Extends the existing admin screen + REST namespace |
| 15 | [conditional-display](15-conditional-display.md) | Server-side render gate |
| 16 | [dynamic-content](16-dynamic-content.md) | Large; do last of this phase |
| 17 | [design-library](17-design-library.md) | Largest single item in the folder |
| 18 | [css-optimization](18-css-optimization.md) | Perf, not features — defer until Phase 1 is done |

### Phase 3 — blocks

See [blocks/README.md](blocks/README.md). Ten specced blocks, plus a backlog of the
remaining Stackable equivalents that have not been written up yet.

## Spec file format

Every file uses the same headings so they stay skimmable:
`Status` / `Depends on` / `Touches` / `Goal` / `Scope` / `Attributes` / `Editor UI` /
`Rendering` / `Test plan` / `Done when`.

Keep them short. If a spec grows past ~100 lines it is two specs.
