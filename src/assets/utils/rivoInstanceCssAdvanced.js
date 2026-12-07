/**
 * Feature declarations (padding, margin, border, background, …) as one declaration string;
 * mirrors PHP Features::declarations().
 */
import { getFeatureDeclarationsString } from '../features';

/**
 * @param {Object} attributes Block attributes.
 * @param {string} blockName  Block name (disabled features are skipped).
 * @return {string}
 */
export function buildAdvancedTabDeclarationsString( attributes, blockName ) {
	return getFeatureDeclarationsString( blockName, attributes );
}
