/**
 * Extract a plain {number, unit} pair from a theme.json preset size string.
 *
 * Most presets are simple ("1.25rem", "14px"). When fluid typography is
 * enabled, theme.json font-size presets resolve to a CSS clamp() expression
 * instead (e.g. "clamp(1rem, 0.9rem + 0.5vw, 1.75rem)") — there's no single
 * "the" size in that case, so we take the last number+unit found, which is
 * the clamp() preferred/max bound and the closest analogue to a desktop value.
 *
 * @param {string} size
 * @return {{ number: number, unit: string } | null}
 */
export const parsePresetSize = ( size ) => {
	if ( typeof size !== 'string' || size.trim() === '' ) {
		return null;
	}

	const matches = [ ...size.matchAll( /([\d.]+)(px|rem|em|%|vh|vw)/g ) ];

	if ( matches.length === 0 ) {
		return null;
	}

	const [ , num, unit ] = matches[ matches.length - 1 ];
	const parsed = parseFloat( num );

	if ( Number.isNaN( parsed ) ) {
		return null;
	}

	return { number: parsed, unit };
};
