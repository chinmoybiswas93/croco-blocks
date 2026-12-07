/**
 * Block feature registry (spec 00). A feature registers its inspector Panel and
 * `declarations( attributes )` (style object; PHP twin via Features::register_declarations).
 * InspectorTabs renders the registry; blocks never list features themselves.
 *
 * A block opts out with block.json "rivoblocks": { "disableFeatures": [ "border" ] }: PHP then
 * drops that feature's attributes, so a feature counts as enabled for a block when its first
 * attribute is registered on the block type.
 */
import { select } from '@wordpress/data';
import { applyFilters } from '@wordpress/hooks';
import { FEATURE_SCHEMA, expandFeature, getSchemaFeature } from './schema';

const registry = new Map();

/**
 * @param {Object}   feature
 * @param {string}   feature.name         Matches a config/features.json feature.
 * @param {string}   [feature.tab]        Inspector tab, default 'advanced'.
 * @param {string}   [feature.group]      Consecutive panels with the same group share a wrapper.
 * @param {Function} [feature.Panel]      ( { attributes, setAttributes, blockName } ) => element.
 * @param {Function} [feature.declarations] ( attributes ) => style object.
 */
export function registerBlockFeature( feature ) {
	if ( ! feature?.name ) {
		return;
	}
	registry.set( feature.name, { tab: 'advanced', ...feature } );
}

/**
 * Features in schema order (unknown names last, in registration order).
 *
 * @return {Object[]}
 */
function orderedFeatures() {
	const order = FEATURE_SCHEMA.features.map( ( f ) => f.name );
	const list = [ ...registry.values() ].sort( ( a, b ) => {
		const ia = order.indexOf( a.name );
		const ib = order.indexOf( b.name );
		return ( ia < 0 ? Infinity : ia ) - ( ib < 0 ? Infinity : ib );
	} );
	return applyFilters( 'rivoblocks.blockFeatures', list );
}

const firstKeyCache = new Map();

/**
 * @param {string} blockName Block name.
 * @param {string} name      Feature name.
 * @return {boolean}
 */
export function isFeatureEnabled( blockName, name ) {
	if ( ! blockName ) {
		return true;
	}
	if ( ! firstKeyCache.has( name ) ) {
		const def = getSchemaFeature( name );
		firstKeyCache.set( name, def ? Object.keys( expandFeature( def ) )[ 0 ] : null );
	}
	const key = firstKeyCache.get( name );
	if ( ! key ) {
		return true;
	}
	const type = select( 'core/blocks' )?.getBlockType( blockName );
	return ! type || Object.prototype.hasOwnProperty.call( type.attributes || {}, key );
}

/**
 * @param {Object} args
 * @param {string} args.blockName
 * @param {string} [args.tab]
 * @return {Object[]}
 */
export function getBlockFeatures( { blockName, tab } = {} ) {
	return orderedFeatures().filter(
		( f ) => ( ! tab || f.tab === tab ) && isFeatureEnabled( blockName, f.name )
	);
}

/**
 * Merged style object of every enabled feature (editor useBlockProps style).
 *
 * @param {string} blockName
 * @param {Object} attributes
 * @return {Object<string, string>}
 */
export function getFeatureStyle( blockName, attributes ) {
	const out = {};
	for ( const f of getBlockFeatures( { blockName } ) ) {
		if ( typeof f.declarations === 'function' ) {
			Object.assign( out, f.declarations( attributes || {} ) );
		}
	}
	return out;
}

/**
 * Same as getFeatureStyle(), as "prop:value;prop:value" (instance CSS text).
 *
 * @param {string} blockName
 * @param {Object} attributes
 * @return {string}
 */
export function getFeatureDeclarationsString( blockName, attributes ) {
	return Object.entries( getFeatureStyle( blockName, attributes ) )
		.map( ( [ k, v ] ) =>
			`${ k.startsWith( '--' ) ? k : k.replace( /[A-Z]/g, ( c ) => '-' + c.toLowerCase() ) }:${ v }`
		)
		.join( ';' );
}
