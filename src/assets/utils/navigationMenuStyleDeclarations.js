/**
 * Mirrors NavigationMenuStyleDeclarations::declarations (PHP).
 *
 * @param {Object} attributes
 * @return {string}
 */
import { buildAdvancedTabDeclarationsString } from './rivoInstanceCssAdvanced';

function navAlignmentToJustify( alignment ) {
	switch ( alignment ) {
		case 'center':
			return 'center';
		case 'right':
			return 'flex-end';
		case 'left':
		default:
			return 'flex-start';
	}
}

function sanitizeMenuItemFontSizeUnit( unit ) {
	const u = String( unit || 'px' ).toLowerCase().trim();
	return [ 'px', 'rem', 'em', '%' ].includes( u ) ? u : 'px';
}

function fontSizeFromNumber( n, unit ) {
	const v = parseFloat( String( n ), 10 );
	if ( ! Number.isFinite( v ) || v <= 0 ) {
		return '';
	}
	return `${ v }${ sanitizeMenuItemFontSizeUnit( unit ) }`;
}

function menuItemFontSizesFromAttributes( attrs ) {
	const u = sanitizeMenuItemFontSizeUnit( attrs.menuItemFontSizeUnit );
	const d = attrs.menuItemFontSizeDesktop ?? 0;
	const t = attrs.menuItemFontSizeTablet ?? 0;
	const m = attrs.menuItemFontSizeMobile ?? 0;
	const legacy = ( attrs.menuItemFontSize || '' ).trim().replace( /\s+/g, '' );
	const dNum = parseFloat( String( d ), 10 );
	if ( ( ! Number.isFinite( dNum ) || dNum <= 0 ) && legacy ) {
		return {
			desktop: legacy,
			tablet: '',
			mobile: '',
		};
	}
	return {
		desktop: fontSizeFromNumber( d, u ),
		tablet: fontSizeFromNumber( t, u ),
		mobile: fontSizeFromNumber( m, u ),
	};
}

/**
 * @param {number|string|undefined} value
 * @param {string|undefined}        unit
 * @param {boolean|undefined}       explicitSet false = theme default; true = emit value including 0; undefined = legacy (same as before explicit Set attr).
 */
function menuItemLineHeightCss( value, unit, explicitSet ) {
	if ( explicitSet === false ) {
		return '';
	}
	const v = parseFloat( String( value ), 10 );
	if ( ! Number.isFinite( v ) ) {
		return '';
	}
	if ( explicitSet === undefined ) {
		if ( v <= 0 ) {
			return '';
		}
	} else if ( explicitSet === true && v < 0 ) {
		return '';
	}
	let u = String( unit || '' ).toLowerCase().trim();
	if ( ! [ '', 'px', 'em', 'rem' ].includes( u ) ) {
		u = '';
	}
	if ( u === '' ) {
		return String( v );
	}
	return `${ v }${ u }`;
}

function sanitizeMenuItemLetterSpacingLoose( raw ) {
	if ( ! raw || typeof raw !== 'string' ) {
		return '';
	}
	const value = raw.trim();
	if ( value === '' ) {
		return '';
	}
	const lower = value.toLowerCase();
	if ( [ 'normal', 'inherit', 'initial', 'unset' ].includes( lower ) ) {
		return lower;
	}
	const compact = value.replace( /\s+/g, '' );
	if ( /^-?[\d.]+\s*(px|rem|em|%)$/i.test( compact ) ) {
		return compact;
	}
	return '';
}

function menuItemLetterSpacingMerged( attrs ) {
	const legacy = ( attrs.menuItemLetterSpacing || '' ).trim();
	const val = parseFloat( String( attrs.menuItemLetterSpacingValue ?? 0 ), 10 );
	let u = String( attrs.menuItemLetterSpacingUnit || 'em' ).toLowerCase().trim();
	if ( ! [ 'px', 'em', 'rem', '%' ].includes( u ) ) {
		u = 'em';
	}
	const hasExplicit = Object.prototype.hasOwnProperty.call(
		attrs,
		'menuItemLetterSpacingSet'
	);
	if ( hasExplicit ) {
		if ( attrs.menuItemLetterSpacingSet === false ) {
			return legacy
				? sanitizeMenuItemLetterSpacingLoose( legacy )
				: '';
		}
		if ( attrs.menuItemLetterSpacingSet === true ) {
			if ( ! Number.isFinite( val ) ) {
				return '';
			}
			return sanitizeMenuItemLetterSpacingLoose( `${ val }${ u }` );
		}
	}
	if ( Number.isFinite( val ) && val !== 0 ) {
		return sanitizeMenuItemLetterSpacingLoose( `${ val }${ u }` );
	}
	if ( legacy ) {
		return sanitizeMenuItemLetterSpacingLoose( legacy );
	}
	return '';
}

/**
 * @param {Object} a
 * @return {string}
 */
export function buildNavigationMenuStyleDeclarationsString( a ) {
	const item_spacing = a.itemSpacing || '20px';

	const allowed = [ 'left', 'center', 'right' ];

	let alignment_desktop = a.alignmentDesktop || 'left';
	if ( ! allowed.includes( alignment_desktop ) ) {
		alignment_desktop = 'left';
	}

	let alignment_tablet = a.alignmentTablet || '';
	if ( alignment_tablet && ! allowed.includes( alignment_tablet ) ) {
		alignment_tablet = '';
	}

	let alignment_mobile = a.alignmentMobile || '';
	if ( alignment_mobile && ! allowed.includes( alignment_mobile ) ) {
		alignment_mobile = '';
	}

	const justify_desktop = navAlignmentToJustify( alignment_desktop );
	const justify_tablet = alignment_tablet
		? navAlignmentToJustify( alignment_tablet )
		: '';
	const justify_mobile = alignment_mobile
		? navAlignmentToJustify( alignment_mobile )
		: '';

	const submenu_text_color = a.submenuTextColor || '';
	const submenu_text_hover_color = a.submenuTextHoverColor || '';

	const mobile_menu_text_color = a.mobileMenuTextColor || '#ffffff';
	const mobile_menu_hover_text_color = a.mobileMenuHoverTextColor || '';
	const mobile_submenu_text_color = a.mobileSubmenuTextColor || '#ffffff';
	const mobile_submenu_hover_text_color = a.mobileSubmenuHoverTextColor || '';

	let submenu_text_alignment = a.submenuTextAlignment || 'left';
	if ( ! allowed.includes( submenu_text_alignment ) ) {
		submenu_text_alignment = 'left';
	}

	let submenu_offset_top = a.submenuOffsetTop ?? '0px';
	if ( submenu_offset_top === '' ) {
		submenu_offset_top = '0px';
	}

	const submenu_hover_bg = a.submenuHoverBackgroundColor || '';

	let submenu_item_padding = a.submenuItemPadding ?? '0.4rem 1rem';
	if ( submenu_item_padding === '' ) {
		submenu_item_padding = '0';
	}

	let menu_item_padding = a.menuItemPadding ?? '0px';
	if ( menu_item_padding === '' ) {
		menu_item_padding = '0';
	}

	let menu_item_padding_vertical = a.menuItemPaddingVertical ?? '0px';
	if ( menu_item_padding_vertical === '' ) {
		menu_item_padding_vertical = '0';
	}

	const toggle_icon_color = a.toggleIconColor || '';
	const toggle_icon_size = a.toggleIconSize ?? '18px';
	const toggle_icon_padding = a.toggleIconPadding ?? '0px';

	const offcanvas_width = a.offcanvasWidth || '90vw';

	const offcanvas_background_color = a.offcanvasBackgroundColor ?? '';

	let offcanvas_menu_item_padding_horizontal =
		a.offcanvasMenuItemPaddingHorizontal ?? '0px';
	if ( offcanvas_menu_item_padding_horizontal === '' ) {
		offcanvas_menu_item_padding_horizontal = '0px';
	}

	let offcanvas_menu_item_padding_vertical =
		a.offcanvasMenuItemPaddingVertical ?? '0px';
	if ( offcanvas_menu_item_padding_vertical === '' ) {
		offcanvas_menu_item_padding_vertical = '0px';
	}

	const show_dropdown_indicator = !! a.showDropdownIndicator;
	let dropdown_indicator_gap = a.dropdownIndicatorGap ?? '8px';
	if ( dropdown_indicator_gap === '' ) {
		dropdown_indicator_gap = '8px';
	}
	let dropdown_indicator_size = a.dropdownIndicatorSize ?? '12px';
	if ( dropdown_indicator_size === '' ) {
		dropdown_indicator_size = '12px';
	}

	let style = `--rb-navigation-gap:${ String( item_spacing ) };`;
	style += `--rb-navigation-justify-desktop:${ String( justify_desktop ) };`;

	if ( justify_tablet ) {
		style += `--rb-navigation-justify-tablet:${ String( justify_tablet ) };`;
	}

	if ( justify_mobile ) {
		style += `--rb-navigation-justify-mobile:${ String( justify_mobile ) };`;
	}

	if ( submenu_text_color ) {
		style += `--rb-navigation-submenu-text-color:${ String( submenu_text_color ) };`;
	}

	if ( submenu_text_hover_color ) {
		style += `--rb-navigation-submenu-text-hover-color:${ String( submenu_text_hover_color ) };`;
	}

	if ( submenu_text_alignment ) {
		style += `--rb-navigation-submenu-text-align:${ String( submenu_text_alignment ) };`;
	}

	if ( submenu_offset_top ) {
		style += `--rb-navigation-submenu-offset-top:${ String( submenu_offset_top ) };`;
	}

	if ( submenu_hover_bg ) {
		style += `--rb-navigation-submenu-hover-bg:${ String( submenu_hover_bg ) };`;
	}

	if ( submenu_item_padding ) {
		style += `--rb-navigation-submenu-item-padding:${ String( submenu_item_padding ) };`;
	}

	if ( menu_item_padding ) {
		style += `--rb-navigation-menu-item-padding-horizontal:${ String( menu_item_padding ) };`;
	}

	if ( menu_item_padding_vertical ) {
		style += `--rb-navigation-menu-item-padding-vertical:${ String( menu_item_padding_vertical ) };`;
	}

	const menu_item_text_color = a.menuItemTextColor || '';
	const menu_item_text_hover_color = a.menuItemTextHoverColor || '';
	const menu_item_font_weight = a.menuItemFontWeight || '';
	const menu_item_font_sizes = menuItemFontSizesFromAttributes( a );
	const menu_item_line_height = menuItemLineHeightCss(
		a.menuItemLineHeight,
		a.menuItemLineHeightUnit,
		Object.prototype.hasOwnProperty.call( a, 'menuItemLineHeightSet' )
			? a.menuItemLineHeightSet
			: undefined
	);
	const menu_item_letter_spacing = menuItemLetterSpacingMerged( a );

	if ( menu_item_text_color ) {
		style += `--rb-navigation-menu-item-text-color:${ String( menu_item_text_color ) };`;
	}

	if ( menu_item_text_hover_color ) {
		style += `--rb-navigation-menu-item-text-hover-color:${ String(
			menu_item_text_hover_color
		) };`;
	}

	if ( menu_item_font_sizes.desktop ) {
		style += `--rb-navigation-menu-item-font-size:${ String(
			menu_item_font_sizes.desktop
		) };`;
	}

	if ( menu_item_font_sizes.tablet ) {
		style += `--rb-navigation-menu-item-font-size-tablet:${ String(
			menu_item_font_sizes.tablet
		) };`;
	}

	if ( menu_item_font_sizes.mobile ) {
		style += `--rb-navigation-menu-item-font-size-mobile:${ String(
			menu_item_font_sizes.mobile
		) };`;
	}

	if ( menu_item_font_weight ) {
		style += `--rb-navigation-menu-item-font-weight:${ String(
			menu_item_font_weight
		) };`;
	}

	if ( menu_item_line_height ) {
		style += `--rb-navigation-menu-item-line-height:${ String(
			menu_item_line_height
		) };`;
	}

	if ( menu_item_letter_spacing ) {
		style += `--rb-navigation-menu-item-letter-spacing:${ String(
			menu_item_letter_spacing
		) };`;
	}

	style += `--rb-navigation-mobile-menu-text-color:${ String( mobile_menu_text_color ) };`;

	if ( mobile_menu_hover_text_color ) {
		style += `--rb-navigation-mobile-menu-text-hover-color:${ String( mobile_menu_hover_text_color ) };`;
	}

	style += `--rb-navigation-mobile-submenu-text-color:${ String( mobile_submenu_text_color ) };`;

	if ( mobile_submenu_hover_text_color ) {
		style += `--rb-navigation-mobile-submenu-text-hover-color:${ String( mobile_submenu_hover_text_color ) };`;
	}

	style += `--rb-navigation-toggle-icon-size:${ String( toggle_icon_size ) };`;
	style += `--rb-navigation-toggle-padding:${ String( toggle_icon_padding ) };`;

	if ( toggle_icon_color ) {
		style += `--rb-navigation-toggle-icon-color:${ String( toggle_icon_color ) };`;
	}

	style += `--rb-navigation-offcanvas-width:${ String( offcanvas_width ) };`;

	if ( offcanvas_background_color !== '' ) {
		style += `--rb-navigation-offcanvas-bg:${ String( offcanvas_background_color ) };`;
	}

	style += `--rb-navigation-offcanvas-menu-item-padding-horizontal:${ String(
		offcanvas_menu_item_padding_horizontal
	) };`;
	style += `--rb-navigation-offcanvas-menu-item-padding-vertical:${ String(
		offcanvas_menu_item_padding_vertical
	) };`;

	if ( show_dropdown_indicator ) {
		const indicator_gap_css =
			typeof dropdown_indicator_gap === 'number' ||
			( typeof dropdown_indicator_gap === 'string' &&
				! Number.isNaN( Number( dropdown_indicator_gap ) ) )
				? `${ parseFloat( String( dropdown_indicator_gap ), 10 ) }px`
				: dropdown_indicator_gap;
		const indicator_size_css =
			typeof dropdown_indicator_size === 'number' ||
			( typeof dropdown_indicator_size === 'string' &&
				! Number.isNaN( Number( dropdown_indicator_size ) ) )
				? `${ parseFloat( String( dropdown_indicator_size ), 10 ) }px`
				: dropdown_indicator_size;
		style += `--rb-navigation-indicator-gap:${ String( indicator_gap_css ) };`;
		style += `--rb-navigation-indicator-size:${ String( indicator_size_css ) };`;
	}

	const adv = buildAdvancedTabDeclarationsString( a, 'rivoblocks/navigation-menu' );
	if ( adv ) {
		style += ( style !== '' ? ';' : '' ) + adv;
	}

	return style;
}

