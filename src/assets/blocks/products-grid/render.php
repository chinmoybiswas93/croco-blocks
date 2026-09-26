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
$inherit    = ! empty( $attributes['inherit'] );
$toolbar    = ! empty( $attributes['showToolbar'] );
$paginate   = ! empty( $attributes['showPagination'] );
$variant    = ( isset( $attributes['variant'] ) && 'compact' === $attributes['variant'] ) ? 'compact' : 'card';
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
} elseif ( 'related' === $collection ) {
	$current         = get_the_ID();
	$args['include'] = array_merge( array( 0 ), $current ? wc_get_related_products( $current, $count ) : array() );
} elseif ( 'best_selling' === $collection ) {
	$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
	$args['orderby']  = 'meta_value_num';
}

$is_archive = $inherit && ! is_admin() && ! ( defined( 'REST_REQUEST' ) && REST_REQUEST ) && ( is_shop() || is_product_taxonomy() || is_search() );

if ( $is_archive ) {
	global $wp_query;
	$products = array_filter( array_map( 'wc_get_product', wp_list_pluck( $wp_query->posts, 'ID' ) ) );
} else {
	$products = wc_get_products( $args );
}

if ( empty( $products ) ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'No products match these settings.', 'rivoblocks' ) . '</p>';
	} elseif ( $is_archive ) {
		echo '<p class="rb-products-grid__empty">' . esc_html__( 'No products were found matching your selection.', 'rivoblocks' ) . '</p>';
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
		'class' => 'rb-products-grid rb-products-grid--' . $variant,
		'style' => $style,
	)
);
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by core. ?>>
	<?php
	if ( $is_archive && $toolbar ) :
		global $wp_query;
		$per_page_opts = array( 9, 12, 18, 24 );
		$per_page_now  = (int) apply_filters( 'loop_shop_per_page', wc_get_default_products_per_row() * wc_get_default_product_rows_per_page() );
		$orderby_opts  = apply_filters(
			'woocommerce_catalog_orderby',
			array(
				'menu_order' => __( 'Default sorting', 'woocommerce' ),
				'popularity' => __( 'Sort by popularity', 'woocommerce' ),
				'rating'     => __( 'Sort by average rating', 'woocommerce' ),
				'date'       => __( 'Sort by latest', 'woocommerce' ),
				'price'      => __( 'Sort by price: low to high', 'woocommerce' ),
				'price-desc' => __( 'Sort by price: high to low', 'woocommerce' ),
			)
		);
		$orderby_now = isset( $_GET['orderby'] ) ? wc_clean( wp_unslash( $_GET['orderby'] ) ) : get_option( 'woocommerce_default_catalog_orderby', 'menu_order' ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! isset( $orderby_opts[ $orderby_now ] ) ) {
			$orderby_now = 'menu_order';
		}
		$keep = array();
		foreach ( $_GET as $key => $val ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			if ( in_array( $key, array( 'orderby', 'paged', 'per_page' ), true ) || is_array( $val ) ) {
				continue;
			}
			$keep[ sanitize_key( $key ) ] = sanitize_text_field( wp_unslash( $val ) );
		}
		?>
		<div class="rb-products-grid__toolbar">
			<span class="rb-products-grid__perpage">
				<span class="rb-products-grid__perpage-label"><?php esc_html_e( 'Show', 'rivoblocks' ); ?></span>
				<?php foreach ( $per_page_opts as $n ) : ?>
					<a href="<?php echo esc_url( add_query_arg( array_merge( $keep, array( 'per_page' => $n, 'orderby' => 'menu_order' === $orderby_now ? null : $orderby_now ) ), remove_query_arg( 'paged' ) ) ); ?>"<?php echo $n === $per_page_now ? ' class="is-current" aria-current="true"' : ''; ?>><?php echo (int) $n; ?></a>
				<?php endforeach; ?>
			</span>
			<button type="button" class="rb-products-grid__filter-toggle" data-rb-filter-toggle aria-expanded="false"><?php esc_html_e( 'Filter', 'rivoblocks' ); ?></button>
			<form class="rb-products-grid__sort" method="get">
				<?php foreach ( $keep as $key => $val ) : ?>
					<input type="hidden" name="<?php echo esc_attr( $key ); ?>" value="<?php echo esc_attr( $val ); ?>">
				<?php endforeach; ?>
				<?php if ( isset( $_GET['per_page'] ) ) : // phpcs:ignore WordPress.Security.NonceVerification.Recommended ?>
					<input type="hidden" name="per_page" value="<?php echo (int) $_GET['per_page']; // phpcs:ignore WordPress.Security.NonceVerification.Recommended ?>">
				<?php endif; ?>
				<select name="orderby" aria-label="<?php esc_attr_e( 'Shop order', 'rivoblocks' ); ?>" onchange="this.form.submit()">
					<?php foreach ( $orderby_opts as $id => $name ) : ?>
						<option value="<?php echo esc_attr( $id ); ?>" <?php selected( $orderby_now, $id ); ?>><?php echo esc_html( $name ); ?></option>
					<?php endforeach; ?>
				</select>
			</form>
		</div>
	<?php endif; ?>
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
				<?php if ( 'compact' === $variant ) : ?>
					<a class="rb-product-row" href="<?php echo esc_url( $link ); ?>">
						<span class="rb-product-row__media">
							<?php echo $product->get_image_id() ? $product->get_image( 'thumbnail', array( 'loading' => 'lazy', 'alt' => '' ) ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- WooCommerce markup. ?>
						</span>
						<span class="rb-product-row__body">
							<span class="rb-product-row__title"><?php echo esc_html( wp_specialchars_decode( $name ) ); ?></span>
							<span class="rb-product-row__price"><?php echo wp_kses_post( $price_html ); ?></span>
						</span>
					</a>
				<?php else : ?>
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
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php if ( $is_archive && $paginate ) : ?>
		<?php
		global $wp_query;
		$links = paginate_links(
			array(
				'total'     => (int) $wp_query->max_num_pages,
				'current'   => max( 1, (int) get_query_var( 'paged' ) ),
				'type'      => 'list',
				'prev_text' => '←',
				'next_text' => '→',
				'end_size'  => 1,
				'mid_size'  => 1,
			)
		);
		if ( $links ) :
			?>
			<nav class="rb-products-grid__pagination" aria-label="<?php esc_attr_e( 'Product pagination', 'rivoblocks' ); ?>"><?php echo $links; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core markup. ?></nav>
		<?php endif; ?>
	<?php endif; ?>
</div>
