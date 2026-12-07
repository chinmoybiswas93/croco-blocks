/**
 * Attribute key helpers for responsive padding/margin/border (rbPadding*, rbMargin*, rbBorder*).
 * Keys come from config/features.json through the shared builder (spec 00).
 */
import { featureKey, FEATURE_GROUP_KEYS } from '../features/schema';

export const SPACING_SIDES = [ 'Top', 'Right', 'Bottom', 'Left' ];

export const SPACING_UNITS = [
	{ value: 'px', label: 'px' },
	{ value: 'rem', label: 'rem' },
	{ value: 'em', label: 'em' },
	{ value: '%', label: '%' },
	{ value: 'vh', label: 'vh' },
	{ value: 'vw', label: 'vw' },
];

/**
 * Feature group key + variant for a control mode ('borderRadiusHover' → BorderRadius + Hover).
 * Unknown modes fall back to Margin, as before.
 *
 * @param {string} mode
 * @return {{ key: string, variant: string }}
 */
function modeToGroup( mode ) {
	const m = /^(.*?)(Hover)?$/.exec( String( mode || '' ) );
	const key = m[ 1 ] ? m[ 1 ].charAt( 0 ).toUpperCase() + m[ 1 ].slice( 1 ) : '';
	if ( ! FEATURE_GROUP_KEYS.has( key ) ) {
		return { key: 'Margin', variant: '' };
	}
	return { key, variant: m[ 2 ] || '' };
}

/**
 * @param {'padding'|'margin'|'border'|'borderHover'|'borderRadius'|'borderRadiusHover'} mode
 * @param {'Top'|'Right'|'Bottom'|'Left'} side
 * @param {'desktop'|'tablet'|'mobile'} device
 * @return {string} Attribute key e.g. rbPaddingTopTablet
 */
export function getSpacingAttrKey( mode, side, device ) {
	const { key, variant } = modeToGroup( mode );
	return featureKey( key, variant, side, device );
}

/**
 * @param {'padding'|'margin'|'border'|'borderHover'|'borderRadius'|'borderRadiusHover'} mode
 * @return {string}
 */
export function getSpacingUnitKey( mode ) {
	const { key, variant } = modeToGroup( mode );
	return featureKey( key, variant, 'Unit' );
}

/**
 * @param {'padding'|'margin'|'border'|'borderHover'|'borderRadius'|'borderRadiusHover'} mode
 * @return {string}
 */
export function getSpacingLinkedKey( mode ) {
	const { key, variant } = modeToGroup( mode );
	return featureKey( key, variant, 'Linked' );
}

/**
 * Parse "12px" / "1.5rem" into number string and unit.
 *
 * @param {string} raw
 * @return {{ num: string, unit: string }}
 */
export function parseSpacingValue( raw ) {
	if ( raw === undefined || raw === null || String( raw ).trim() === '' ) {
		return { num: '', unit: '' };
	}
	const s = String( raw ).trim();
	const m = s.match( /^(-?[0-9]*\.?[0-9]+)\s*([a-z%]*)$/i );
	if ( ! m ) {
		return { num: '', unit: '' };
	}
	return { num: m[ 1 ], unit: m[ 2 ] || '' };
}

/**
 * @param {string} num
 * @param {string} unit
 * @param {'padding'|'margin'|'border'|'borderHover'|'borderRadius'|'borderRadiusHover'|undefined} mode Padding/border widths cannot be negative; margin can.
 * @return {string} For margin, empty input ⇒ '' (unset). Padding/border: blanks become 0 with unit.
 */
export function formatSpacingValue( num, unit, mode ) {
	const u = unit || 'px';
	if ( num === undefined || num === null || String( num ).trim() === '' ) {
		if ( mode === 'margin' ) {
			return '';
		}
		return `0${ u }`;
	}
	let n = String( num ).trim();
	const nonNegative =
		mode === 'padding' ||
		mode === 'border' ||
		mode === 'borderHover' ||
		mode === 'borderRadius' ||
		mode === 'borderRadiusHover';
	if ( nonNegative ) {
		const parsed = parseFloat( n );
		if ( Number.isFinite( parsed ) && parsed < 0 ) {
			n = '0';
		}
	}
	return `${ n }${ u }`;
}

/**
 * Build React style object for CSS variables (editor preview).
 *
 * @param {Object}        attributes Block attributes
 * @param {string[]|null} only       Limit to 'padding' and/or 'margin'; null = both.
 * @return {Object<string, string>}
 */
export function getSpacingCssVarsForEditor( attributes, only = null ) {
	const out = {};
	const modes = [
		{ name: 'padding', css: 'padding' },
		{ name: 'margin', css: 'margin' },
	].filter( ( m ) => ! only || only.includes( m.name ) );
	const devices = [
		{ id: 'desktop', suffix: '' },
		{ id: 'tablet', suffix: '-tablet' },
		{ id: 'mobile', suffix: '-mobile' },
	];

	for ( const { name, css } of modes ) {
		const unitKey =
			name === 'padding' ? 'rbPaddingUnit' : 'rbMarginUnit';
		const unit = attributes[ unitKey ] || 'px';
		const zeroVal = formatSpacingValue( '0', unit, name );

		for ( const { id, suffix } of devices ) {
			const keys = SPACING_SIDES.map( ( side ) =>
				getSpacingAttrKey( name, side, id )
			);
			const hasAny = keys.some( ( k ) => {
				const v = attributes[ k ];
				return (
					v !== undefined &&
					v !== null &&
					String( v ).trim() !== ''
				);
			} );
			if ( ! hasAny ) {
				continue;
			}
			for ( const side of SPACING_SIDES ) {
				const key = getSpacingAttrKey( name, side, id );
				const sideLower = side.toLowerCase();
				const raw = attributes[ key ];
				const trimmed =
					raw !== undefined &&
					raw !== null &&
					String( raw ).trim() !== ''
						? String( raw ).trim()
						: '';
				// Match SpacingCss.php: omit unset margin sides so parent block gap can apply.
				if ( name === 'margin' && trimmed === '' ) {
					continue;
				}
				const { num } = parseSpacingValue(
					trimmed || `0${ unit }`
				);
				const val = formatSpacingValue(
					num === '' ? '0' : num,
					unit,
					name
				);
				out[ `--rb-${ css }-${ sideLower }${ suffix }` ] = val;
			}
		}
	}
	return out;
}

/**
 * Border width CSS variables for editor preview (--rb-border-*, --rb-border-hover-*).
 *
 * @param {Object} attributes Block attributes.
 * @return {Object<string, string>}
 */
export function getBorderCssVarsForEditor( attributes ) {
	const out = {};
	const devices = [
		{ id: 'desktop', suffix: '' },
		{ id: 'tablet', suffix: '-tablet' },
		{ id: 'mobile', suffix: '-mobile' },
	];

	const emitWidths = ( mode, cssBase ) => {
		const unitKey = mode === 'border' ? 'rbBorderUnit' : 'rbBorderHoverUnit';
		const unit = attributes[ unitKey ] || 'px';
		const zeroVal = formatSpacingValue( '0', unit, mode );

		for ( const { id, suffix } of devices ) {
			const keys = SPACING_SIDES.map( ( side ) =>
				getSpacingAttrKey( mode, side, id )
			);
			const hasAny = keys.some( ( k ) => {
				const v = attributes[ k ];
				return (
					v !== undefined &&
					v !== null &&
					String( v ).trim() !== ''
				);
			} );
			if ( ! hasAny ) {
				continue;
			}
			for ( const side of SPACING_SIDES ) {
				const key = getSpacingAttrKey( mode, side, id );
				const sideLower = side.toLowerCase();
				const raw = attributes[ key ];
				const trimmed =
					raw !== undefined &&
					raw !== null &&
					String( raw ).trim() !== ''
						? String( raw ).trim()
						: '';
				const { num } = parseSpacingValue(
					trimmed || `0${ unit }`
				);
				const val = formatSpacingValue(
					num === '' ? '0' : num,
					unit,
					mode
				);
				out[ `--rb-${ cssBase }-${ sideLower }${ suffix }` ] = val;
			}
		}
	};

	emitWidths( 'border', 'border' );
	emitWidths( 'borderHover', 'border-hover' );

	const emitRadiusWidths = ( mode, cssBase ) => {
		const unitKey =
			mode === 'borderRadius'
				? 'rbBorderRadiusUnit'
				: 'rbBorderRadiusHoverUnit';
		const unit = attributes[ unitKey ] || 'px';

		for ( const { id, suffix } of devices ) {
			const keys = SPACING_SIDES.map( ( side ) =>
				getSpacingAttrKey( mode, side, id )
			);
			const hasAny = keys.some( ( k ) => {
				const v = attributes[ k ];
				return (
					v !== undefined &&
					v !== null &&
					String( v ).trim() !== ''
				);
			} );
			if ( ! hasAny ) {
				continue;
			}
			for ( const side of SPACING_SIDES ) {
				const key = getSpacingAttrKey( mode, side, id );
				const sideLower = side.toLowerCase();
				const raw = attributes[ key ];
				const trimmed =
					raw !== undefined &&
					raw !== null &&
					String( raw ).trim() !== ''
						? String( raw ).trim()
						: '';
				const { num } = parseSpacingValue(
					trimmed || `0${ unit }`
				);
				const val = formatSpacingValue(
					num === '' ? '0' : num,
					unit,
					mode
				);
				out[ `--rb-${ cssBase }-${ sideLower }${ suffix }` ] = val;
			}
		}
	};

	emitRadiusWidths( 'borderRadius', 'border-radius' );
	emitRadiusWidths( 'borderRadiusHover', 'border-hover-radius' );

	const style = attributes.rbBorderStyle;
	if ( style !== undefined && style !== null && String( style ).trim() !== '' ) {
		out[ '--rb-border-style' ] = String( style ).trim();
	}

	const hStyle = attributes.rbBorderHoverStyle;
	if (
		hStyle !== undefined &&
		hStyle !== null &&
		String( hStyle ).trim() !== ''
	) {
		out[ '--rb-border-hover-style' ] = String( hStyle ).trim();
	}

	const color = attributes.rbBorderColor;
	if ( color !== undefined && color !== null && String( color ).trim() !== '' ) {
		out[ '--rb-border-color' ] = String( color ).trim();
	}

	const hColor = attributes.rbBorderHoverColor;
	if (
		hColor !== undefined &&
		hColor !== null &&
		String( hColor ).trim() !== ''
	) {
		out[ '--rb-border-hover-color' ] = String( hColor ).trim();
	}

	return out;
}
