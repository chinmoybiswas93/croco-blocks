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
  - **Consequence worth internalising before writing any control:** an inline `style` attribute cannot hold a `:hover` rule or a media query. Anything stateful or breakpoint-dependent is emitted as inline *custom properties* consumed by static rules in SCSS — which is how `rbBorderHover*` and the per-breakpoint spacing already work. Those static rules live once, in the shared `src/assets/block-support/` stylesheets keyed on `.rb-block` (see the feature framework below).
- **Block feature framework (spec 00)** — the shared Advanced-tab controls (padding, margin, border incl. radius and hover, background) are *features*, declared once and applied to every `rivoblocks/*` block:
  - **Schema:** `config/features.json` is the only attribute list. `Features::block_attributes()` (PHP, `src/BlockSupport/Features.php`) and `expandFeature()` (JS, `src/assets/features/schema.js`) expand it with one key rule: `rb + key + [Hover] + [Side] + [Tablet|Mobile]`, `rb + key + [Hover] + Unit|Linked`, `rb + key + [Hover] + before/after suffix`. `BlockController::merge_feature_args()` merges the result into every block via `register_block_type_args`; the editor gets the attributes from the server definitions. `spacingKeys.js` key helpers are thin wrappers over `featureKey()`.
  - **Declarations:** each feature has a JS `declarations( attributes )` (style object, editor preview) and a PHP twin registered with `Features::register_declarations()` (defaults delegate to `SpacingCss`). Blocks call `Features::declarations( $block_name, $attributes )` / `getFeatureStyle()` / `buildAdvancedTabDeclarationsString( a, blockName )` once, in schema order.
  - **Panels:** `src/assets/features/<name>/index.js` calls `registerBlockFeature( { name, tab, group, Panel, declarations } )`. `InspectorTabs` renders the registry for the Advanced tab (consecutive panels with the same `group` share a wrapper: padding + margin → `__spacing`). Other plugins can filter the list with the `rivoblocks.blockFeatures` JS hook and the schema with `rivoblocks_feature_schema` (PHP).
  - **Opt-out:** block.json `"rivoblocks": { "disableFeatures": [ "border" ] }`. PHP captures it from `block_type_metadata` and drops that feature's attributes and declarations; JS treats a feature as enabled for a block when its first attribute is registered, so the panel disappears with no extra plumbing.
  - **Shared stylesheet:** `src/assets/block-support/style.scss` → handle `rivoblocks-features` (front end + editor canvas) and `editor.scss` → `rivoblocks-features-editor` (editor root). Both are prepended to every rivoblocks block's `style_handles` / `editor_style_handles`, so a new block gets the breakpoint and hover rules with no SCSS of its own. Selectors keep the old specificity (`.rb-block:not(.rivoblocks-ssr-editor-root)`, `.rb-block.rivoblocks-ssr-editor-root`), so a block root must carry `rb-block` (`InstanceCss::wrapper_class_string()` / `getInstanceWrapperClassString()`).
  - **Adding a feature:** add it to `config/features.json`, create `src/assets/features/<name>/index.js` and import it in `features/index.js`, register its PHP declarations (in `Features::register_defaults()`, or from another plugin on `rivoblocks_register_feature_declarations`), and add any static rules to `block-support/*.scss`. No block file changes.
- CSS custom properties emitted by PHP (`--rb-border-color` etc.) are consumed by the matching SCSS `var(--rb-*)` — keep both sides in sync if you touch either.

## Entrance animation (spec 07) — the first shared front-end script

- **Scope:** every block type, core blocks included, not only `rivoblocks/*`. `Animation::boot()` (called from `Plugin::run()`, before `init`) adds `rbAnimation`, `rbAnimationDuration`, `rbAnimationDelay`, `rbAnimationOnce`, `rbAnimationStagger` through `register_block_type_args`; `src/assets/animation/editor.js` declares the same attributes with `blocks.registerBlockType` and adds the Animation panel (`editor.BlockEdit`) and the Play preview (`editor.BlockListBlock`).
- **Render:** `Animation::render()` (`render_block`) puts `rb-animate`, `data-rb-animation[-once|-stagger]` and `--rb-animation-*` on the block's root tag with `WP_HTML_Tag_Processor`, and enqueues `rivoblocks-animation` (script `build/animation/view.js`, deferred, footer; style `build/animation/style-view.css`) only then. Block themes render the template before `wp_head`, so the style still lands in the head.
- **Runtime:** `view.js` adds the hidden state (`.rb-anim-pending`) itself and reveals with `IntersectionObserver` (`.rb-is-visible`). No JS, reduced motion, or already-visible elements: nothing is hidden. CSS animates `opacity`, `translate` and `scale` only.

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
  - Wired up in the `padding`/`margin` features (`src/assets/features/`, shared by every block) and directly in `hero-slider/index.js` (Title/Text font size) and `navigation-menu/index.js` (menu item font size).
- Do **not** flip `block.json`'s `supports.color`/`typography`/`spacing` to `true` to chase "inheritance" — both blocks deliberately set these `false` because they already ship a much richer custom Advanced tab; enabling core supports would add a second, redundant Color/Typography/Dimensions panel in the sidebar.

## Hero Slider layouts

`hero-slider` has three layouts, chosen by the `layout` attribute (`overlay` default, `split`, `banner`). `render.php` branches on it per slide: **overlay** is the original background-image-with-overlay markup; **split** renders `.rb-hero-slider__split` (a `__copy` column with eyebrow, heading plus accent line, text, primary and secondary buttons, and a `__media` panel with the image and a chip). In split, arrows, dots and an optional counter are wrapped in one `.rb-hero-slider__controls` row, positioned bottom-left over the copy column, and `view.js` updates the counter. Split colours and sizes are the `--rb-hero-slider-container-*`, `-accent`, `-media-*` custom properties, emitted by `HeroSliderStyleDeclarations` (PHP) and its JS twin. The split radius rule uses three classes on purpose: the shared Advanced-tab border partial sets `border-radius: 0` on the same wrapper, and in the editor its selector is one class stronger than on the front end.

**Banner** (spec 11) is a full-width photo with the copy on one side:
- **Markup:** each slide is `section.rb-hero-slider__slide--banner[data-side=start|end]` holding a real `<img>` (`wp_get_attachment_image()` from `imageId`, so it has `srcset`; the first slide gets `fetchpriority="high"` and no `loading`, the rest are lazy; `imageUrl` is the fallback), then `__banner-inner` (wide size + root padding) › `__banner-copy`. The scrim is the slide's `::after`, a gradient from the text side. The controls are one `__controls--banner` › `__controls-inner` › `__controls-strip` (dots, then the SVG arrows), so `view.js` is unchanged.
- **Own element classes** (`__banner-eyebrow`, `__banner-heading`, `__banner-text`, `__banner-actions`, `__banner-button`): the generic `__heading`/`__text`/`__button` rules force `font-size: inherit`, `line-height: normal` and 17 `!important` button rules, which a theme couldn't override. Banner copy defaults are `:where()` (zero specificity). Block typography applies only through `rb-hero-slider--set-{heading-size,text-size,heading-lh,text-lh,heading-color,text-color,heading-mb,text-mb}` wrapper classes, added by `render.php` when the attribute is set. Otherwise the theme decides (theme.json elements or the class hooks).
- **Class hooks:** `eyebrowClassName`, `headingClassName`, `buttonClassName`, `secondaryButtonClassName` add a theme's own component classes. `eyebrowMarker` adds an empty `<i class="__banner-mark">` for a theme mark, and `secondaryIcon` picks a built-in SVG (WhatsApp, phone, mail, arrow).
- **Variables:** `HeroSliderStyleDeclarations::banner_variables()` and its JS twin `buildHeroBannerVariables()` emit `--rb-hero-banner-*` **only for layout `banner`**, so overlay and split output is byte-identical to before.
- **Mobile (≤768px):** the slides stack in a grid (the copy, then the image at `mobileImageHeight`, using the per-slide `mobileFocalPoint`), the scrim is off, and the controls become dots only, over the image's top-start corner.
- **Hidden slides** are `visibility: hidden` after the fade, so their links aren't in the tab order.

The editor preview is `ServerSideRender` with `httpMethod="POST"` (both blocks). With GET, ~90 attributes plus slide text overflow the server URL limit and the block shows "Error loading block" (HTTP 414).


## products-grid and category-tiles

Server-rendered WooCommerce blocks. `products-grid` queries with `wc_get_products` (collection, categories/tags by slug, count, per-breakpoint columns and shown-count), renders cards with badge (sale %, `hotTag` tag, sold out), price and an ajax add-to-cart link (Read more when not purchasable). `category-tiles` lists `product_cat` terms (explicit slug order, or top-level), using the term `thumbnail_id` image or a placeholder, plus an optional "View all" tile. Both style through plain SCSS driven by inline `--rb-pg-*` / `--rb-ct-*` custom properties on the wrapper (no `InstanceCss`) and override colours via those variables. Editors use `ServerSideRender` with POST.

`products-grid` extras: `inherit` (uses the main WP_Query on shop/taxonomy/search archives, plus optional `showToolbar` Show/Sort/Filter row and `showPagination`), `collection: related` (single product related list), and `variant: compact` (sidebar rows with thumbnail, name and price).

## Filter Tabs (spec 12)

`rivoblocks/filter-tabs` prints toggle buttons (`render.php`, tabs from taxonomy terms or a manual list) and a `data-rb-filter` JSON config. `view.js` does the rest on the client:
- **Target:** the `target` selector, else the next sibling element.
- **Items:** `itemSelector`, else a Query Loop's post template or a gallery (the target itself or its direct child only), else the target's children.
- **Match:** the item has the class `{prefix}{key}`. The default prefix follows `post_class()`: `category-`, `tag-` or `{taxonomy}-`; manual tabs default to `is-`.
- It toggles the `hidden` attribute (`.rb-filter-target [hidden]` forces `display: none`), so nothing is hidden on the server and no-JS shows everything.
- It only filters what is rendered on the page: no pagination across pages.

## Scale Diagram (spec 13)

`rivoblocks/description-list` is the one static block: `save()` writes `<dl><div><dt>…</dt><dd>…</dd></div>…</dl>` and the `items` attribute is sourced back from that markup (`source: "query"`), so the content lives in the post and a theme styles it with plain `dl`/`dt`/`dd` CSS. It has no `render.php`, no front-end stylesheet and opts out of the shared features (`rivoblocks.disableFeatures`).

`rivoblocks/scale-diagram` renders one inline SVG whose user units are the items' unit (mm, cm, m or in), so every box shares one scale by construction, and `width: 100%` keeps it at every breakpoint. All geometry is computed in `render.php` (nested groups or a row, ruler, labels, readout position), proportional to the largest width. `view.js` only switches the selected box and the readouts.
