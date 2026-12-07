/**
 * Shared key builder over config/features.json (spec 00). The PHP twin is
 * RivoBlocks\BlockSupport\Features::expand(); both must produce the same keys.
 */
import schema from '../../../config/features.json';

export const FEATURE_SCHEMA = schema;

const DEVICE_SUFFIX = { desktop: '', tablet: 'Tablet', mobile: 'Mobile' };

/** Every group key in the schema (Padding, Margin, Border, …). */
export const FEATURE_GROUP_KEYS = new Set(
	schema.features.flatMap( ( f ) => ( f.groups || [] ).map( ( g ) => g.key ) )
);

/**
 * rb + key + [Hover] + [Side|Unit|Linked|suffix] + [Tablet|Mobile].
 *
 * @param {string} key     Group key, e.g. 'BorderRadius'.
 * @param {string} variant '' or 'Hover'.
 * @param {string} part    Side ('Top'…), 'Unit', 'Linked' or a before/after suffix.
 * @param {string} device  'desktop' | 'tablet' | 'mobile' (sides only).
 * @return {string}
 */
export function featureKey( key, variant = '', part = '', device = 'desktop' ) {
	return `rb${ key }${ variant }${ part }${ DEVICE_SUFFIX[ device ] ?? '' }`;
}

/**
 * Attribute definitions of one schema feature, in the same order as PHP.
 *
 * @param {Object} feature Entry of schema.features.
 * @return {Object<string, {type: string, default: *}>}
 */
export function expandFeature( feature ) {
	const out = {};
	for ( const group of feature.groups || [] ) {
		for ( const variant of group.hover ? [ '', 'Hover' ] : [ '' ] ) {
			const base = `rb${ group.key }${ variant }`;
			for ( const [ suffix, def ] of Object.entries( group.before || {} ) ) {
				out[ base + suffix ] = def;
			}
			if ( group.sides ) {
				for ( const side of schema.sides ) {
					out[ base + side ] = { type: 'string', default: '' };
				}
				for ( const side of schema.sides ) {
					for ( const device of schema.devices ) {
						out[ base + side + device ] = { type: 'string', default: '' };
					}
				}
			}
			if ( group.unit !== undefined ) {
				out[ `${ base }Unit` ] = { type: 'string', default: group.unit };
			}
			if ( group.linked ) {
				out[ `${ base }Linked` ] = { type: 'boolean', default: false };
			}
			for ( const [ suffix, def ] of Object.entries( group.after || {} ) ) {
				out[ base + suffix ] = def;
			}
		}
	}
	return out;
}

/**
 * @param {string} name Feature name.
 * @return {Object|undefined}
 */
export function getSchemaFeature( name ) {
	return schema.features.find( ( f ) => f.name === name );
}
