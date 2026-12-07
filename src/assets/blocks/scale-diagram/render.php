<?php
/**
 * Scale Diagram block (spec 13): server-side render.
 *
 * Draws every item in one SVG whose user units are the items' own unit, so the scale is
 * shared by construction. All spacing, fonts and ticks are proportional to the largest
 * width (base 12000 units), so the drawing looks the same whatever the unit.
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

$rb_sd_unit = isset( $attributes['unit'] ) && in_array( $attributes['unit'], array( 'mm', 'cm', 'm', 'in' ), true ) ? $attributes['unit'] : 'mm';

$rb_sd_num   = static function ( $n ) {
	return rtrim( rtrim( number_format( (float) $n, 2, '.', '' ), '0' ), '.' );
};
$rb_sd_items = array();
foreach ( isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array() as $rb_sd_raw ) {
	$rb_sd_w = isset( $rb_sd_raw['width'] ) ? (float) $rb_sd_raw['width'] : 0;
	$rb_sd_h = isset( $rb_sd_raw['height'] ) ? (float) $rb_sd_raw['height'] : 0;
	if ( $rb_sd_w <= 0 || $rb_sd_h <= 0 ) {
		continue;
	}
	$rb_sd_items[] = array(
		'w'     => $rb_sd_w,
		'h'     => $rb_sd_h,
		'label' => isset( $rb_sd_raw['label'] ) && '' !== trim( (string) $rb_sd_raw['label'] ) ? (string) $rb_sd_raw['label'] : $rb_sd_num( $rb_sd_w ) . ' × ' . $rb_sd_num( $rb_sd_h ),
		'note'  => isset( $rb_sd_raw['note'] ) ? (string) $rb_sd_raw['note'] : '',
		'group' => isset( $rb_sd_raw['group'] ) ? (string) $rb_sd_raw['group'] : '',
		'pos'   => isset( $rb_sd_raw['labelPosition'] ) && in_array( $rb_sd_raw['labelPosition'], array( 'end', 'below', 'none' ), true ) ? $rb_sd_raw['labelPosition'] : 'end',
	);
}

if ( ! $rb_sd_items ) {
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		echo '<p>' . esc_html__( 'Scale Diagram: add at least one item with a width and a height.', 'rivoblocks' ) . '</p>';
	}
	return;
}

$rb_sd_count = count( $rb_sd_items );
$rb_sd_sel   = isset( $attributes['highlight'] ) ? (int) $attributes['highlight'] : 0;
if ( $rb_sd_sel >= $rb_sd_count ) {
	$rb_sd_sel = -1;
}

// Area readout: m² for metric units, ft² for inches.
$rb_sd_area_div  = array(
	'mm' => 1000000,
	'cm' => 10000,
	'm'  => 1,
	'in' => 144,
);
$rb_sd_area_unit = 'in' === $rb_sd_unit ? 'ft²' : 'm²';
$rb_sd_decimals  = isset( $attributes['areaDecimals'] ) ? max( 0, min( 3, (int) $attributes['areaDecimals'] ) ) : 1;
$rb_sd_template  = isset( $attributes['readoutTemplate'] ) ? (string) $attributes['readoutTemplate'] : '{area} {areaUnit}';
foreach ( $rb_sd_items as $rb_sd_i => $rb_sd_item ) {
	$rb_sd_area                           = round( $rb_sd_item['w'] * $rb_sd_item['h'] / $rb_sd_area_div[ $rb_sd_unit ], $rb_sd_decimals );
	$rb_sd_items[ $rb_sd_i ]['readout']   = $rb_sd_item['label'] . ' ' . $rb_sd_unit;
	$rb_sd_items[ $rb_sd_i ]['readout2']  = '' !== $rb_sd_item['note']
		? $rb_sd_item['note']
		: strtr(
			$rb_sd_template,
			array(
				'{area}'     => number_format_i18n( $rb_sd_area, $rb_sd_decimals ),
				'{areaUnit}' => $rb_sd_area_unit,
				'{unit}'     => $rb_sd_unit,
			)
		);
}

$rb_sd_arr   = isset( $attributes['arrangement'] ) && 'row' === $attributes['arrangement'] ? 'row' : 'nested';
$rb_sd_ruler = ! array_key_exists( 'showRuler', $attributes ) || ! empty( $attributes['showRuler'] );
$rb_sd_ro_on = ! array_key_exists( 'showReadout', $attributes ) || ! empty( $attributes['showReadout'] );

// Layout in item units. Base proportions come from a 12000-wide drawing.
$rb_sd_max_w = max( wp_list_pluck( $rb_sd_items, 'w' ) );
$rb_sd_max_h = max( wp_list_pluck( $rb_sd_items, 'h' ) );
$rb_sd_rects = array();
$rb_sd_texts = array();
$rb_sd_ro_at = null;

if ( 'row' === $rb_sd_arr ) {
	$rb_sd_gap   = 0.02 * $rb_sd_max_w;
	$rb_sd_total = array_sum( wp_list_pluck( $rb_sd_items, 'w' ) ) + $rb_sd_gap * ( $rb_sd_count - 1 );
	$rb_sd_f     = $rb_sd_total / 12000;
	$rb_sd_top   = $rb_sd_ruler ? 300 * $rb_sd_f : 0;
	$rb_sd_x     = 0;
	foreach ( $rb_sd_items as $rb_sd_i => $rb_sd_item ) {
		$rb_sd_rects[] = array( $rb_sd_i, $rb_sd_x, $rb_sd_top + $rb_sd_max_h - $rb_sd_item['h'], $rb_sd_item['w'], $rb_sd_item['h'] );
		if ( 'none' !== $rb_sd_item['pos'] ) {
			$rb_sd_texts[] = array( $rb_sd_x + $rb_sd_item['w'] / 2, $rb_sd_top + $rb_sd_max_h + 330 * $rb_sd_f, 'middle', $rb_sd_item['label'] );
		}
		$rb_sd_x += $rb_sd_item['w'] + $rb_sd_gap;
	}
	$rb_sd_span   = $rb_sd_total;
	$rb_sd_bottom = $rb_sd_top + $rb_sd_max_h + ( $rb_sd_texts ? 330 * $rb_sd_f : 0 );
} else {
	$rb_sd_f   = $rb_sd_max_w / 12000;
	$rb_sd_top = $rb_sd_ruler ? 300 * $rb_sd_f : 0;
	// Groups in order of first appearance; each one is a nested cluster, stacked downwards.
	$rb_sd_groups = array();
	foreach ( $rb_sd_items as $rb_sd_i => $rb_sd_item ) {
		$rb_sd_groups[ $rb_sd_item['group'] ][] = $rb_sd_i;
	}
	$rb_sd_y      = $rb_sd_top;
	$rb_sd_slots  = array();
	foreach ( $rb_sd_groups as $rb_sd_members ) {
		$rb_sd_gw = 0;
		$rb_sd_gh = 0;
		foreach ( $rb_sd_members as $rb_sd_i ) {
			$rb_sd_gw = max( $rb_sd_gw, $rb_sd_items[ $rb_sd_i ]['w'] );
			$rb_sd_gh = max( $rb_sd_gh, $rb_sd_items[ $rb_sd_i ]['h'] );
		}
		// Largest area first, so smaller boxes are drawn on top.
		usort(
			$rb_sd_members,
			static function ( $a, $b ) use ( $rb_sd_items ) {
				return ( $rb_sd_items[ $b ]['w'] * $rb_sd_items[ $b ]['h'] ) <=> ( $rb_sd_items[ $a ]['w'] * $rb_sd_items[ $a ]['h'] );
			}
		);
		foreach ( $rb_sd_members as $rb_sd_i ) {
			$rb_sd_item    = $rb_sd_items[ $rb_sd_i ];
			$rb_sd_rects[] = array( $rb_sd_i, 0, $rb_sd_y, $rb_sd_item['w'], $rb_sd_item['h'] );
			if ( 'end' === $rb_sd_item['pos'] ) {
				$rb_sd_texts[] = array( $rb_sd_item['w'] + 180 * $rb_sd_f, $rb_sd_y + $rb_sd_item['h'] / 2 + 100 * $rb_sd_f, 'start', $rb_sd_item['label'] );
			} elseif ( 'below' === $rb_sd_item['pos'] ) {
				$rb_sd_texts[] = array( $rb_sd_item['w'] - 180 * $rb_sd_f, $rb_sd_y + $rb_sd_item['h'] + 230 * $rb_sd_f, 'end', $rb_sd_item['label'] );
			}
		}
		$rb_sd_slots[] = array( $rb_sd_gw, $rb_sd_y, $rb_sd_gh );
		$rb_sd_y      += $rb_sd_gh + 500 * $rb_sd_f;
	}
	$rb_sd_span   = $rb_sd_max_w;
	$rb_sd_bottom = $rb_sd_y - 500 * $rb_sd_f;
	// Readout: beside the narrowest cluster, when at least 40% of the width is free.
	if ( $rb_sd_ro_on ) {
		usort(
			$rb_sd_slots,
			static function ( $a, $b ) {
				return $a[0] <=> $b[0];
			}
		);
		if ( $rb_sd_max_w - $rb_sd_slots[0][0] >= 0.4 * $rb_sd_max_w ) {
			$rb_sd_ro_at = array( $rb_sd_slots[0][0] + 1200 * $rb_sd_f, $rb_sd_slots[0][1] + $rb_sd_slots[0][2] / 2 );
		}
	}
}

// Paint the selected box last, so the outlines of the boxes nested over it don't cover its own.
usort(
	$rb_sd_rects,
	static function ( $a, $b ) use ( $rb_sd_sel ) {
		return (int) ( $a[0] === $rb_sd_sel ) <=> (int) ( $b[0] === $rb_sd_sel );
	}
);

$rb_sd_vb_y = $rb_sd_ruler ? -560 * $rb_sd_f : -120 * $rb_sd_f;
$rb_sd_vb   = array( -120 * $rb_sd_f, $rb_sd_vb_y, $rb_sd_span + 260 * $rb_sd_f, $rb_sd_bottom + 100 * $rb_sd_f - $rb_sd_vb_y );
$rb_sd_n    = $rb_sd_num;

// Ruler: minor tick every step, major (taller, labelled) every rulerMajorEvery steps.
$rb_sd_ruler_svg = '';
if ( $rb_sd_ruler ) {
	$rb_sd_step  = isset( $attributes['rulerStep'] ) && (float) $attributes['rulerStep'] > 0 ? (float) $attributes['rulerStep'] : 1000;
	$rb_sd_every = isset( $attributes['rulerMajorEvery'] ) ? max( 1, (int) $attributes['rulerMajorEvery'] ) : 2;
	$rb_sd_div   = isset( $attributes['rulerDivisor'] ) && (float) $attributes['rulerDivisor'] > 0 ? (float) $attributes['rulerDivisor'] : 1;
	$rb_sd_runit = isset( $attributes['rulerUnit'] ) ? (string) $attributes['rulerUnit'] : '';
	$rb_sd_steps = (int) floor( $rb_sd_span / $rb_sd_step + 1e-9 );
	if ( $rb_sd_steps > 200 ) {
		$rb_sd_steps = 0; // A step far too small for the drawing: skip the ticks.
	}
	$rb_sd_len        = $rb_sd_steps * $rb_sd_step;
	$rb_sd_ruler_svg .= '<line class="rb-scale__tick" x1="0" y1="0" x2="' . $rb_sd_n( $rb_sd_len ) . '" y2="0"/>';
	for ( $rb_sd_k = 0; $rb_sd_k <= $rb_sd_steps; $rb_sd_k++ ) {
		$rb_sd_major      = 0 === $rb_sd_k % $rb_sd_every;
		$rb_sd_tx         = $rb_sd_k * $rb_sd_step;
		$rb_sd_ruler_svg .= '<line class="rb-scale__tick" x1="' . $rb_sd_n( $rb_sd_tx ) . '" y1="0" x2="' . $rb_sd_n( $rb_sd_tx ) . '" y2="' . $rb_sd_n( ( $rb_sd_major ? -160 : -90 ) * $rb_sd_f ) . '"/>';
	}
	for ( $rb_sd_k = 0; $rb_sd_k <= $rb_sd_steps; $rb_sd_k += $rb_sd_every ) {
		$rb_sd_tx         = $rb_sd_k * $rb_sd_step;
		$rb_sd_anchor     = 0 === $rb_sd_k ? 'start' : ( $rb_sd_k === $rb_sd_steps ? 'end' : 'middle' );
		$rb_sd_ruler_svg .= '<text class="rb-scale__ruler-label" x="' . $rb_sd_n( $rb_sd_tx ) . '" y="' . $rb_sd_n( -260 * $rb_sd_f ) . '" font-size="' . $rb_sd_n( 190 * $rb_sd_f ) . '" text-anchor="' . $rb_sd_anchor . '">' . esc_html( trim( $rb_sd_n( $rb_sd_tx / $rb_sd_div ) . ' ' . $rb_sd_runit ) ) . '</text>';
	}
}

$rb_sd_selectable = ( ! array_key_exists( 'selectable', $attributes ) || ! empty( $attributes['selectable'] ) ) && $rb_sd_count > 1;
$rb_sd_cur        = $rb_sd_sel >= 0 ? $rb_sd_items[ $rb_sd_sel ] : null;

$rb_sd_aria = isset( $attributes['ariaLabel'] ) && '' !== trim( (string) $attributes['ariaLabel'] )
	? (string) $attributes['ariaLabel']
	: __( 'Sizes drawn to one scale', 'rivoblocks' );
$rb_sd_desc = implode( ', ', array_map( static function ( $it ) use ( $rb_sd_unit ) {
	return $it['label'] . ' ' . $rb_sd_unit;
}, $rb_sd_items ) );

// Style variables: colours (sanitised) and the optional height cap.
$rb_sd_vars = array();
foreach ( array(
	'lineColor'      => 'line',
	'highlightColor' => 'on',
	'highlightFill'  => 'on-fill',
	'textColor'      => 'text',
	'readoutColor'   => 'readout',
) as $rb_sd_attr => $rb_sd_name ) {
	$rb_sd_color = isset( $attributes[ $rb_sd_attr ] ) ? SpacingCss::sanitize_background_color( $attributes[ $rb_sd_attr ] ) : '';
	if ( '' !== $rb_sd_color ) {
		$rb_sd_vars[] = '--rb-scale-' . $rb_sd_name . ':' . $rb_sd_color;
	}
}
if ( ! empty( $attributes['maxHeight'] ) && (int) $attributes['maxHeight'] > 0 ) {
	$rb_sd_vars[] = '--rb-scale-max-h:' . (int) $attributes['maxHeight'] . 'px';
}
$rb_sd_style = implode( ';', $rb_sd_vars );
$rb_sd_feat  = Features::declarations( 'rivoblocks/scale-diagram', $attributes );
if ( '' !== $rb_sd_feat ) {
	$rb_sd_style .= ( '' !== $rb_sd_style ? ';' : '' ) . rtrim( $rb_sd_feat, ';' );
}
$rb_sd_style = SpacingCss::append_core_style_attribute_to_inline( $rb_sd_style, $attributes );

$rb_sd_class  = 'rb-scale' . ( $rb_sd_ro_at ? ' rb-scale--ro-in-svg' : '' );
$rb_sd_class .= ' ' . InstanceCss::wrapper_class_string( 'rivoblocks/scale-diagram', $attributes );
$rb_sd_class .= SpacingCss::classnames_suffix_from_core_style_attribute( $attributes );
$rb_sd_wrap   = array( 'class' => trim( $rb_sd_class ) );
if ( '' !== $rb_sd_style ) {
	$rb_sd_wrap['style'] = $rb_sd_style;
}

$rb_sd_btn_class = '';
if ( ! empty( $attributes['buttonClassName'] ) && is_string( $attributes['buttonClassName'] ) ) {
	$rb_sd_btn_class = implode( ' ', array_filter( array_map( 'sanitize_html_class', preg_split( '/\s+/', trim( $attributes['buttonClassName'] ) ) ) ) );
}
$rb_sd_uid = wp_unique_id( 'rb-scale-' );
?>
<figure <?php echo get_block_wrapper_attributes( $rb_sd_wrap ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<svg class="rb-scale__svg" viewBox="<?php echo esc_attr( implode( ' ', array_map( $rb_sd_n, $rb_sd_vb ) ) ); ?>" role="img" aria-labelledby="<?php echo esc_attr( $rb_sd_uid ); ?>-t <?php echo esc_attr( $rb_sd_uid ); ?>-d">
		<title id="<?php echo esc_attr( $rb_sd_uid ); ?>-t"><?php echo esc_html( $rb_sd_aria ); ?></title>
		<desc id="<?php echo esc_attr( $rb_sd_uid ); ?>-d"><?php echo esc_html( $rb_sd_desc ); ?></desc>
		<?php echo $rb_sd_ruler_svg; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from numbers and esc_html() above. ?>
		<?php foreach ( $rb_sd_rects as $rb_sd_r ) : ?>
			<rect class="rb-scale__box<?php echo $rb_sd_r[0] === $rb_sd_sel ? ' is-on' : ''; ?>" data-index="<?php echo (int) $rb_sd_r[0]; ?>" x="<?php echo esc_attr( $rb_sd_n( $rb_sd_r[1] ) ); ?>" y="<?php echo esc_attr( $rb_sd_n( $rb_sd_r[2] ) ); ?>" width="<?php echo esc_attr( $rb_sd_n( $rb_sd_r[3] ) ); ?>" height="<?php echo esc_attr( $rb_sd_n( $rb_sd_r[4] ) ); ?>"/>
		<?php endforeach; ?>
		<?php foreach ( $rb_sd_texts as $rb_sd_t ) : ?>
			<text class="rb-scale__label" x="<?php echo esc_attr( $rb_sd_n( $rb_sd_t[0] ) ); ?>" y="<?php echo esc_attr( $rb_sd_n( $rb_sd_t[1] ) ); ?>" font-size="<?php echo esc_attr( $rb_sd_n( 200 * $rb_sd_f ) ); ?>"<?php echo 'start' !== $rb_sd_t[2] ? ' text-anchor="' . esc_attr( $rb_sd_t[2] ) . '"' : ''; ?>><?php echo esc_html( $rb_sd_t[3] ); ?></text>
		<?php endforeach; ?>
		<?php if ( $rb_sd_ro_at && $rb_sd_cur ) : ?>
			<text class="rb-scale__ro" x="<?php echo esc_attr( $rb_sd_n( $rb_sd_ro_at[0] ) ); ?>" y="<?php echo esc_attr( $rb_sd_n( $rb_sd_ro_at[1] ) ); ?>" font-size="<?php echo esc_attr( $rb_sd_n( 700 * $rb_sd_f ) ); ?>" aria-hidden="true"><?php echo esc_html( $rb_sd_cur['readout'] ); ?></text>
			<text class="rb-scale__ro-sub" x="<?php echo esc_attr( $rb_sd_n( $rb_sd_ro_at[0] ) ); ?>" y="<?php echo esc_attr( $rb_sd_n( $rb_sd_ro_at[1] + 580 * $rb_sd_f ) ); ?>" font-size="<?php echo esc_attr( $rb_sd_n( 240 * $rb_sd_f ) ); ?>" aria-hidden="true"><?php echo esc_html( $rb_sd_cur['readout2'] ); ?></text>
		<?php endif; ?>
	</svg>
	<?php if ( $rb_sd_ro_on && $rb_sd_cur ) : ?>
		<p class="rb-scale__readout" role="status" aria-live="polite"><b><?php echo esc_html( $rb_sd_cur['readout'] ); ?></b> <span><?php echo esc_html( $rb_sd_cur['readout2'] ); ?></span></p>
	<?php endif; ?>
	<?php if ( $rb_sd_selectable ) : ?>
		<div class="rb-scale__legend" role="group" aria-label="<?php echo esc_attr( '' !== ( $attributes['legendLabel'] ?? '' ) ? $attributes['legendLabel'] : __( 'Choose a size', 'rivoblocks' ) ); ?>">
			<?php if ( ! empty( $attributes['legendLabel'] ) ) : ?>
				<span class="rb-scale__legend-label" aria-hidden="true"><?php echo esc_html( $attributes['legendLabel'] ); ?></span>
			<?php endif; ?>
			<?php foreach ( $rb_sd_items as $rb_sd_i => $rb_sd_item ) : ?>
				<button type="button" class="rb-scale__pick<?php echo $rb_sd_btn_class ? ' ' . esc_attr( $rb_sd_btn_class ) : ''; ?><?php echo $rb_sd_i === $rb_sd_sel ? ' is-on' : ''; ?>" data-index="<?php echo (int) $rb_sd_i; ?>" data-readout="<?php echo esc_attr( $rb_sd_item['readout'] ); ?>" data-readout2="<?php echo esc_attr( $rb_sd_item['readout2'] ); ?>" aria-pressed="<?php echo $rb_sd_i === $rb_sd_sel ? 'true' : 'false'; ?>"><?php echo esc_html( $rb_sd_item['label'] ); ?></button>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
	<table class="rb-scale__table screen-reader-text">
		<thead><tr><th scope="col"><?php esc_html_e( 'Size', 'rivoblocks' ); ?></th><th scope="col"><?php echo esc_html( sprintf( /* translators: %s: unit */ __( 'Width (%s)', 'rivoblocks' ), $rb_sd_unit ) ); ?></th><th scope="col"><?php echo esc_html( sprintf( /* translators: %s: unit */ __( 'Height (%s)', 'rivoblocks' ), $rb_sd_unit ) ); ?></th></tr></thead>
		<tbody>
			<?php foreach ( $rb_sd_items as $rb_sd_item ) : ?>
				<tr><th scope="row"><?php echo esc_html( $rb_sd_item['label'] ); ?></th><td><?php echo esc_html( $rb_sd_n( $rb_sd_item['w'] ) ); ?></td><td><?php echo esc_html( $rb_sd_n( $rb_sd_item['h'] ) ); ?></td></tr>
			<?php endforeach; ?>
		</tbody>
	</table>
	<?php if ( ! empty( $attributes['caption'] ) ) : ?>
		<figcaption class="rb-scale__caption"><?php echo wp_kses_post( $attributes['caption'] ); ?></figcaption>
	<?php endif; ?>
</figure>
