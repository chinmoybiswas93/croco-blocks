<?php
/**
 * Shared block.json attribute definitions for Advanced tab responsive spacing.
 *
 * @package RivoBlocks
 */

namespace RivoBlocks\BlockSupport;

class AdvancedSpacingAttributes {

	/**
	 * Attribute map matching advancedAttributes.js / former block.json entries.
	 *
	 * @return array<string, array{type: string, default: string|bool}>
	 */
	public static function get_block_attributes() {
		return array(
			'rbPaddingTop'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingRight'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingBottom'      => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingLeft'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingTopTablet'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingTopMobile'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingRightTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingRightMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingBottomTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingBottomMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingLeftTablet'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingLeftMobile'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbPaddingUnit'        => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbPaddingLinked'      => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbMarginTop'          => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginRight'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginBottom'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginLeft'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginTopTablet'    => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginTopMobile'    => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginRightTablet'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginRightMobile'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginBottomTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginBottomMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginLeftTablet'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginLeftMobile'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbMarginUnit'         => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbMarginLinked'       => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbAdvancedBackgroundColor' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderStyle'             => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderTop'               => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRight'             => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderBottom'            => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderLeft'              => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderTopTablet'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderTopMobile'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRightTablet'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRightMobile'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderBottomTablet'      => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderBottomMobile'      => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderLeftTablet'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderLeftMobile'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderUnit'              => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbBorderLinked'            => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbBorderColor'             => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverStyle'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverTop'          => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverRight'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverBottom'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverLeft'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverTopTablet'    => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverTopMobile'    => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverRightTablet'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverRightMobile'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverBottomTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverBottomMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverLeftTablet'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverLeftMobile'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderHoverUnit'         => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbBorderHoverLinked'       => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbBorderHoverColor'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusTop'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusRight'       => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusBottom'      => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusLeft'        => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusTopTablet'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusTopMobile'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusRightTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusRightMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusBottomTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusBottomMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusLeftTablet'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusLeftMobile'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusUnit'        => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbBorderRadiusLinked'      => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbBorderRadiusHoverTop'    => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverRight'  => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverBottom' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverLeft'   => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverTopTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverTopMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverRightTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverRightMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverBottomTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverBottomMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverLeftTablet' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverLeftMobile' => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbBorderRadiusHoverUnit'   => array(
				'type'    => 'string',
				'default' => 'px',
			),
			'rbBorderRadiusHoverLinked' => array(
				'type'    => 'boolean',
				'default' => false,
			),
			'rbInstanceKey'             => array(
				'type'    => 'string',
				'default' => '',
			),
		);
	}
}
