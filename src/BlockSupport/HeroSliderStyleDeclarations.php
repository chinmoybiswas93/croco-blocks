<?php
/**
 * Hero slider: concatenated CSS declaration string (custom properties + advanced tab).
 *
 * @package RivoBlocks
 */

namespace RivoBlocks\BlockSupport;

class HeroSliderStyleDeclarations {

	/**
	 * @param array $attributes Block attributes.
	 * @return string Semicolon-separated declarations (no wrapping braces).
	 */
	public static function declarations( $attributes ) {
		if ( ! is_array( $attributes ) ) {
			return '';
		}
	
			
		$height_mode    = isset( $attributes['heightMode'] ) ? $attributes['heightMode'] : 'vh';
		$height_desktop = isset( $attributes['heightDesktop'] ) ? $attributes['heightDesktop'] : '80vh';
		$height_tablet  = isset( $attributes['heightTablet'] ) ? $attributes['heightTablet'] : '60vh';
		$height_mobile  = isset( $attributes['heightMobile'] ) ? $attributes['heightMobile'] : '60vh';
	
		$overlay_color    = isset( $attributes['overlayColor'] ) ? $attributes['overlayColor'] : '';
		$overlay_gradient = isset( $attributes['overlayGradient'] ) ? $attributes['overlayGradient'] : '';
	
		$content_align = isset( $attributes['contentAlign'] ) ? $attributes['contentAlign'] : 'left';
	
		$heading_color        = isset( $attributes['headingColor'] ) ? $attributes['headingColor'] : '';
		$text_color           = isset( $attributes['textColor'] ) ? $attributes['textColor'] : '';
		$heading_font_size    = ! empty( $attributes['headingFontSize'] ) ? (int) $attributes['headingFontSize'] : 0;
		$text_font_size       = ! empty( $attributes['textFontSize'] ) ? (int) $attributes['textFontSize'] : 0;
		$heading_line_height  = isset( $attributes['headingLineHeight'] ) ? (float) $attributes['headingLineHeight'] : 0;
		$text_line_height     = isset( $attributes['textLineHeight'] ) ? (float) $attributes['textLineHeight'] : 0;
		$heading_line_height_unit = isset( $attributes['headingLineHeightUnit'] ) ? strtolower( trim( (string) $attributes['headingLineHeightUnit'] ) ) : '';
		$text_line_height_unit    = isset( $attributes['textLineHeightUnit'] ) ? strtolower( trim( (string) $attributes['textLineHeightUnit'] ) ) : '';
		$heading_lh_set       = array_key_exists( 'headingLineHeightSet', $attributes ) ? (bool) $attributes['headingLineHeightSet'] : null;
		$text_lh_set          = array_key_exists( 'textLineHeightSet', $attributes ) ? (bool) $attributes['textLineHeightSet'] : null;
		$heading_margin_bottom = isset( $attributes['headingMarginBottom'] ) ? (int) $attributes['headingMarginBottom'] : 0;
		$text_margin_bottom    = isset( $attributes['textMarginBottom'] ) ? (int) $attributes['textMarginBottom'] : 0;
	
		$heading_font_size_desktop = ! empty( $attributes['headingFontSizeDesktop'] ) ? (float) $attributes['headingFontSizeDesktop'] : 0;
		$heading_font_size_tablet  = ! empty( $attributes['headingFontSizeTablet'] ) ? (float) $attributes['headingFontSizeTablet'] : 0;
		$heading_font_size_mobile  = ! empty( $attributes['headingFontSizeMobile'] ) ? (float) $attributes['headingFontSizeMobile'] : 0;
		$heading_font_size_unit    = isset( $attributes['headingFontSizeUnit'] ) ? $attributes['headingFontSizeUnit'] : 'px';
	
		$text_font_size_desktop = ! empty( $attributes['textFontSizeDesktop'] ) ? (float) $attributes['textFontSizeDesktop'] : 0;
		$text_font_size_tablet  = ! empty( $attributes['textFontSizeTablet'] ) ? (float) $attributes['textFontSizeTablet'] : 0;
		$text_font_size_mobile  = ! empty( $attributes['textFontSizeMobile'] ) ? (float) $attributes['textFontSizeMobile'] : 0;
		$text_font_size_unit    = isset( $attributes['textFontSizeUnit'] ) ? $attributes['textFontSizeUnit'] : 'px';
	
		$heading_margin_bottom_desktop = ! empty( $attributes['headingMarginBottomDesktop'] ) ? (float) $attributes['headingMarginBottomDesktop'] : 0;
		$heading_margin_bottom_tablet  = ! empty( $attributes['headingMarginBottomTablet'] ) ? (float) $attributes['headingMarginBottomTablet'] : 0;
		$heading_margin_bottom_mobile  = ! empty( $attributes['headingMarginBottomMobile'] ) ? (float) $attributes['headingMarginBottomMobile'] : 0;
		$heading_margin_bottom_unit    = isset( $attributes['headingMarginBottomUnit'] ) ? $attributes['headingMarginBottomUnit'] : 'px';
	
		$text_margin_bottom_desktop = ! empty( $attributes['textMarginBottomDesktop'] ) ? (float) $attributes['textMarginBottomDesktop'] : 0;
		$text_margin_bottom_tablet  = ! empty( $attributes['textMarginBottomTablet'] ) ? (float) $attributes['textMarginBottomTablet'] : 0;
		$text_margin_bottom_mobile  = ! empty( $attributes['textMarginBottomMobile'] ) ? (float) $attributes['textMarginBottomMobile'] : 0;
		$text_margin_bottom_unit    = isset( $attributes['textMarginBottomUnit'] ) ? $attributes['textMarginBottomUnit'] : 'px';
	
		$allowed_font_units = array( 'px', 'rem', 'em' );
		if ( ! in_array( $heading_font_size_unit, $allowed_font_units, true ) ) {
			$heading_font_size_unit = 'px';
		}
		if ( ! in_array( $text_font_size_unit, $allowed_font_units, true ) ) {
			$text_font_size_unit = 'px';
		}
		if ( ! in_array( $heading_margin_bottom_unit, $allowed_font_units, true ) ) {
			$heading_margin_bottom_unit = 'px';
		}
		if ( ! in_array( $text_margin_bottom_unit, $allowed_font_units, true ) ) {
			$text_margin_bottom_unit = 'px';
		}
	
		$content_max_width           = isset( $attributes['contentMaxWidth'] ) ? (int) $attributes['contentMaxWidth'] : 0;
		$content_padding_top_desktop = ! empty( $attributes['contentPaddingTopDesktop'] ) ? (int) $attributes['contentPaddingTopDesktop'] : 0;
		$content_padding_top_tablet  = ! empty( $attributes['contentPaddingTopTablet'] ) ? (int) $attributes['contentPaddingTopTablet'] : 0;
		$content_padding_top_mobile  = ! empty( $attributes['contentPaddingTopMobile'] ) ? (int) $attributes['contentPaddingTopMobile'] : 0;
		$content_padding_top_unit    = isset( $attributes['contentPaddingTopUnit'] ) ? $attributes['contentPaddingTopUnit'] : 'px';
	
		$allowed_padding_units = array( 'px', 'vh', 'rem', 'em' );
		if ( ! in_array( $content_padding_top_unit, $allowed_padding_units, true ) ) {
			$content_padding_top_unit = 'px';
		}
	
		$button_align      = isset( $attributes['buttonAlign'] ) ? $attributes['buttonAlign'] : 'left';
		$button_padding_y  = ! empty( $attributes['buttonPaddingY'] ) ? (int) $attributes['buttonPaddingY'] : 0;
		$button_padding_x  = ! empty( $attributes['buttonPaddingX'] ) ? (int) $attributes['buttonPaddingX'] : 0;
		$button_margin_top = isset( $attributes['buttonMarginTop'] ) ? (int) $attributes['buttonMarginTop'] : 0;
	
		$button_border_radius_raw = array_key_exists( 'buttonBorderRadius', $attributes ) ? $attributes['buttonBorderRadius'] : null;
		$button_border_radius     = ( '' === $button_border_radius_raw || null === $button_border_radius_raw )
			? null
			: (int) $button_border_radius_raw;
	
		$button_border_width = ! empty( $attributes['buttonBorderWidth'] ) ? (int) $attributes['buttonBorderWidth'] : 0;
		$button_bg_color       = isset( $attributes['buttonBgColor'] ) ? $attributes['buttonBgColor'] : '';
		$button_bg_color_hover = isset( $attributes['buttonBgColorHover'] ) ? $attributes['buttonBgColorHover'] : '';
		$button_text_color     = isset( $attributes['buttonTextColor'] ) ? $attributes['buttonTextColor'] : '';
		$button_text_color_hover = isset( $attributes['buttonTextColorHover'] ) ? $attributes['buttonTextColorHover'] : '';
		$button_border_color   = isset( $attributes['buttonBorderColor'] ) ? $attributes['buttonBorderColor'] : '';
		$button_icon_size_desktop = ! empty( $attributes['buttonIconSizeDesktop'] ) ? (int) $attributes['buttonIconSizeDesktop'] : 0;
		$button_icon_size_tablet  = ! empty( $attributes['buttonIconSizeTablet'] ) ? (int) $attributes['buttonIconSizeTablet'] : 0;
		$button_icon_size_mobile  = ! empty( $attributes['buttonIconSizeMobile'] ) ? (int) $attributes['buttonIconSizeMobile'] : 0;
	
		$style_variables = array();

		// Split layout: container, accent and media panel.
		$container_bg     = isset( $attributes['containerBgColor'] ) ? $attributes['containerBgColor'] : '';
		$container_radius = ! empty( $attributes['containerRadius'] ) ? (int) $attributes['containerRadius'] : 0;
		$accent_color     = isset( $attributes['accentColor'] ) ? $attributes['accentColor'] : '';
		$media_bg         = isset( $attributes['mediaBgColor'] ) ? $attributes['mediaBgColor'] : '';
		$media_width      = ! empty( $attributes['splitMediaWidth'] ) ? (int) $attributes['splitMediaWidth'] : 0;

		if ( $container_bg ) {
			$style_variables[] = '--rb-hero-slider-container-bg:' . esc_attr( $container_bg );
		}
		if ( $container_radius ) {
			$style_variables[] = '--rb-hero-slider-container-radius:' . $container_radius . 'px';
		}
		if ( $accent_color ) {
			$style_variables[] = '--rb-hero-slider-accent:' . esc_attr( $accent_color );
		}
		if ( $media_bg ) {
			$style_variables[] = '--rb-hero-slider-media-bg:' . esc_attr( $media_bg );
		}
		if ( $media_width ) {
			$style_variables[] = '--rb-hero-slider-media-width:' . $media_width . 'px';
		}
	
		if ( isset( $attributes['layout'] ) && 'banner' === $attributes['layout'] ) {
			$style_variables = array_merge( $style_variables, self::banner_variables( $attributes ) );
		}

		if ( 'auto' !== $height_mode ) {
			if ( $height_desktop ) {
				$style_variables[] = '--rb-hero-slider-height-desktop:' . esc_attr( $height_desktop );
			}
			if ( $height_tablet ) {
				$style_variables[] = '--rb-hero-slider-height-tablet:' . esc_attr( $height_tablet );
			}
			if ( $height_mobile ) {
				$style_variables[] = '--rb-hero-slider-height-mobile:' . esc_attr( $height_mobile );
			}
		}
	
		if ( $overlay_gradient ) {
			$style_variables[] = '--rb-hero-slider-overlay-gradient:' . esc_attr( $overlay_gradient );
		} elseif ( $overlay_color ) {
			$style_variables[] = '--rb-hero-slider-overlay-color:' . esc_attr( $overlay_color );
		}
	
		$style_variables[] = '--rb-hero-slider-overlay-opacity:1';
	
		if ( $content_align ) {
			$style_variables[] = '--rb-hero-slider-text-align:' . esc_attr( $content_align );
		}
	
		if ( $heading_color ) {
			$style_variables[] = '--rb-hero-slider-heading-color:' . esc_attr( $heading_color );
		}
	
		if ( $text_color ) {
			$style_variables[] = '--rb-hero-slider-text-color:' . esc_attr( $text_color );
		}
	
		if ( $heading_font_size_desktop ) {
			$style_variables[] = '--rb-hero-slider-heading-font-size:' . $heading_font_size_desktop . $heading_font_size_unit;
			$style_variables[] = '--rb-hero-slider-heading-font-size-desktop:' . $heading_font_size_desktop . $heading_font_size_unit;
		} elseif ( $heading_font_size ) {
			$style_variables[] = '--rb-hero-slider-heading-font-size:' . (int) $heading_font_size . 'px';
		}
	
		if ( $heading_font_size_tablet ) {
			$style_variables[] = '--rb-hero-slider-heading-font-size-tablet:' . $heading_font_size_tablet . $heading_font_size_unit;
		}
	
		if ( $heading_font_size_mobile ) {
			$style_variables[] = '--rb-hero-slider-heading-font-size-mobile:' . $heading_font_size_mobile . $heading_font_size_unit;
		}
	
		if ( $text_font_size_desktop ) {
			$style_variables[] = '--rb-hero-slider-text-font-size:' . $text_font_size_desktop . $text_font_size_unit;
			$style_variables[] = '--rb-hero-slider-text-font-size-desktop:' . $text_font_size_desktop . $text_font_size_unit;
		} elseif ( $text_font_size ) {
			$style_variables[] = '--rb-hero-slider-text-font-size:' . (int) $text_font_size . 'px';
		}
	
		if ( $text_font_size_tablet ) {
			$style_variables[] = '--rb-hero-slider-text-font-size-tablet:' . $text_font_size_tablet . $text_font_size_unit;
		}
	
		if ( $text_font_size_mobile ) {
			$style_variables[] = '--rb-hero-slider-text-font-size-mobile:' . $text_font_size_mobile . $text_font_size_unit;
		}
	
		$heading_lh_css = self::hero_line_height_css( $heading_line_height, $heading_line_height_unit, $heading_lh_set );
		if ( '' !== $heading_lh_css ) {
			$style_variables[] = '--rb-hero-slider-heading-line-height:' . esc_attr( $heading_lh_css );
		}
	
		$text_lh_css = self::hero_line_height_css( $text_line_height, $text_line_height_unit, $text_lh_set );
		if ( '' !== $text_lh_css ) {
			$style_variables[] = '--rb-hero-slider-text-line-height:' . esc_attr( $text_lh_css );
		}
	
		if ( $heading_margin_bottom_desktop ) {
			$style_variables[] = '--rb-hero-slider-heading-margin-bottom:' . $heading_margin_bottom_desktop . $heading_margin_bottom_unit;
			$style_variables[] = '--rb-hero-slider-heading-margin-bottom-desktop:' . $heading_margin_bottom_desktop . $heading_margin_bottom_unit;
		} elseif ( $heading_margin_bottom ) {
			$style_variables[] = '--rb-hero-slider-heading-margin-bottom:' . (int) $heading_margin_bottom . 'px';
		}
	
		if ( $heading_margin_bottom_tablet ) {
			$style_variables[] = '--rb-hero-slider-heading-margin-bottom-tablet:' . $heading_margin_bottom_tablet . $heading_margin_bottom_unit;
		}
	
		if ( $heading_margin_bottom_mobile ) {
			$style_variables[] = '--rb-hero-slider-heading-margin-bottom-mobile:' . $heading_margin_bottom_mobile . $heading_margin_bottom_unit;
		}
	
		if ( $text_margin_bottom_desktop ) {
			$style_variables[] = '--rb-hero-slider-text-margin-bottom:' . $text_margin_bottom_desktop . $text_margin_bottom_unit;
			$style_variables[] = '--rb-hero-slider-text-margin-bottom-desktop:' . $text_margin_bottom_desktop . $text_margin_bottom_unit;
		} elseif ( $text_margin_bottom ) {
			$style_variables[] = '--rb-hero-slider-text-margin-bottom:' . (int) $text_margin_bottom . 'px';
		}
	
		if ( $text_margin_bottom_tablet ) {
			$style_variables[] = '--rb-hero-slider-text-margin-bottom-tablet:' . $text_margin_bottom_tablet . $text_margin_bottom_unit;
		}
	
		if ( $text_margin_bottom_mobile ) {
			$style_variables[] = '--rb-hero-slider-text-margin-bottom-mobile:' . $text_margin_bottom_mobile . $text_margin_bottom_unit;
		}
	
		if ( $content_max_width ) {
			$style_variables[] = '--rb-hero-slider-content-max-width:' . (int) $content_max_width . 'px';
		}
	
		if ( $content_padding_top_desktop ) {
			$style_variables[] = '--rb-hero-slider-content-padding-top-desktop:' . (int) $content_padding_top_desktop . $content_padding_top_unit;
		}
	
		if ( $content_padding_top_tablet ) {
			$style_variables[] = '--rb-hero-slider-content-padding-top-tablet:' . (int) $content_padding_top_tablet . $content_padding_top_unit;
		}
	
		if ( $content_padding_top_mobile ) {
			$style_variables[] = '--rb-hero-slider-content-padding-top-mobile:' . (int) $content_padding_top_mobile . $content_padding_top_unit;
		}
	
		if ( $button_padding_y ) {
			$style_variables[] = '--rb-hero-slider-button-padding-y:' . (int) $button_padding_y . 'px';
		}
	
		if ( $button_padding_x ) {
			$style_variables[] = '--rb-hero-slider-button-padding-x:' . (int) $button_padding_x . 'px';
		}
	
		if ( $button_margin_top ) {
			$style_variables[] = '--rb-hero-slider-button-margin-top:' . (int) $button_margin_top . 'px';
		}
	
		if ( null !== $button_border_radius ) {
			$style_variables[] = '--rb-hero-slider-button-radius:' . (int) $button_border_radius . 'px';
		}
	
		$style_variables[] = '--rb-hero-slider-button-border-size:' . (int) $button_border_width . 'px';
	
		if ( $button_bg_color ) {
			$style_variables[] = '--rb-hero-slider-button-bg:' . esc_attr( $button_bg_color );
		}
	
		if ( $button_bg_color_hover ) {
			$style_variables[] = '--rb-hero-slider-button-bg-hover:' . esc_attr( $button_bg_color_hover );
		}
	
		if ( $button_text_color ) {
			$style_variables[] = '--rb-hero-slider-button-color:' . esc_attr( $button_text_color );
		}
	
		if ( $button_text_color_hover ) {
			$style_variables[] = '--rb-hero-slider-button-color-hover:' . esc_attr( $button_text_color_hover );
		}
	
		if ( $button_border_color ) {
			$style_variables[] = '--rb-hero-slider-button-border-color:' . esc_attr( $button_border_color );
		}
	
		if ( $button_icon_size_desktop ) {
			$style_variables[] = '--rb-hero-slider-button-icon-size-desktop:' . (int) $button_icon_size_desktop . 'px';
		}
	
		if ( $button_icon_size_tablet ) {
			$style_variables[] = '--rb-hero-slider-button-icon-size-tablet:' . (int) $button_icon_size_tablet . 'px';
		}
	
		if ( $button_icon_size_mobile ) {
			$style_variables[] = '--rb-hero-slider-button-icon-size-mobile:' . (int) $button_icon_size_mobile . 'px';
		}
	
		if ( $button_align ) {
			$justify = 'flex-start';
			if ( 'center' === $button_align ) {
				$justify = 'center';
			} elseif ( 'right' === $button_align ) {
				$justify = 'flex-end';
			}
			$style_variables[] = '--rb-hero-slider-button-justify:' . $justify;
		}
	
		$style_value = '';

		if ( ! empty( $style_variables ) ) {
			$style_value = implode( ';', $style_variables );
		}

		$features = Features::declarations( 'rivoblocks/hero-slider', $attributes );
		if ( '' !== $features ) {
			$style_value .= ( '' !== $style_value ? ';' : '' ) . rtrim( $features, ';' );
		}
	
		return $style_value;
	}

	/**
	 * @param float|int|string $value
	 * @param string             $unit
	 * @param bool|null          $explicit_set false = default; true = emit including 0; null = legacy.
	 * @return string
	 */
	private static function hero_line_height_css( $value, $unit, $explicit_set = null ) {
		if ( false === $explicit_set ) {
			return '';
		}
		$v = floatval( $value );
		if ( null === $explicit_set ) {
			if ( $v <= 0 ) {
				return '';
			}
		} elseif ( true === $explicit_set && $v < 0 ) {
			return '';
		}
		$u = strtolower( trim( (string) $unit ) );
		$allowed = array( 'px', 'em', 'rem' );
		if ( in_array( $u, $allowed, true ) ) {
			return (string) $v . $u;
		}
		return (string) $v;
	}

	/**
	 * Banner layout custom properties (spec 11). Emitted only for layout "banner", so the
	 * overlay and split output is unchanged.
	 *
	 * @param array $attributes Block attributes.
	 * @return string[] "name:value" items.
	 */
	public static function banner_variables( $attributes ) {
		$vars = array();

		$scrim    = isset( $attributes['scrimColor'] ) ? SpacingCss::sanitize_background_color( $attributes['scrimColor'] ) : '#ffffff';
		$scrim    = '' !== $scrim ? $scrim : '#ffffff';
		$strength = isset( $attributes['scrimStrength'] ) && is_numeric( $attributes['scrimStrength'] ) ? (float) $attributes['scrimStrength'] : 0.9;
		$strength = max( 0, min( 1, $strength ) );
		$vars[] = '--rb-hero-banner-scrim:' . $scrim;
		// Solid part at full strength, the middle stop at 7/9 of it (0.9 → 0.7), fading out by 58%.
		$vars[] = '--rb-hero-banner-scrim-a:color-mix(in srgb, ' . $scrim . ' ' . self::pct( $strength ) . ', transparent)';
		$vars[] = '--rb-hero-banner-scrim-b:color-mix(in srgb, ' . $scrim . ' ' . self::pct( $strength * 7 / 9 ) . ', transparent)';

		$offset = isset( $attributes['bannerEndOffset'] ) ? trim( (string) $attributes['bannerEndOffset'] ) : '50%';
		if ( preg_match( '/^\d+(\.\d+)?(%|px|rem|em|vw)$/', $offset ) ) {
			$vars[] = '--rb-hero-banner-end-offset:' . $offset;
		}

		$px = array(
			'bannerHeadingMaxWidth'      => 'heading-max',
			'bannerTextMaxWidth'         => 'text-max',
			'bannerPaddingBottomDesktop' => 'pad-bottom',
		);
		foreach ( $px as $key => $name ) {
			if ( ! empty( $attributes[ $key ] ) && (float) $attributes[ $key ] > 0 ) {
				$vars[] = '--rb-hero-banner-' . $name . ':' . (float) $attributes[ $key ] . 'px';
			}
		}

		$always = array(
			'bannerPaddingBottomMobile' => array( 'pad-bottom-mobile', 24 ),
			'bannerPaddingTopMobile'    => array( 'pad-top-mobile', 32 ),
			'mobileImageHeight'         => array( 'mobile-img-h', 240 ),
			'controlsOffsetY'           => array( 'controls-offset', 24 ),
		);
		foreach ( $always as $key => $cfg ) {
			$v      = isset( $attributes[ $key ] ) && is_numeric( $attributes[ $key ] ) ? max( 0, (float) $attributes[ $key ] ) : $cfg[1];
			$vars[] = '--rb-hero-banner-' . $cfg[0] . ':' . $v . 'px';
		}

		$dot = isset( $attributes['dotColor'] ) ? SpacingCss::sanitize_background_color( $attributes['dotColor'] ) : '';
		if ( '' !== $dot ) {
			$vars[] = '--rb-hero-banner-dot-color:' . $dot;
		}

		if ( ! empty( $attributes['dotSkew'] ) && is_numeric( $attributes['dotSkew'] ) ) {
			$vars[] = '--rb-hero-banner-dot-skew:' . max( -45, min( 45, (float) $attributes['dotSkew'] ) ) . 'deg';
		}

		return $vars;
	}

	/**
	 * @param float $fraction 0–1.
	 * @return string e.g. "70%".
	 */
	private static function pct( $fraction ) {
		return rtrim( rtrim( number_format( $fraction * 100, 2, '.', '' ), '0' ), '.' ) . '%';
	}
}
