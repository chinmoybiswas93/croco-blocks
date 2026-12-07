<?php
/**
 * Category Tiles block — server-side render.
 *
 * @package RivoBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block inner content (unused).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! taxonomy_exists( 'product_cat' ) ) {
	return;
}

$count      = isset( $attributes['count'] ) ? max( 0, (int) $attributes['count'] ) : 0;
$hide_empty = ! empty( $attributes['hideEmpty'] );
$show_all   = ! array_key_exists( 'showViewAll', $attributes ) || ! empty( $attributes['showViewAll'] );
$all_label  = ! empty( $attributes['viewAllLabel'] ) ? $attributes['viewAllLabel'] : __( 'View all categories', 'rivoblocks' );
$cols_d     = max( 1, min( 8, isset( $attributes['columnsDesktop'] ) ? (int) $attributes['columnsDesktop'] : 6 ) );
$cols_t     = max( 1, min( 8, isset( $attributes['columnsTablet'] ) ? (int) $attributes['columnsTablet'] : 4 ) );
$cols_m     = max( 1, min( 4, isset( $attributes['columnsMobile'] ) ? (int) $attributes['columnsMobile'] : 3 ) );
$variant    = ( isset( $attributes['variant'] ) && 'list' === $attributes['variant'] ) ? 'list' : 'tiles';
$gap        = max( 0, min( 48, isset( $attributes['gap'] ) ? (int) $attributes['gap'] : 12 ) );

$slugs = ( isset( $attributes['categories'] ) && is_array( $attributes['categories'] ) )
	? array_values( array_filter( array_map( 'sanitize_title', $attributes['categories'] ) ) )
	: array();

$term_args = array(
	'taxonomy'   => 'product_cat',
	'hide_empty' => $hide_empty,
	'orderby'    => 'name',
	'order'      => 'ASC',
);
if ( $slugs ) {
	$term_args['slug']    = $slugs;
	$term_args['orderby'] = 'slug__in';
} else {
	$term_args['parent']  = 0;
	$term_args['exclude'] = array( (int) get_option( 'default_product_cat' ) );
}
if ( $count > 0 ) {
	$term_args['number'] = $count;
}

// On a category archive, optionally list that category's sub-categories instead.
if ( ! empty( $attributes['childrenOfCurrent'] ) && is_tax( 'product_cat' ) ) {
	$children = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => false,
			'parent'     => get_queried_object_id(),
			'orderby'    => 'name',
		)
	);
	if ( ! is_wp_error( $children ) && $children ) {
		$term_args = array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => false,
			'parent'     => get_queried_object_id(),
			'orderby'    => 'name',
		);
	}
}

$terms = get_terms( $term_args );
if ( is_wp_error( $terms ) || empty( $terms ) ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'No product categories found.', 'rivoblocks' ) . '</p>';
	}
	return;
}

$all_url = ! empty( $attributes['viewAllUrl'] ) ? $attributes['viewAllUrl'] : '';
if ( ! $all_url && function_exists( 'wc_get_page_permalink' ) ) {
	$all_url = wc_get_page_permalink( 'shop' );
}

$placeholder = '<svg class="rb-category-tiles__placeholder" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="m21 16-5-5-9 9"/></svg>';

$style = sprintf(
	'--rb-ct-cols:%d;--rb-ct-cols-t:%d;--rb-ct-cols-m:%d;--rb-ct-gap:%dpx;',
	$cols_d,
	$cols_t,
	$cols_m,
	$gap
);

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'rb-category-tiles rb-category-tiles--' . $variant,
		'style' => $style,
	)
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by core. ?>>
	<ul class="rb-category-tiles__list">
		<?php
		foreach ( $terms as $term ) :
			$thumb_id = (int) get_term_meta( $term->term_id, 'thumbnail_id', true );
			$link     = get_term_link( $term );
			$is_current = is_tax( 'product_cat', $term->term_id ) || ( is_tax( 'product_cat' ) && term_is_ancestor_of( $term->term_id, get_queried_object_id(), 'product_cat' ) );
			if ( is_wp_error( $link ) ) {
				continue;
			}
			?>
			<li class="rb-category-tiles__item<?php echo $is_current ? ' is-current' : ''; ?>">
				<a class="rb-category-tiles__tile" href="<?php echo esc_url( $link ); ?>"<?php echo $is_current ? ' aria-current="page"' : ''; ?>>
					<span class="rb-category-tiles__media">
						<?php
						if ( $thumb_id ) {
							echo wp_get_attachment_image( $thumb_id, 'medium', false, array( 'loading' => 'lazy', 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup.
						} else {
							echo $placeholder; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
						}
						?>
					</span>
					<span class="rb-category-tiles__name"><?php echo esc_html( wp_specialchars_decode( $term->name ) ); ?></span>
				</a>
			</li>
		<?php endforeach; ?>
		<?php if ( $show_all && $all_url && 'tiles' === $variant ) : ?>
			<li class="rb-category-tiles__item">
				<a class="rb-category-tiles__tile rb-category-tiles__tile--all" href="<?php echo esc_url( $all_url ); ?>">
					<span class="rb-category-tiles__media">
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
					</span>
					<span class="rb-category-tiles__name"><?php echo esc_html( $all_label ); ?></span>
				</a>
			</li>
		<?php endif; ?>
	</ul>
</div>
