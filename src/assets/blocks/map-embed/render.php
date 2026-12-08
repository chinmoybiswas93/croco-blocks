<?php
/**
 * Map Embed block: server-side render.
 *
 * A Google Maps iframe for an address (the keyless "output=embed" URL) and an optional
 * directions link. With no address set on the block, the rivoblocks_map_embed_address filter
 * supplies one, so a site can keep its address in one setting. Nothing renders without one.
 *
 * @package RivoBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$rb_map_address = trim( (string) ( $attributes['address'] ?? '' ) );
if ( '' === $rb_map_address ) {
	/**
	 * Filters the address a Map Embed block shows when the block sets none.
	 *
	 * @param string $address    Address ('' renders nothing).
	 * @param array  $attributes Block attributes.
	 */
	$rb_map_address = trim( (string) apply_filters( 'rivoblocks_map_embed_address', '', $attributes ) );
}
if ( '' === $rb_map_address ) {
	return;
}

$rb_map_zoom   = max( 1, min( 21, (int) ( $attributes['zoom'] ?? 16 ) ) );
$rb_map_height = max( 120, min( 1200, (int) ( $attributes['height'] ?? 400 ) ) );
$rb_map_title  = '' !== trim( (string) ( $attributes['title'] ?? '' ) )
	? (string) $attributes['title']
	/* translators: %s: address. */
	: sprintf( __( 'Map of %s', 'rivoblocks' ), $rb_map_address );
$rb_map_src    = add_query_arg(
	array(
		'q'      => rawurlencode( $rb_map_address ),
		'z'      => $rb_map_zoom,
		'output' => 'embed',
	),
	'https://maps.google.com/maps'
);
$rb_map_link   = add_query_arg(
	array(
		'api'   => 1,
		'query' => rawurlencode( $rb_map_address ),
	),
	'https://www.google.com/maps/search/'
);
$rb_map_text   = '' !== trim( (string) ( $attributes['linkText'] ?? '' ) ) ? (string) $attributes['linkText'] : __( 'Open in Google Maps', 'rivoblocks' );

printf(
	'<div %1$s><iframe class="rb-map-embed__frame" src="%2$s" title="%3$s" style="height:%4$dpx" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>%5$s</div>',
	get_block_wrapper_attributes(), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core escapes it.
	esc_url( $rb_map_src ),
	esc_attr( $rb_map_title ),
	(int) $rb_map_height,
	! empty( $attributes['showLink'] ) || ! isset( $attributes['showLink'] )
		? sprintf(
			'<p class="rb-map-embed__link"><a href="%1$s" target="_blank" rel="noopener">%2$s<span class="screen-reader-text"> %3$s</span></a></p>',
			esc_url( $rb_map_link ),
			esc_html( $rb_map_text ),
			esc_html__( '(opens in a new tab)', 'rivoblocks' )
		)
		: ''
);
