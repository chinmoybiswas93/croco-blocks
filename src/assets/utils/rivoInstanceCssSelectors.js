/**
 * Mirrors RivoBlocks\BlockSupport\InstanceCss (PHP) for editor instance CSS.
 *
 * @param {string|undefined|null} key rbInstanceKey
 * @return {string} Sanitized token or ''
 */
export function sanitizeCbInstanceKey( key ) {
	if ( key === undefined || key === null ) {
		return '';
	}
	const s = String( key ).trim();
	if ( ! /^[a-zA-Z0-9_-]{8,40}$/.test( s ) ) {
		return '';
	}
	return s;
}

/**
 * @param {string} blockName e.g. rivoblocks/hero-slider
 * @return {string} wp-block-… class
 */
export function blockNameToWpClass( blockName ) {
	if ( ! blockName || typeof blockName !== 'string' ) {
		return '';
	}
	return 'wp-block-' + blockName.replace( /\//g, '-' );
}

/**
 * @param {string|undefined} anchor
 * @return {string} #id or ''
 */
export function anchorToIdSelector( anchor ) {
	if ( anchor === undefined || anchor === null ) {
		return '';
	}
	const a = String( anchor ).trim();
	if ( a === '' ) {
		return '';
	}
	if ( ! /^[A-Za-z][A-Za-z0-9_:.-]*$/.test( a ) ) {
		return '';
	}
	return '#' + a;
}

/**
 * @param {string} blockName
 * @param {Object} attributes
 * @return {string} Full CSS selector or ''
 */
export function getRivoInstanceCssSelector( blockName, attributes ) {
	const idSel = anchorToIdSelector( attributes?.anchor );
	if ( idSel !== '' ) {
		return idSel;
	}
	const key = sanitizeCbInstanceKey( attributes?.rbInstanceKey );
	if ( key === '' ) {
		return '';
	}
	const bc = blockNameToWpClass( blockName );
	if ( bc === '' ) {
		return '';
	}
	return '.' + bc + '.rb-i-' + key;
}

/**
 * @param {Object} attributes
 * @return {boolean}
 */
export function shouldUseExternalInstanceCss( _attributes ) {
	// Match PHP: always inline CSS variables on the block root (no editor <style> sheet).
	return false;
}

/**
 * Shared layout classes for block roots (mirrors InstanceCss::wrapper_class_string).
 *
 * @param {string} blockName
 * @param {Object} attributes
 * @return {string}
 */
export function getInstanceWrapperClassString( blockName, attributes ) {
	const parts = [ 'rb-block' ];
	if ( blockName === 'rivoblocks/hero-slider' ) {
		parts.push( 'rb-hero' );
	} else if ( blockName === 'rivoblocks/navigation-menu' ) {
		parts.push( 'rb-nav' );
	}
	const k = sanitizeCbInstanceKey( attributes?.rbInstanceKey );
	if ( k ) {
		parts.push( 'rb-i-' + k );
	}
	return parts.filter( Boolean ).join( ' ' );
}

