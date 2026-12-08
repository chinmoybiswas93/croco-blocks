import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, RangeControl, ToggleControl } from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import './style.scss';
import './editor.scss';

/**
 * A Google Map of an address. Server-rendered, so the editor preview is the front end;
 * an empty address falls back to the rivoblocks_map_embed_address filter.
 */
registerBlockType( metadata.name, {
	edit( { attributes, setAttributes } ) {
		const { address, zoom, height, title, showLink, linkText } = attributes;
		return (
			<>
				<InspectorControls>
					<PanelBody title={ __( 'Map', 'rivoblocks' ) }>
						<TextControl
							label={ __( 'Address', 'rivoblocks' ) }
							help={ __( 'Empty: the site’s address, if the theme or a plugin supplies one.', 'rivoblocks' ) }
							value={ address }
							onChange={ ( v ) => setAttributes( { address: v } ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Zoom', 'rivoblocks' ) }
							value={ zoom }
							min={ 1 }
							max={ 21 }
							onChange={ ( v ) => setAttributes( { zoom: v ?? 16 } ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Height (px)', 'rivoblocks' ) }
							value={ height }
							min={ 120 }
							max={ 1200 }
							step={ 10 }
							onChange={ ( v ) => setAttributes( { height: v ?? 400 } ) }
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Title for screen readers', 'rivoblocks' ) }
							help={ __( 'Empty: “Map of” and the address.', 'rivoblocks' ) }
							value={ title }
							onChange={ ( v ) => setAttributes( { title: v } ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Show a directions link', 'rivoblocks' ) }
							checked={ showLink }
							onChange={ ( v ) => setAttributes( { showLink: v } ) }
							__nextHasNoMarginBottom
						/>
						{ showLink && (
							<TextControl
								label={ __( 'Link text', 'rivoblocks' ) }
								help={ __( 'Empty: “Open in Google Maps”.', 'rivoblocks' ) }
								value={ linkText }
								onChange={ ( v ) => setAttributes( { linkText: v } ) }
								__nextHasNoMarginBottom
							/>
						) }
					</PanelBody>
				</InspectorControls>
				<div { ...useBlockProps() }>
					<ServerSideRender
						block={ metadata.name }
						attributes={ attributes }
						EmptyResponsePlaceholder={ () => (
							<p className="rb-map-embed__placeholder">
								{ __( 'Map Embed: set an address in the block settings.', 'rivoblocks' ) }
							</p>
						) }
					/>
				</div>
			</>
		);
	},
	save: () => null,
} );
