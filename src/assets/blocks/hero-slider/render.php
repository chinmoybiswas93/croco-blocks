<?php
/**
 * Hero Slider block — server-side render.
 *
 * @package RivoBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block inner content (unused).
 * @var WP_Block $block      Block instance.
 */

use RivoBlocks\BlockSupport\HeroSliderStyleDeclarations;
use RivoBlocks\BlockSupport\InstanceCss;
use RivoBlocks\BlockSupport\SpacingCss;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$slides         = isset( $attributes['slides'] ) && is_array( $attributes['slides'] ) ? $attributes['slides'] : array();
$show_arrows    = ! empty( $attributes['showArrows'] );
$show_dots      = ! empty( $attributes['showDots'] );
$autoplay       = ! empty( $attributes['autoplay'] );
$autoplay_speed = isset( $attributes['autoplaySpeed'] ) ? (int) $attributes['autoplaySpeed'] : 5000;
$loop           = array_key_exists( 'loop', $attributes ) ? (bool) $attributes['loop'] : true;
$pause_on_hover = array_key_exists( 'pauseOnHover', $attributes ) ? (bool) $attributes['pauseOnHover'] : true;

$height_mode = isset( $attributes['heightMode'] ) ? $attributes['heightMode'] : 'vh';

$layout       = isset( $attributes['layout'] ) && in_array( $attributes['layout'], array( 'split', 'banner' ), true ) ? $attributes['layout'] : 'overlay';
$show_counter = ! empty( $attributes['showCounter'] );

$button_style   = isset( $attributes['buttonStyle'] ) ? $attributes['buttonStyle'] : 'filled';
$button_icon_url = isset( $attributes['buttonIconUrl'] ) ? $attributes['buttonIconUrl'] : '';
$button_icon_alt = isset( $attributes['buttonIconAlt'] ) ? $attributes['buttonIconAlt'] : '';
$button_show_text = array_key_exists( 'buttonShowText', $attributes ) ? (bool) $attributes['buttonShowText'] : true;

// Bail if there are no slides.
if ( empty( $slides ) ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'Add one or more slides to display the hero slider.', 'rivoblocks' ) . '</p>';
	}
	return;
}

$decl = HeroSliderStyleDeclarations::declarations( $attributes );

$style_value = '';
$queued      = false;
if ( '' !== $decl ) {
	$queued = InstanceCss::try_queue( 'rivoblocks/hero-slider', $attributes, $decl );
}
if ( $queued ) {
	$style_value = '';
} else {
	$style_value = $decl;
}

$style_value = SpacingCss::append_core_style_attribute_to_inline( $style_value, $attributes );

$inst_classes = InstanceCss::wrapper_class_string( 'rivoblocks/hero-slider', $attributes );

$wrapper_class = trim( 'rb-hero-slider rb-hero-slider--height-' . esc_attr( $height_mode ) . ' rb-hero-slider--' . $layout . ( $inst_classes ? ' ' . $inst_classes : '' ) );
$wrapper_class .= SpacingCss::classnames_suffix_from_core_style_attribute( $attributes );

if ( 'banner' === $layout ) {
	$rb_pick = static function ( $key, $allowed, $fallback ) use ( $attributes ) {
		return isset( $attributes[ $key ] ) && in_array( $attributes[ $key ], $allowed, true ) ? $attributes[ $key ] : $fallback;
	};
	$wrapper_class .= ' rb-hero-slider--controls-' . $rb_pick( 'controlsPosition', array( 'bottom-end', 'bottom-start', 'bottom-center' ), 'bottom-end' );
	$wrapper_class .= ' rb-hero-slider--controls-' . $rb_pick( 'controlsStyle', array( 'panel', 'plain' ), 'panel' );
	$wrapper_class .= ' rb-hero-slider--dots-' . $rb_pick( 'dotStyle', array( 'dot', 'bar' ), 'dot' );

	// Block typography reaches banner copy only when set, so a theme's own heading/text styles
	// (theme.json elements or a class hook) apply otherwise.
	$rb_set_groups = array(
		'heading-size'  => array( 'headingFontSize', 'headingFontSizeDesktop', 'headingFontSizeTablet', 'headingFontSizeMobile' ),
		'text-size'     => array( 'textFontSize', 'textFontSizeDesktop', 'textFontSizeTablet', 'textFontSizeMobile' ),
		'heading-lh'    => array( 'headingLineHeightSet' ),
		'text-lh'       => array( 'textLineHeightSet' ),
		'heading-color' => array( 'headingColor' ),
		'text-color'    => array( 'textColor' ),
		'heading-mb'    => array( 'headingMarginBottom', 'headingMarginBottomDesktop', 'headingMarginBottomTablet', 'headingMarginBottomMobile' ),
		'text-mb'       => array( 'textMarginBottom', 'textMarginBottomDesktop', 'textMarginBottomTablet', 'textMarginBottomMobile' ),
	);
	foreach ( $rb_set_groups as $rb_set => $rb_keys ) {
		foreach ( $rb_keys as $rb_key ) {
			if ( ! empty( $attributes[ $rb_key ] ) ) {
				$wrapper_class .= ' rb-hero-slider--set-' . $rb_set;
				break;
			}
		}
	}
}

/**
 * Space-separated class list from a free-text attribute (class hooks for a theme's own components).
 */
$rb_class_hook = static function ( $key ) use ( $attributes ) {
	if ( empty( $attributes[ $key ] ) || ! is_string( $attributes[ $key ] ) ) {
		return '';
	}
	$out = array_filter( array_map( 'sanitize_html_class', preg_split( '/\s+/', trim( $attributes[ $key ] ) ) ) );
	return $out ? ' ' . implode( ' ', $out ) : '';
};

$rb_banner_icons = array(
	'whatsapp' => '<svg class="rb-hero-slider__banner-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
	'phone'    => '<svg class="rb-hero-slider__banner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2Z"/></svg>',
	'mail'     => '<svg class="rb-hero-slider__banner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M3 5h18v14H3z"/><path d="m3 6 9 7 9-7"/></svg>',
	'arrow'    => '<svg class="rb-hero-slider__banner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
);
$rb_secondary_icon = isset( $attributes['secondaryIcon'], $rb_banner_icons[ $attributes['secondaryIcon'] ] ) ? $rb_banner_icons[ $attributes['secondaryIcon'] ] : '';
$rb_first_level    = isset( $attributes['firstHeadingLevel'] ) && 'h1' === $attributes['firstHeadingLevel'] ? 'h1' : 'h2';
$wrapper_extra_attributes = array(
	'class' => trim( $wrapper_class ),
);

if ( '' !== $style_value ) {
	$wrapper_extra_attributes['style'] = $style_value;
}

$wrapper_attributes = get_block_wrapper_attributes( $wrapper_extra_attributes );

// Data attributes for JS initialization.
$data_attributes = array(
	'data-autoplay'       => $autoplay ? 'true' : 'false',
	'data-autoplay-speed' => $autoplay_speed > 0 ? (string) $autoplay_speed : '5000',
	'data-loop'           => $loop ? 'true' : 'false',
	'data-pause-on-hover' => $pause_on_hover ? 'true' : 'false',
	'data-show-arrows'    => $show_arrows ? 'true' : 'false',
	'data-show-dots'      => $show_dots ? 'true' : 'false',
);

$data_attribute_string_parts = array();

foreach ( $data_attributes as $data_key => $data_value ) {
	$data_attribute_string_parts[] = sprintf(
		'%s="%s"',
		esc_attr( $data_key ),
		esc_attr( $data_value )
	);
}

$data_attribute_string = implode( ' ', $data_attribute_string_parts );

?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> <?php echo $data_attribute_string; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="rb-hero-slider__track">
		<?php foreach ( $slides as $index => $slide ) : ?>
			<?php
			$image_url = isset( $slide['imageUrl'] ) ? $slide['imageUrl'] : '';
			$image_alt = isset( $slide['imageAlt'] ) ? $slide['imageAlt'] : '';

			$heading   = isset( $slide['heading'] ) ? $slide['heading'] : '';
			$text      = isset( $slide['text'] ) ? $slide['text'] : '';

			$button_label   = isset( $slide['buttonLabel'] ) ? $slide['buttonLabel'] : '';
			$button_url     = isset( $slide['buttonUrl'] ) ? $slide['buttonUrl'] : '';
			$button_new_tab = ! empty( $slide['buttonNewTab'] );

			$focal_point    = isset( $slide['focalPoint'] ) && is_array( $slide['focalPoint'] ) ? $slide['focalPoint'] : array( 'x' => 0.5, 'y' => 0.5 );
			$focal_x        = isset( $focal_point['x'] ) ? (float) $focal_point['x'] : 0.5;
			$focal_y        = isset( $focal_point['y'] ) ? (float) $focal_point['y'] : 0.5;
			$background_pos = sprintf(
				'%1$s%% %2$s%%',
				max( 0, min( 100, $focal_x * 100 ) ),
				max( 0, min( 100, $focal_y * 100 ) )
			);

			$slide_style_attribute = '';

			if ( $image_url ) {
				$slide_vars = array(
					'--rb-hero-slide-bg:url(' . esc_url( $image_url ) . ')',
					'--rb-hero-slide-focal:' . esc_attr( $background_pos ),
				);
				$slide_style_attribute = 'style="' . esc_attr( implode( ';', $slide_vars ) ) . '"';
			}
			?>
			<?php if ( 'banner' === $layout ) : ?>
				<?php
				$eyebrow      = isset( $slide['eyebrow'] ) ? $slide['eyebrow'] : '';
				$second_label = isset( $slide['secondaryLabel'] ) ? $slide['secondaryLabel'] : '';
				$second_url   = isset( $slide['secondaryUrl'] ) ? $slide['secondaryUrl'] : '';
				$second_tab   = ! empty( $slide['secondaryNewTab'] );
				$text_side    = isset( $slide['textSide'] ) && 'end' === $slide['textSide'] ? 'end' : 'start';
				$heading_tag  = 0 === $index ? $rb_first_level : 'h2';
				$image_id     = ! empty( $slide['imageId'] ) ? (int) $slide['imageId'] : 0;
				$mobile_fp    = isset( $slide['mobileFocalPoint'] ) && is_array( $slide['mobileFocalPoint'] ) ? $slide['mobileFocalPoint'] : $focal_point;
				$mobile_pos   = sprintf(
					'%1$s%% %2$s%%',
					max( 0, min( 100, ( isset( $mobile_fp['x'] ) ? (float) $mobile_fp['x'] : 0.5 ) * 100 ) ),
					max( 0, min( 100, ( isset( $mobile_fp['y'] ) ? (float) $mobile_fp['y'] : 0.5 ) * 100 ) )
				);
				$img_attrs    = array(
					'class'    => 'rb-hero-slider__banner-img',
					'sizes'    => '100vw',
					'decoding' => 'async',
				);
				// Below 768px the photo is cropped (cover) into a box mobileImageHeight tall, so a
				// narrow phone still needs height × ratio pixels across, not 100vw.
				$img_meta = $image_id ? wp_get_attachment_metadata( $image_id ) : array();
				if ( ! empty( $img_meta['width'] ) && ! empty( $img_meta['height'] ) ) {
					$mobile_h    = isset( $attributes['mobileImageHeight'] ) ? (float) $attributes['mobileImageHeight'] : 240;
					$mobile_need = (int) ceil( $mobile_h * $img_meta['width'] / $img_meta['height'] );
					if ( $mobile_need > 0 && $mobile_need < 768 ) {
						$img_attrs['sizes'] = sprintf( '(max-width: %1$dpx) %1$dpx, 100vw', $mobile_need );
					}
				}
				if ( 0 === $index ) {
					$img_attrs['fetchpriority'] = 'high';
					$img_attrs['loading']       = false;
				} else {
					$img_attrs['loading'] = 'lazy';
				}
				if ( '' !== $image_alt ) {
					$img_attrs['alt'] = $image_alt;
				}
				$img_html = $image_id ? wp_get_attachment_image( $image_id, 'full', false, $img_attrs ) : '';
				if ( '' === $img_html && $image_url ) {
					$img_html = sprintf(
						'<img class="rb-hero-slider__banner-img" src="%1$s" alt="%2$s" decoding="async"%3$s />',
						esc_url( $image_url ),
						esc_attr( $image_alt ),
						0 === $index ? ' fetchpriority="high"' : ' loading="lazy"'
					);
				}
				?>
				<section
					class="rb-hero-slider__slide rb-hero-slider__slide--banner<?php echo 0 === $index ? ' rb-hero-slider__slide--is-active' : ''; ?>"
					data-side="<?php echo esc_attr( $text_side ); ?>"
					style="<?php echo esc_attr( '--rb-hero-slide-focal:' . $background_pos . ';--rb-hero-slide-focal-mobile:' . $mobile_pos ); ?>"
					aria-roledescription="slide"
					aria-label="<?php echo esc_attr( sprintf( /* translators: 1: slide number, 2: total slides. */ __( '%1$d of %2$d', 'rivoblocks' ), $index + 1, count( $slides ) ) ); ?>"
				>
					<?php echo $img_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by wp_get_attachment_image() or escaped above. ?>
					<div class="rb-hero-slider__banner-inner">
						<div class="rb-hero-slider__banner-copy">
							<?php if ( $eyebrow ) : ?>
								<p class="rb-hero-slider__banner-eyebrow<?php echo esc_attr( $rb_class_hook( 'eyebrowClassName' ) ); ?>"><?php if ( ! empty( $attributes['eyebrowMarker'] ) ) : ?><i class="rb-hero-slider__banner-mark" aria-hidden="true"></i><?php endif; ?><?php echo esc_html( $eyebrow ); ?></p>
							<?php endif; ?>
							<?php if ( $heading ) : ?>
								<<?php echo esc_html( $heading_tag ); ?> class="rb-hero-slider__banner-heading<?php echo esc_attr( $rb_class_hook( 'headingClassName' ) ); ?>"><?php echo wp_kses_post( $heading ); ?></<?php echo esc_html( $heading_tag ); ?>>
							<?php endif; ?>
							<?php if ( $text ) : ?>
								<div class="rb-hero-slider__banner-text"><?php echo wp_kses_post( wpautop( $text ) ); ?></div>
							<?php endif; ?>
							<?php if ( ( $button_label && $button_url ) || ( $second_label && $second_url ) ) : ?>
								<div class="rb-hero-slider__banner-actions">
									<?php if ( $button_label && $button_url ) : ?>
										<a class="rb-hero-slider__banner-button wp-element-button<?php echo esc_attr( $rb_class_hook( 'buttonClassName' ) ); ?>" href="<?php echo esc_url( $button_url ); ?>"<?php echo $button_new_tab ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo esc_html( $button_label ); ?></a>
									<?php endif; ?>
									<?php if ( $second_label && $second_url ) : ?>
										<a class="rb-hero-slider__banner-button rb-hero-slider__banner-button--secondary wp-element-button<?php echo esc_attr( $rb_class_hook( 'secondaryButtonClassName' ) ); ?>" href="<?php echo esc_url( $second_url ); ?>"<?php echo $second_tab ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>><?php echo $rb_secondary_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- fixed markup. ?><?php echo esc_html( $second_label ); ?></a>
									<?php endif; ?>
								</div>
							<?php endif; ?>
						</div>
					</div>
				</section>
			<?php elseif ( 'split' === $layout ) : ?>
				<?php
				$eyebrow      = isset( $slide['eyebrow'] ) ? $slide['eyebrow'] : '';
				$accent_line  = isset( $slide['headingAccent'] ) ? $slide['headingAccent'] : '';
				$chip         = isset( $slide['chip'] ) ? $slide['chip'] : '';
				$second_label = isset( $slide['secondaryLabel'] ) ? $slide['secondaryLabel'] : '';
				$second_url   = isset( $slide['secondaryUrl'] ) ? $slide['secondaryUrl'] : '';
				$second_tab   = ! empty( $slide['secondaryNewTab'] );
				$object_pos   = $background_pos;
				?>
				<section
					class="rb-hero-slider__slide<?php echo 0 === $index ? ' rb-hero-slider__slide--is-active' : ''; ?>"
					aria-roledescription="slide"
					aria-label="<?php echo esc_attr( sprintf( /* translators: 1: slide number, 2: total slides. */ __( '%1$d of %2$d', 'rivoblocks' ), $index + 1, count( $slides ) ) ); ?>"
				>
					<div class="rb-hero-slider__split">
						<div class="rb-hero-slider__copy">
							<?php if ( $eyebrow ) : ?>
								<span class="rb-hero-slider__eyebrow"><?php echo esc_html( $eyebrow ); ?></span>
							<?php endif; ?>

							<?php if ( $heading || $accent_line ) : ?>
								<h2 class="rb-hero-slider__heading">
									<?php echo wp_kses_post( $heading ); ?>
									<?php if ( $heading && $accent_line ) : ?><br><?php endif; ?>
									<?php if ( $accent_line ) : ?>
										<span class="rb-hero-slider__heading-accent"><?php echo wp_kses_post( $accent_line ); ?></span>
									<?php endif; ?>
								</h2>
							<?php endif; ?>

							<?php if ( $text ) : ?>
								<div class="rb-hero-slider__text">
									<?php echo wp_kses_post( wpautop( $text ) ); ?>
								</div>
							<?php endif; ?>

							<?php if ( ( $button_label && $button_url ) || ( $second_label && $second_url ) ) : ?>
								<div class="rb-hero-slider__actions">
									<?php if ( $button_label && $button_url ) : ?>
										<a
											class="rb-hero-slider__button wp-element-button<?php echo 'outline' === $button_style ? ' rb-hero-slider__button--outline' : ''; ?>"
											href="<?php echo esc_url( $button_url ); ?>"
											<?php if ( $button_new_tab ) : ?>target="_blank" rel="noopener noreferrer"<?php endif; ?>
										><?php echo esc_html( $button_label ); ?></a>
									<?php endif; ?>
									<?php if ( $second_label && $second_url ) : ?>
										<a
											class="rb-hero-slider__button-secondary"
											href="<?php echo esc_url( $second_url ); ?>"
											<?php if ( $second_tab ) : ?>target="_blank" rel="noopener noreferrer"<?php endif; ?>
										><?php echo esc_html( $second_label ); ?></a>
									<?php endif; ?>
								</div>
							<?php endif; ?>
						</div>

						<div class="rb-hero-slider__media">
							<?php if ( $image_url ) : ?>
								<img
									class="rb-hero-slider__media-img"
									src="<?php echo esc_url( $image_url ); ?>"
									alt="<?php echo esc_attr( $image_alt ); ?>"
									style="object-position:<?php echo esc_attr( $object_pos ); ?>"
									<?php echo 0 === $index ? '' : 'loading="lazy"'; ?>
								/>
							<?php else : ?>
								<svg class="rb-hero-slider__media-placeholder" width="140" height="140" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/></svg>
							<?php endif; ?>
							<?php if ( $chip ) : ?>
								<span class="rb-hero-slider__chip"><?php echo esc_html( $chip ); ?></span>
							<?php endif; ?>
						</div>
					</div>
				</section>
			<?php else : ?>
			<section
				class="rb-hero-slider__slide<?php echo 0 === $index ? ' rb-hero-slider__slide--is-active' : ''; ?>"
				<?php echo $slide_style_attribute; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			>
				<div class="rb-hero-slider__overlay">
					<div class="rb-hero-slider__content">
						<?php if ( $heading ) : ?>
							<h2 class="rb-hero-slider__heading">
								<?php echo wp_kses_post( $heading ); ?>
							</h2>
						<?php endif; ?>

						<?php if ( $text ) : ?>
							<div class="rb-hero-slider__text">
								<?php echo wp_kses_post( wpautop( $text ) ); ?>
							</div>
						<?php endif; ?>

						<?php if ( $button_label && $button_url ) : ?>
							<div class="rb-hero-slider__actions">
								<a
									class="rb-hero-slider__button wp-element-button<?php echo 'outline' === $button_style ? ' rb-hero-slider__button--outline' : ''; ?>"
									href="<?php echo esc_url( $button_url ); ?>"
									<?php if ( $button_new_tab ) : ?>
										target="_blank" rel="noopener noreferrer"
									<?php endif; ?>
								>
									<?php if ( $button_icon_url ) : ?>
										<img
											class="rb-hero-slider__button-icon"
											src="<?php echo esc_url( $button_icon_url ); ?>"
											alt="<?php echo esc_attr( $button_icon_alt ); ?>"
										/>
									<?php endif; ?>
									<?php if ( $button_show_text ) : ?>
										<?php echo esc_html( $button_label ); ?>
									<?php endif; ?>
								</a>
							</div>
						<?php endif; ?>
					</div>
				</div>
			</section>
			<?php endif; ?>
		<?php endforeach; ?>
	</div>

<?php if ( 'banner' === $layout && ( $show_arrows || ( $show_dots && count( $slides ) > 1 ) ) ) : ?>
	<div class="rb-hero-slider__controls rb-hero-slider__controls--banner">
		<div class="rb-hero-slider__controls-inner">
			<div class="rb-hero-slider__controls-strip">
				<?php if ( $show_dots && count( $slides ) > 1 ) : ?>
					<div class="rb-hero-slider__dots" role="tablist">
						<?php foreach ( $slides as $index => $_slide ) : ?>
							<button
								type="button"
								class="rb-hero-slider__dot<?php echo 0 === $index ? ' rb-hero-slider__dot--is-active' : ''; ?>"
								data-slide="<?php echo esc_attr( (string) $index ); ?>"
								role="tab"
								aria-label="<?php printf( esc_attr__( 'Go to slide %d', 'rivoblocks' ), $index + 1 ); ?>"
								aria-selected="<?php echo 0 === $index ? 'true' : 'false'; ?>"
							></button>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
				<?php if ( $show_arrows ) : ?>
					<button class="rb-hero-slider__arrow rb-hero-slider__arrow--prev" type="button" aria-label="<?php esc_attr_e( 'Previous slide', 'rivoblocks' ); ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
					<button class="rb-hero-slider__arrow rb-hero-slider__arrow--next" type="button" aria-label="<?php esc_attr_e( 'Next slide', 'rivoblocks' ); ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
				<?php endif; ?>
			</div>
		</div>
	</div>
<?php elseif ( 'banner' !== $layout ) : ?>
	<?php if ( 'split' === $layout ) : ?>
	<div class="rb-hero-slider__controls">
	<?php endif; ?>
	<?php if ( $show_arrows ) : ?>
		<button class="rb-hero-slider__arrow rb-hero-slider__arrow--prev" type="button" aria-label="<?php esc_attr_e( 'Previous slide', 'rivoblocks' ); ?>">
			<span aria-hidden="true">&larr;</span>
		</button>
		<button class="rb-hero-slider__arrow rb-hero-slider__arrow--next" type="button" aria-label="<?php esc_attr_e( 'Next slide', 'rivoblocks' ); ?>">
			<span aria-hidden="true">&rarr;</span>
		</button>
	<?php endif; ?>

	<?php if ( $show_dots && count( $slides ) > 1 ) : ?>
		<div class="rb-hero-slider__dots" role="tablist">
			<?php foreach ( $slides as $index => $_slide ) : ?>
				<button
					type="button"
					class="rb-hero-slider__dot<?php echo 0 === $index ? ' rb-hero-slider__dot--is-active' : ''; ?>"
					data-slide="<?php echo esc_attr( (string) $index ); ?>"
					role="tab"
					aria-label="<?php printf( esc_attr__( 'Go to slide %d', 'rivoblocks' ), $index + 1 ); ?>"
					aria-selected="<?php echo 0 === $index ? 'true' : 'false'; ?>"
				></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<?php if ( 'split' === $layout ) : ?>
		<?php if ( $show_counter && count( $slides ) > 1 ) : ?>
			<span class="rb-hero-slider__counter" aria-hidden="true"><?php echo esc_html( sprintf( '%02d / %02d', 1, count( $slides ) ) ); ?></span>
		<?php endif; ?>
	</div>
	<?php endif; ?>
<?php endif; ?>
</div>
