<?php
/**
 * Filter Tabs block (spec 12): server-side render.
 *
 * Prints the buttons; view.js finds the target (the next block by default), counts the
 * items each tab matches and toggles `hidden` on them. Without JS the buttons stay
 * invisible and every item shows.
 *
 * @package RivoBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance.
 */

use RivoBlocks\BlockSupport\Features;
use RivoBlocks\BlockSupport\InstanceCss;
use RivoBlocks\BlockSupport\SpacingCss;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$rb_ft_source   = isset( $attributes['source'] ) && 'manual' === $attributes['source'] ? 'manual' : 'taxonomy';
$rb_ft_taxonomy = isset( $attributes['taxonomy'] ) ? sanitize_key( $attributes['taxonomy'] ) : 'category';
$rb_ft_tabs     = array();

if ( 'taxonomy' === $rb_ft_source ) {
	// Only publicly viewable taxonomies: the block renderer is open to any editor, so a
	// private taxonomy's term names must not be listed through it.
	if ( taxonomy_exists( $rb_ft_taxonomy ) && 'nav_menu' !== $rb_ft_taxonomy && is_taxonomy_viewable( $rb_ft_taxonomy ) ) {
		$rb_ft_include = isset( $attributes['terms'] ) ? array_values( array_filter( array_map( 'absint', (array) $attributes['terms'] ) ) ) : array();
		$rb_ft_exclude = isset( $attributes['excludeTerms'] ) ? array_values( array_filter( array_map( 'absint', (array) $attributes['excludeTerms'] ) ) ) : array();
		$rb_ft_orderby = isset( $attributes['orderBy'] ) && in_array( $attributes['orderBy'], array( 'name', 'count', 'include' ), true ) ? $attributes['orderBy'] : 'name';
		$rb_ft_args    = array(
			'taxonomy'   => $rb_ft_taxonomy,
			'hide_empty' => ! empty( $attributes['hideEmpty'] ),
			'orderby'    => 'include' === $rb_ft_orderby && ! $rb_ft_include ? 'name' : $rb_ft_orderby,
			'order'      => 'count' === $rb_ft_orderby ? 'DESC' : 'ASC',
		);
		if ( $rb_ft_include ) {
			$rb_ft_args['include'] = $rb_ft_include;
		}
		if ( $rb_ft_exclude ) {
			$rb_ft_args['exclude'] = $rb_ft_exclude;
		}
		$rb_ft_terms = get_terms( $rb_ft_args );
		if ( ! is_wp_error( $rb_ft_terms ) ) {
			foreach ( $rb_ft_terms as $rb_ft_term ) {
				$rb_ft_tabs[] = array(
					'key'   => (string) $rb_ft_term->slug,
					'label' => $rb_ft_term->name,
				);
			}
		}
	}
	// post_class() prints category-{slug}, tag-{slug} and {taxonomy}-{slug}.
	$rb_ft_default_prefix = 'category' === $rb_ft_taxonomy ? 'category-' : ( 'post_tag' === $rb_ft_taxonomy ? 'tag-' : $rb_ft_taxonomy . '-' );
} else {
	foreach ( isset( $attributes['manualTabs'] ) && is_array( $attributes['manualTabs'] ) ? $attributes['manualTabs'] : array() as $rb_ft_tab ) {
		$rb_ft_label = isset( $rb_ft_tab['label'] ) ? (string) $rb_ft_tab['label'] : '';
		$rb_ft_key   = isset( $rb_ft_tab['key'] ) && '' !== $rb_ft_tab['key'] ? sanitize_title( $rb_ft_tab['key'] ) : sanitize_title( $rb_ft_label );
		if ( '' !== $rb_ft_label && '' !== $rb_ft_key ) {
			$rb_ft_tabs[] = array(
				'key'   => $rb_ft_key,
				'label' => $rb_ft_label,
			);
		}
	}
	$rb_ft_default_prefix = 'is-';
}

if ( ! $rb_ft_tabs ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'Filter Tabs: no tabs yet. Pick a taxonomy with terms, or add manual tabs.', 'rivoblocks' ) . '</p>';
	}
	return;
}

$rb_ft_prefix = isset( $attributes['classPrefix'] ) && '' !== trim( (string) $attributes['classPrefix'] )
	? preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $attributes['classPrefix'] )
	: $rb_ft_default_prefix;

$rb_ft_show_all = ! array_key_exists( 'showAll', $attributes ) || ! empty( $attributes['showAll'] );
$rb_ft_all      = isset( $attributes['allLabel'] ) && '' !== $attributes['allLabel'] ? $attributes['allLabel'] : __( 'All', 'rivoblocks' );
$rb_ft_keys     = wp_list_pluck( $rb_ft_tabs, 'key' );
$rb_ft_default  = isset( $attributes['defaultKey'] ) ? sanitize_title( $attributes['defaultKey'] ) : '';
if ( '' !== $rb_ft_default && ! in_array( $rb_ft_default, $rb_ft_keys, true ) ) {
	$rb_ft_default = '';
}
if ( '' === $rb_ft_default && ! $rb_ft_show_all ) {
	$rb_ft_default = $rb_ft_keys[0];
}

$rb_ft_config = array(
	'prefix'        => $rb_ft_prefix,
	'defaultKey'    => $rb_ft_default,
	'target'        => isset( $attributes['target'] ) ? trim( (string) $attributes['target'] ) : '',
	'itemSelector'  => isset( $attributes['itemSelector'] ) ? trim( (string) $attributes['itemSelector'] ) : '',
	'countSelector' => isset( $attributes['countSelector'] ) ? trim( (string) $attributes['countSelector'] ) : '',
	'showCounts'    => ! array_key_exists( 'showCounts', $attributes ) || ! empty( $attributes['showCounts'] ),
	'hideEmpty'     => ! array_key_exists( 'hideEmpty', $attributes ) || ! empty( $attributes['hideEmpty'] ),
	'urlSync'       => isset( $attributes['urlSync'] ) && in_array( $attributes['urlSync'], array( 'query', 'hash' ), true ) ? $attributes['urlSync'] : 'none',
	'urlParam'      => isset( $attributes['urlParam'] ) && '' !== $attributes['urlParam'] ? sanitize_key( $attributes['urlParam'] ) : 'filter',
	'singular'      => isset( $attributes['statusSingular'] ) ? (string) $attributes['statusSingular'] : 'item',
	'plural'        => isset( $attributes['statusPlural'] ) ? (string) $attributes['statusPlural'] : 'items',
	'allText'       => isset( $attributes['statusAllText'] ) ? (string) $attributes['statusAllText'] : '',
);

$rb_ft_vars = array();
foreach ( array(
	'tabTextColor'    => 'text',
	'tabBorderColor'  => 'border',
	'activeBgColor'   => 'active-bg',
	'activeTextColor' => 'active-text',
	'countColor'      => 'count',
) as $rb_ft_attr => $rb_ft_name ) {
	$rb_ft_color = isset( $attributes[ $rb_ft_attr ] ) ? SpacingCss::sanitize_background_color( $attributes[ $rb_ft_attr ] ) : '';
	if ( '' !== $rb_ft_color ) {
		$rb_ft_vars[] = '--rb-filter-tabs-' . $rb_ft_name . ':' . $rb_ft_color;
	}
}
if ( ! empty( $attributes['tabRadius'] ) ) {
	$rb_ft_vars[] = '--rb-filter-tabs-radius:' . max( 0, min( 999, (int) $attributes['tabRadius'] ) ) . 'px';
}
if ( isset( $attributes['gap'] ) && is_numeric( $attributes['gap'] ) && 8 !== (int) $attributes['gap'] ) {
	$rb_ft_vars[] = '--rb-filter-tabs-gap:' . max( 0, min( 64, (int) $attributes['gap'] ) ) . 'px';
}
$rb_ft_style = implode( ';', $rb_ft_vars );
$rb_ft_feat  = Features::declarations( 'rivoblocks/filter-tabs', $attributes );
if ( '' !== $rb_ft_feat ) {
	$rb_ft_style .= ( '' !== $rb_ft_style ? ';' : '' ) . rtrim( $rb_ft_feat, ';' );
}
$rb_ft_style = SpacingCss::append_core_style_attribute_to_inline( $rb_ft_style, $attributes );

$rb_ft_class  = 'rb-filter-tabs rb-filter-tabs--' . ( isset( $attributes['mobileBehavior'] ) && 'wrap' === $attributes['mobileBehavior'] ? 'wrap' : 'scroll' );
$rb_ft_class .= ' ' . InstanceCss::wrapper_class_string( 'rivoblocks/filter-tabs', $attributes );
$rb_ft_class .= SpacingCss::classnames_suffix_from_core_style_attribute( $attributes );

$rb_ft_wrapper = array(
	'class'          => trim( $rb_ft_class ),
	'data-rb-filter' => wp_json_encode( $rb_ft_config ),
);
if ( '' !== $rb_ft_style ) {
	$rb_ft_wrapper['style'] = $rb_ft_style;
}

$rb_ft_tab_class = '';
if ( ! empty( $attributes['tabClassName'] ) && is_string( $attributes['tabClassName'] ) ) {
	$rb_ft_tab_class = implode( ' ', array_filter( array_map( 'sanitize_html_class', preg_split( '/\s+/', trim( $attributes['tabClassName'] ) ) ) ) );
}
$rb_ft_label = isset( $attributes['label'] ) && '' !== $attributes['label'] ? $attributes['label'] : __( 'Filter', 'rivoblocks' );

$rb_ft_buttons = array();
if ( $rb_ft_show_all ) {
	$rb_ft_buttons[] = array(
		'key'   => '',
		'label' => $rb_ft_all,
	);
}
$rb_ft_buttons = array_merge( $rb_ft_buttons, $rb_ft_tabs );
?>
<div <?php echo get_block_wrapper_attributes( $rb_ft_wrapper ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="rb-filter-tabs__list" role="group" aria-label="<?php echo esc_attr( $rb_ft_label ); ?>">
		<?php foreach ( $rb_ft_buttons as $rb_ft_button ) : ?>
			<button type="button" class="rb-filter-tabs__tab<?php echo $rb_ft_tab_class ? ' ' . esc_attr( $rb_ft_tab_class ) : ''; ?>" data-key="<?php echo esc_attr( $rb_ft_button['key'] ); ?>" aria-pressed="<?php echo $rb_ft_button['key'] === $rb_ft_default ? 'true' : 'false'; ?>"><?php echo esc_html( $rb_ft_button['label'] ); ?> <span class="rb-filter-tabs__count" hidden></span></button>
		<?php endforeach; ?>
	</div>
	<span class="rb-filter-tabs__status<?php echo empty( $attributes['showStatus'] ) ? ' screen-reader-text' : ''; ?>" role="status" aria-live="polite"></span>
</div>
