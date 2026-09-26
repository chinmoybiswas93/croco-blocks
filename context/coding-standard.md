# Coding Standard

Match what's already here — don't introduce a second style. Note: this plugin uses **tabs**, unlike the RivoFrame theme (which uses spaces) — don't cross-apply conventions between the two projects.

## PHP

- Tab indentation (standard WPCS), not spaces.
- Namespace root `RivoBlocks\`, mirroring the `src/` folder structure (`RivoBlocks\Core`, `RivoBlocks\Controllers`, `RivoBlocks\BlockSupport`, `RivoBlocks\Rest`).
- Constants prefixed `RIVOBLOCKS_` (`RIVOBLOCKS_VERSION`, `RIVOBLOCKS_PLUGIN_DIR`, `RIVOBLOCKS_PLUGIN_URL`, `RIVOBLOCKS_PLUGIN_FILE`).
- `@package RivoBlocks` docblock tag at the top of every PHP file.
- Guard direct access: `if ( ! defined( 'ABSPATH' ) ) { exit; }`.
- All user-facing strings through i18n functions with text domain `'rivoblocks'`.
- Block-name checks always use the literal prefix `'rivoblocks/'` (see `BlockController::merge_advanced_spacing_attributes`, `enqueue_frontend_block_style_on_render`) — new blocks must follow the same `rivoblocks/<slug>` naming.

## block.json

- `name`: `rivoblocks/<slug>`; `category`: `rivoblocks`; `textdomain`: `rivoblocks`.
- Block folder name under `src/assets/blocks/` **is** the slug used everywhere else (`config/blocks.php`, `build/blocks/<slug>/`) — keep them identical.

## CSS / JS class & custom-property prefix

Everything rendered or styled uses the **`rb-`** prefix — block wrapper classes (`rb-navigation`, `rb-hero-slider__slide`), CSS custom properties (`--rb-border-color`), editor UI component classes (`rb-responsive-unit-control`). When adding markup or styles, use `rb-` — never a bare/unprefixed class name, and never reintroduce `cb-`.

## JS

- Shared per-instance CSS hooks/utils live in `src/assets/hooks/` (`useRivoInstanceKey`, `useRivoInstanceStylesheet`) and `src/assets/utils/` (`rivoInstanceCssText`, `rivoInstanceCssSelectors`, `rivoInstanceCssAdvanced`) — reuse these for any new block that needs scoped instance CSS, don't reimplement.
- Text-domain argument for every `__()`/`_x()` call: `'rivoblocks'`.
- Shared editor controls live in `src/assets/components/` — check there before writing a new inspector control.

## Before finishing a change

1. `php -l` every PHP file touched.
2. `npm run build` if anything under `src/assets/` changed — blocks register from `build/`, not `src/`.
