# Architecture

## Bootstrap flow

```
rivoblocks.php                 plugin header, defines RIVOBLOCKS_* constants,
                                 requires vendor/autoload.php (if present) then src/Core/Bootstrap.php
src/Core/Bootstrap.php          on 'plugins_loaded' → RivoBlocks\Core\Plugin::instance()->run()
src/Core/Plugin.php             singleton; run() wires every hook once:
                                   init            → BlockController::register()
                                   init            → register_nav_menus (theme location 'primary')
                                   admin_menu      → AdminController::register()
                                   rest_api_init   → SettingsController::register_routes()
                                   after_setup_theme → add_image_size('rb-hero-image', ...)
                                   block_categories_all → registers the 'rivoblocks' block category
```

## Block registration (`src/Controllers/BlockController.php`)

- `config/blocks.php` is the single source of truth for which block *slugs* exist (`['navigation-menu', 'hero-slider']`).
- `Plugin::get_active_blocks()` reads option `rivoblocks_active_blocks` (an admin-toggleable subset) — `null`/missing means "all active" (fail-open).
- For each active slug, `register_block_type()` points at `build/blocks/<slug>/` (the **compiled** output, not `src/`) — nothing renders without `npm run build` having run first.
- If a slug is active but its `build/` output is missing, an admin notice tells the user to run `npm run build`.
- `render_block` filter enqueues each block's frontend CSS on demand (`style_handles` from the registered block type, or a fallback `rivoblocks-<slug>-style-fallback` handle pointing at `build/blocks/<slug>/style-index.css`).

## Block source layout (`src/assets/blocks/<slug>/`)

Each block folder: `block.json` (name `rivoblocks/<slug>`, category `rivoblocks`, textdomain `rivoblocks`), `index.js` (editor), `view.js` (frontend interactivity), `render.php` (server-side render — both blocks are dynamic, not static), `editor.scss` + `style.scss`.

## Shared systems (`src/BlockSupport/`, `src/assets/{hooks,utils}/`)

- **`InstanceCss`** — per-block-instance CSS, **always applied inline on the block root**. Each `render.php` builds a declaration string and puts it on the wrapper's `style=""` attribute; `InstanceCss` itself only supplies the instance key sanitiser, the wrapper classes (`rb-block`, a per-block alias, `rb-i-{key}`), and the matching CSS selector.
  - `InstanceCss::try_queue()` is a **legacy no-op that always returns `false`**, and `InstanceCss::bootstrap()` is empty. Both are kept only so the `render.php` call sites don't have to change. There is no shared `<style>` block and no content-hash dedup — that machinery was removed deliberately, to keep the plugin from injecting extra DOM nodes into post content. Reviving it is spec 18's business, not something to assume.
  - The JS side matches exactly: `shouldUseExternalInstanceCss()` (`src/assets/utils/rivoInstanceCssSelectors.js`) is hardcoded `false`, which makes `useRivoInstanceStylesheet` (`src/assets/hooks/`) a no-op that only cleans up a stylesheet it never creates. Editor live preview comes from the same inline declaration string, built by `rivoInstanceCssText` / `rivoInstanceCssAdvanced` (`src/assets/utils/`) as the mirror of the PHP builders. `useRivoInstanceKey` is live and does real work — it mints `rbInstanceKey` and regenerates it when block duplication produces a collision.
  - **Consequence worth internalising before writing any control:** an inline `style` attribute cannot hold a `:hover` rule or a media query. Anything stateful or breakpoint-dependent is emitted as inline *custom properties* consumed by static rules in SCSS — which is how `rbBorderHover*` and the per-breakpoint spacing already work. Those static rules are currently duplicated in each block's `style.scss`; `context/specs/00-block-component-framework.md` moves them to one shared stylesheet keyed on `.rb-block`.
- **`AdvancedSpacingAttributes`** + **`SpacingCss`** — a shared "Advanced" tab (padding/margin/border, per-breakpoint) merged into every `rivoblocks/*` block's attributes via the `register_block_type_args` filter, so it doesn't have to be hand-declared per block. Note the shape of this: it is a shared *tab*, not a shared *feature* system. There is no way for a block to opt out, and no way to add a new control without editing `AdvancedControls.js`, `AdvancedSpacingAttributes.php`, and its hand-synced JS twin `advancedAttributes.js` (~90 keys, kept in sync manually). `context/specs/00-block-component-framework.md` replaces it with a per-feature registry.
- CSS custom properties emitted by PHP (`--rb-border-color` etc.) are consumed by the matching SCSS `var(--rb-*)` — keep both sides in sync if you touch either.

## Admin settings screen (`src/Controllers/AdminController.php`, `src/Rest/SettingsController.php`)

- Adds a top-level "Rivo Blocks" admin menu page (slug `rivoblocks`), React app mounted at `#rivoblocks-admin` (`src/assets/admin/`).
- Data passed to JS via `wp_localize_script` as `window.rivoBlocksData` (`{ restUrl, nonce, blocks, pluginUrl, version }`).
- REST namespace `rivoblocks/v1` (`SettingsController::NAMESPACE`) — the admin app POSTs the active-block list here, persisted to the `rivoblocks_active_blocks` option.

## CSS/JS naming convention

Every rendered class and CSS custom property uses the `rb-` prefix (`rb-navigation`, `rb-hero-slider__slide`, `--rb-border-color`, ...). This is a plugin-wide convention, not per-block — keep it consistent when adding a block.

## theme.json inheritance

- **Colors** already inherit correctly: `ColorOpacityControl` (`src/assets/components/controls/ColorOpacityControl/`) pulls the active theme's registered palette via `useMultipleOriginColorsAndGradients()` into a real `ColorPalette`, so every color picker in this plugin shows the theme's colors, not a disconnected picker.
- **Font sizes and spacing** are one-shot *preset starting values*, not live theme.json bindings — these blocks store discrete per-breakpoint numbers (`headingFontSizeDesktop`, `rbPaddingTop`, etc.), not `var(--wp--preset--*)` references, so there's no way to stay dynamically synced with theme.json the way core block supports do.
  - `ResponsiveUnitControl` accepts an optional `presets` prop (`useSetting('typography.fontSizes')`) — picking one sets the *currently active breakpoint only*; other breakpoints stay independently editable, matching the control's existing per-breakpoint model. See `src/assets/utils/parsePresetSize.js` for how a preset's `size` string is parsed — it also handles fluid-typography `clamp()` values (when `theme.json`'s `typography.fluid` is `true`) by taking the last number+unit in the expression as the closest analogue to a desktop value.
  - `ResponsiveSpacingControl` accepts an optional `spacingSizes` prop (`useSetting('spacing.spacingSizes')`) — picking one applies to **all four sides** for the active breakpoint (there's no single "selected side" in this control's layout; all four are always visible).
  - Wired up in `AdvancedControls.js` (padding/margin, shared by every block) and directly in `hero-slider/index.js` (Title/Text font size) and `navigation-menu/index.js` (menu item font size).
- Do **not** flip `block.json`'s `supports.color`/`typography`/`spacing` to `true` to chase "inheritance" — both blocks deliberately set these `false` because they already ship a much richer custom Advanced tab; enabling core supports would add a second, redundant Color/Typography/Dimensions panel in the sidebar.

## Hero Slider layouts

`hero-slider` has two layouts, chosen by the `layout` attribute (`overlay` default, `split`). `render.php` branches on it per slide: **overlay** is the original background-image-with-overlay markup; **split** renders `.rb-hero-slider__split` (a `__copy` column with eyebrow, heading plus accent line, text, primary and secondary buttons, and a `__media` panel with the image and a chip). In split, arrows, dots and an optional counter are wrapped in one `.rb-hero-slider__controls` row, positioned bottom-left over the copy column, and `view.js` updates the counter. Split colours and sizes are the `--rb-hero-slider-container-*`, `-accent`, `-media-*` custom properties, emitted by `HeroSliderStyleDeclarations` (PHP) and its JS twin. The split radius rule uses three classes on purpose: the shared Advanced-tab border partial sets `border-radius: 0` on the same wrapper, and in the editor its selector is one class stronger than on the front end.

The editor preview is `ServerSideRender` with `httpMethod="POST"` (both blocks). With GET, ~90 attributes plus slide text overflow the server URL limit and the block shows "Error loading block" (HTTP 414).


## products-grid and category-tiles

Server-rendered WooCommerce blocks. `products-grid` queries with `wc_get_products` (collection, categories/tags by slug, count, per-breakpoint columns and shown-count), renders cards with badge (sale %, `hotTag` tag, sold out), price and an ajax add-to-cart link (Read more when not purchasable). `category-tiles` lists `product_cat` terms (explicit slug order, or top-level), using the term `thumbnail_id` image or a placeholder, plus an optional "View all" tile. Both style through plain SCSS driven by inline `--rb-pg-*` / `--rb-ct-*` custom properties on the wrapper (no `InstanceCss`) and override colours via those variables. Editors use `ServerSideRender` with POST.

`products-grid` extras: `inherit` (uses the main WP_Query on shop/taxonomy/search archives, plus optional `showToolbar` Show/Sort/Filter row and `showPagination`), `collection: related` (single product related list), and `variant: compact` (sidebar rows with thumbnail, name and price).
