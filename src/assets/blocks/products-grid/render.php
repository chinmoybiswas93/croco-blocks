<?php
/**
 * Products Grid block — server-side render.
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

if ( ! function_exists( 'wc_get_products' ) ) {
	return;
}

$collection = isset( $attributes['collection'] ) ? $attributes['collection'] : 'latest';
$orderby    = isset( $attributes['orderby'] ) ? $attributes['orderby'] : 'date';
$order      = ( isset( $attributes['order'] ) && 'ASC' === $attributes['order'] ) ? 'ASC' : 'DESC';
$count      = max( 1, min( 48, isset( $attributes['count'] ) ? (int) $attributes['count'] : 4 ) );
$count_t    = isset( $attributes['countTablet'] ) ? (int) $attributes['countTablet'] : 0;
$count_m    = isset( $attributes['countMobile'] ) ? (int) $attributes['countMobile'] : 0;
$cols_d     = max( 1, min( 6, isset( $attributes['columnsDesktop'] ) ? (int) $attributes['columnsDesktop'] : 4 ) );
$cols_t     = max( 1, min( 6, isset( $attributes['columnsTablet'] ) ? (int) $attributes['columnsTablet'] : 3 ) );
$cols_m     = max( 1, min( 4, isset( $attributes['columnsMobile'] ) ? (int) $attributes['columnsMobile'] : 2 ) );
$gap        = max( 0, min( 64, isset( $attributes['gap'] ) ? (int) $attributes['gap'] : 16 ) );
$show_badge = ! array_key_exists( 'showBadge', $attributes ) || ! empty( $attributes['showBadge'] );
$show_btn   = ! array_key_exists( 'showButton', $attributes ) || ! empty( $attributes['showButton'] );
$hot_tag    = isset( $attributes['hotTag'] ) ? sanitize_title( $attributes['hotTag'] ) : 'hot';

$clean_slugs = static function ( $value ) {
	return is_array( $value ) ? array_values( array_filter( array_map( 'sanitize_title', $value ) ) ) : array();
};

$args = array(
	'status'  => 'publish',
	'limit'   => $count,
	'orderby' => $orderby,
	'order'   => $order,
	'return'  => 'objects',
);

$cats = $clean_slugs( isset( $attributes['categories'] ) ? $attributes['categories'] : array() );
$tags = $clean_slugs( isset( $attributes['tags'] ) ? $attributes['tags'] : array() );
if ( $cats ) {
	$args['category'] = $cats;
}
if ( $tags ) {
	$args['tag'] = $tags;
}

if ( 'featured' === $collection ) {
	$args['featured'] = true;
} elseif ( 'on_sale' === $collection ) {
	$args['include'] = array_merge( array( 0 ), wc_get_product_ids_on_sale() );
} elseif ( 'best_selling' === $collection ) {
	$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
	$args['orderby']  = 'meta_value_num';
}

$products = wc_get_products( $args );

if ( empty( $products ) ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'No products match these settings.', 'rivoblocks' ) . '</p>';
	}
	return;
}

$style = sprintf(
	'--rb-pg-cols:%d;--rb-pg-cols-t:%d;--rb-pg-cols-m:%d;--rb-pg-gap:%dpx;',
	$cols_d,
	$cols_t,
	$cols_m,
	$gap
);

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'rb-products-grid',
		'style' => $style,
	)
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by core. ?>>
	<ul class="rb-products-grid__list">
		<?php
		foreach ( $products as $index => $product ) :
			/** @var WC_Product $product */
			$item_class = 'rb-products-grid__item';
			if ( $count_t > 0 && $index >= $count_t ) {
				$item_class .= ' rb-products-grid__item--hide-t';
			}
			if ( $count_m > 0 && $index >= $count_m ) {
				$item_class .= ' rb-products-grid__item--hide-m';
			}

			$link      = get_permalink( $product->get_id() );
			$name      = $product->get_name();
			$in_stock  = $product->is_in_stock();
			$on_sale   = $product->is_on_sale();
			$purchase  = $product->is_purchasable() && $in_stock && $product->is_type( 'simple' );

			$badge       = '';
			$badge_class = '';
			if ( $show_badge ) {
				if ( $on_sale && $product->is_type( 'simple' ) && (float) $product->get_regular_price() > 0 ) {
					$pct         = (int) round( ( 1 - (float) $product->get_sale_price() / (float) $product->get_regular_price() ) * 100 );
					$badge       = '-' . $pct . '%';
					$badge_class = 'sale';
				} elseif ( $hot_tag && has_term( $hot_tag, 'product_tag', $product->get_id() ) ) {
					$badge       = __( 'HOT', 'rivoblocks' );
					$badge_class = 'hot';
				} elseif ( ! $in_stock ) {
					$badge       = __( 'SOLD OUT', 'rivoblocks' );
					$badge_class = 'sold';
				}
			}

			if ( $on_sale && $product->is_type( 'simple' ) ) {
				$price_html = '<span class="rb-product-card__price-now">' . wc_price( $product->get_price() ) . '</span><del class="rb-product-card__price-old">' . wc_price( $product->get_regular_price() ) . '</del>';
			} else {
				$price_html = '<span class="rb-product-card__price-now">' . $product->get_price_html() . '</span>';
			}
			?>
			<li class="<?php echo esc_attr( $item_class ); ?>">
				<article class="rb-product-card">
					<a class="rb-product-card__media" href="<?php echo esc_url( $link ); ?>" tabindex="-1" aria-hidden="true">
						<?php if ( $product->get_image_id() ) : ?>
							<?php echo $product->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy', 'alt' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup. ?>
						<?php else : ?>
							<svg class="rb-product-card__placeholder" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/></svg>
						<?php endif; ?>
						<?php if ( $badge ) : ?>
							<span class="rb-product-card__badge rb-product-card__badge--<?php echo esc_attr( $badge_class ); ?>"><?php echo esc_html( $badge ); ?></span>
						<?php endif; ?>
					</a>
					<a class="rb-product-card__title" href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( wp_specialchars_decode( $name ) ); ?></a>
					<div class="rb-product-card__price"><?php echo wp_kses_post( $price_html ); ?></div>
					<?php if ( $show_btn ) : ?>
						<?php if ( $purchase ) : ?>
							<a class="rb-product-card__button add_to_cart_button ajax_add_to_cart"
								href="<?php echo esc_url( $product->add_to_cart_url() ); ?>"
								data-product_id="<?php echo esc_attr( $product->get_id() ); ?>"
								data-product_sku="<?php echo esc_attr( $product->get_sku() ); ?>"
								data-quantity="1"
								rel="nofollow"
								aria-label="<?php echo esc_attr( sprintf( /* translators: %s: product name. */ __( 'Add %s to your cart', 'rivoblocks' ), wp_specialchars_decode( $name ) ) ); ?>"><?php esc_html_e( 'Add to cart', 'rivoblocks' ); ?></a>
						<?php else : ?>
							<a class="rb-product-card__button rb-product-card__button--outline" href="<?php echo esc_url( $link ); ?>"><?php esc_html_e( 'Read more', 'rivoblocks' ); ?></a>
						<?php endif; ?>
					<?php endif; ?>
				</article>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
