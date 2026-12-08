/**
 * Entrance animation (spec 07): attributes and the Animation panel for every block.
 *
 * The server adds the same attributes (src/BlockSupport/Animation.php); they are declared here
 * too so static blocks (core/group, …) keep them when the editor re-serialises the markup.
 * "Play" previews the animation in the canvas on demand; nothing runs while typing.
 */
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { Fragment, useState } from '@wordpress/element';
import { InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	Button,
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const SKIP = [
	'core/freeform',
	'core/missing',
	'core/html',
	'core/shortcode',
	'core/template-part',
	'core/post-content',
	'core/pattern',
	'core/block',
];

const ATTRIBUTES = {
	rbAnimation: { type: 'string', default: '' },
	rbAnimationDuration: { type: 'number' },
	rbAnimationDelay: { type: 'number' },
	rbAnimationOnce: { type: 'boolean', default: true },
	rbAnimationStagger: { type: 'number' },
};

const supported = ( name ) => ! SKIP.includes( name );

addFilter(
	'blocks.registerBlockType',
	'rivoblocks/animation/attributes',
	( settings, name ) => {
		if ( ! supported( name ) ) {
			return settings;
		}
		return {
			...settings,
			attributes: { ...ATTRIBUTES, ...settings.attributes },
		};
	}
);

const TYPES = [
	{ label: __( 'None', 'rivoblocks' ), value: '' },
	{ label: __( 'Fade', 'rivoblocks' ), value: 'fade' },
	{ label: __( 'Slide up', 'rivoblocks' ), value: 'slide-up' },
	{ label: __( 'Slide down', 'rivoblocks' ), value: 'slide-down' },
	{ label: __( 'Slide left', 'rivoblocks' ), value: 'slide-left' },
	{ label: __( 'Slide right', 'rivoblocks' ), value: 'slide-right' },
	{ label: __( 'Zoom in', 'rivoblocks' ), value: 'zoom-in' },
	{ label: __( 'Zoom out', 'rivoblocks' ), value: 'zoom-out' },
];

const toNumber = ( value ) =>
	value === '' || value === undefined || value === null || isNaN( Number( value ) )
		? undefined
		: Math.max( 0, Number( value ) );

const withAnimationPanel = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		if ( ! supported( props.name ) ) {
			return <BlockEdit { ...props } />;
		}
		const { attributes, setAttributes } = props;
		const type = attributes.rbAnimation || '';
		return (
			<Fragment>
				<BlockEdit { ...props } />
				<InspectorControls>
					<PanelBody title={ __( 'Animation', 'rivoblocks' ) } initialOpen={ false }>
						<SelectControl
							label={ __( 'Entrance', 'rivoblocks' ) }
							value={ type }
							options={ TYPES }
							onChange={ ( value ) => setAttributes( { rbAnimation: value } ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						{ type && (
							<>
								<NumberControl
									label={ __( 'Duration (ms)', 'rivoblocks' ) }
									min={ 0 }
									step={ 50 }
									value={ attributes.rbAnimationDuration ?? '' }
									placeholder={ __( 'Theme default', 'rivoblocks' ) }
									onChange={ ( value ) => setAttributes( { rbAnimationDuration: toNumber( value ) } ) }
									__next40pxDefaultSize
								/>
								<NumberControl
									label={ __( 'Delay (ms)', 'rivoblocks' ) }
									min={ 0 }
									step={ 50 }
									value={ attributes.rbAnimationDelay ?? '' }
									onChange={ ( value ) => setAttributes( { rbAnimationDelay: toNumber( value ) } ) }
									__next40pxDefaultSize
								/>
								<NumberControl
									label={ __( 'Stagger items (ms)', 'rivoblocks' ) }
									help={ __( 'Animate the items inside one after another instead of the block as a whole.', 'rivoblocks' ) }
									min={ 0 }
									step={ 20 }
									value={ attributes.rbAnimationStagger ?? '' }
									onChange={ ( value ) => setAttributes( { rbAnimationStagger: toNumber( value ) } ) }
									__next40pxDefaultSize
								/>
								<ToggleControl
									label={ __( 'Animate once', 'rivoblocks' ) }
									checked={ attributes.rbAnimationOnce !== false }
									onChange={ ( value ) => setAttributes( { rbAnimationOnce: value } ) }
									__nextHasNoMarginBottom
								/>
								<PreviewButton clientId={ props.clientId } />
							</>
						) }
					</PanelBody>
				</InspectorControls>
			</Fragment>
		);
	},
	'withAnimationPanel'
);

/* Preview state per block, read by the BlockListBlock filter. */
const previews = new Map();
const listeners = new Map();

function PreviewButton( { clientId } ) {
	return (
		<Button
			variant="secondary"
			onClick={ () => {
				previews.set( clientId, ( previews.get( clientId ) || 0 ) + 1 );
				( listeners.get( clientId ) || ( () => {} ) )();
			} }
		>
			{ __( 'Play', 'rivoblocks' ) }
		</Button>
	);
}

addFilter( 'editor.BlockEdit', 'rivoblocks/animation/panel', withAnimationPanel );

const withPreviewClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const [ , force ] = useState( 0 );
		const type = props.attributes?.rbAnimation;
		if ( ! type || ! supported( props.name ) ) {
			return <BlockListBlock { ...props } />;
		}
		listeners.set( props.clientId, () => force( ( n ) => n + 1 ) );
		const runs = previews.get( props.clientId ) || 0;
		if ( ! runs ) {
			return <BlockListBlock { ...props } />;
		}
		const wrapperProps = {
			...( props.wrapperProps || {} ),
			'data-rb-animation': type,
			className: [
				props.wrapperProps?.className,
				runs % 2 ? 'rb-anim-preview-a' : 'rb-anim-preview-b',
			]
				.filter( Boolean )
				.join( ' ' ),
		};
		return <BlockListBlock { ...props } wrapperProps={ wrapperProps } />;
	},
	'withAnimationPreview'
);

addFilter( 'editor.BlockListBlock', 'rivoblocks/animation/preview', withPreviewClass );
