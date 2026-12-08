const path = require( 'path' );
const wpConfig = require( '@wordpress/scripts/config/webpack.config' );

const sourcePath = process.env.WP_SOURCE_PATH || 'src/assets';

const adminEntry = path.resolve( __dirname, `${ sourcePath }/admin/index.js` );
const editorSharedEntry = path.resolve(
	__dirname,
	`${ sourcePath }/editor-shared/index.js`
);
const blockSupportEntry = path.resolve(
	__dirname,
	`${ sourcePath }/block-support/index.js`
);
const animationViewEntry = path.resolve(
	__dirname,
	`${ sourcePath }/animation/view.js`
);
const animationEditorEntry = path.resolve(
	__dirname,
	`${ sourcePath }/animation/editor.js`
);

function addAdminEntry( config ) {
	if ( Array.isArray( config ) ) {
		return config.map( ( c ) => addAdminEntry( c ) );
	}

	const { entry: originalEntry } = config;

	if ( typeof originalEntry === 'function' ) {
		return {
			...config,
			entry: () => {
				const base = originalEntry();
				return {
					...base,
					'admin/index': adminEntry,
					'editor-shared/index': editorSharedEntry,
					'block-support/index': blockSupportEntry,
					'animation/view': animationViewEntry,
					'animation/editor': animationEditorEntry,
				};
			},
		};
	}

	if (
		typeof originalEntry === 'object' &&
		originalEntry !== null &&
		! Array.isArray( originalEntry )
	) {
		return {
			...config,
			entry: {
				...originalEntry,
				'admin/index': adminEntry,
				'editor-shared/index': editorSharedEntry,
				'block-support/index': blockSupportEntry,
				'animation/view': animationViewEntry,
				'animation/editor': animationEditorEntry,
			},
		};
	}

	return config;
}

module.exports = addAdminEntry( wpConfig );
