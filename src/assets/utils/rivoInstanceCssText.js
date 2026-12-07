/**
 * Full declaration string for instance-scoped CSS (mirrors PHP render builders).
 *
 * @param {string} blockName Block name.
 * @param {Object} attributes Attributes.
 * @return {string}
 */
import { buildHeroSliderStyleDeclarationsString } from './heroSliderStyleDeclarations';
import { buildNavigationMenuStyleDeclarationsString } from './navigationMenuStyleDeclarations';

export function buildRivoInstanceCssText( blockName, attributes ) {
	if ( blockName === 'rivoblocks/hero-slider' ) {
		return buildHeroSliderStyleDeclarationsString( attributes );
	}
	if ( blockName === 'rivoblocks/navigation-menu' ) {
		return buildNavigationMenuStyleDeclarationsString( attributes );
	}
	return '';
}
