/**
 * JS twin of SpacingCss::sanitize_background_color(): hex, rgb()/rgba(), var(--x) or
 * transparent; anything else returns '' so it never reaches a style string.
 *
 * @param {*} value Raw attribute value.
 * @return {string} Safe colour or ''.
 */
export function sanitizeCssColor( value ) {
	if ( value === null || value === undefined || typeof value === 'object' ) {
		return '';
	}
	const v = String( value ).trim();
	if ( v === '' ) {
		return '';
	}
	if ( v.toLowerCase() === 'transparent' ) {
		return 'transparent';
	}
	if ( /^var\(\s*--[\w-]+\s*\)$/.test( v ) ) {
		return v;
	}
	if ( /^#([0-9a-f]{3}){1,2}$/i.test( v ) ) {
		return v;
	}
	if ( /^rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(?:,\s*[\d.]+\s*)?\)$/i.test( v ) ) {
		return v;
	}
	return '';
}
