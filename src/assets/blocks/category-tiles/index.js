import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
	FormTokenField,
	TextControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import './style.scss';
import './editor.scss';

const decode = ( s ) =>
	new DOMParser().parseFromString( s, 'text/html' ).documentElement
		.textContent;

registerBlockType( metadata.name, {
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps();
		const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
		const terms = useSelect(
			( select ) =>
				select( coreStore ).getEntityRecords(
					'taxonomy',
					'product_cat',
					{ per_page: 100, hide_empty: false }
				) || [],
			[]
		);
		const bySlug = new Map( terms.map( ( t ) => [ t.slug, decode( t.name ) ] ) );
		const byName = new Map( terms.map( ( t ) => [ decode( t.name ), t.slug ] ) );

		return (
			<>
				<InspectorControls>
					<PanelBody title={ __( 'Categories', 'rivoblocks' ) }>
						<SelectControl
							label={ __( 'Style', 'rivoblocks' ) }
							value={ attributes.variant }
							options={ [
								{ label: __( 'Image tiles', 'rivoblocks' ), value: 'tiles' },
								{ label: __( 'Plain list (sidebars)', 'rivoblocks' ), value: 'list' },
							] }
							onChange={ set( 'variant' ) }
							__nextHasNoMarginBottom
						/>
						<FormTokenField
							label={ __( 'Only these categories (empty = all top-level)', 'rivoblocks' ) }
							value={ attributes.categories.map( ( s ) => bySlug.get( s ) || s ) }
							suggestions={ [ ...byName.keys() ] }
							onChange={ ( tokens ) =>
								set( 'categories' )(
									tokens.map( ( t ) => byName.get( t ) ).filter( Boolean )
								)
							}
							__experimentalExpandOnFocus
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'On category pages, list that category\'s sub-categories', 'rivoblocks' ) }
							checked={ attributes.childrenOfCurrent }
							onChange={ set( 'childrenOfCurrent' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Maximum tiles (0 = all)', 'rivoblocks' ) }
							value={ attributes.count }
							min={ 0 }
							max={ 48 }
							onChange={ set( 'count' ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Hide empty categories', 'rivoblocks' ) }
							checked={ attributes.hideEmpty }
							onChange={ set( 'hideEmpty' ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Show "View all" tile', 'rivoblocks' ) }
							checked={ attributes.showViewAll }
							onChange={ set( 'showViewAll' ) }
							__nextHasNoMarginBottom
						/>
						{ attributes.showViewAll && (
							<>
								<TextControl
									label={ __( '"View all" label', 'rivoblocks' ) }
									value={ attributes.viewAllLabel }
									onChange={ set( 'viewAllLabel' ) }
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( '"View all" URL (empty = shop page)', 'rivoblocks' ) }
									value={ attributes.viewAllUrl }
									onChange={ set( 'viewAllUrl' ) }
									__nextHasNoMarginBottom
								/>
							</>
						) }
					</PanelBody>
					<PanelBody title={ __( 'Layout', 'rivoblocks' ) } initialOpen={ false }>
						<RangeControl
							label={ __( 'Columns (desktop)', 'rivoblocks' ) }
							value={ attributes.columnsDesktop }
							min={ 1 }
							max={ 8 }
							onChange={ set( 'columnsDesktop' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Columns (tablet, up to 1024px)', 'rivoblocks' ) }
							value={ attributes.columnsTablet }
							min={ 1 }
							max={ 8 }
							onChange={ set( 'columnsTablet' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Columns (mobile, up to 768px)', 'rivoblocks' ) }
							value={ attributes.columnsMobile }
							min={ 1 }
							max={ 4 }
							onChange={ set( 'columnsMobile' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Gap (px)', 'rivoblocks' ) }
							value={ attributes.gap }
							min={ 0 }
							max={ 48 }
							onChange={ set( 'gap' ) }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				</InspectorControls>
				<div { ...blockProps }>
					<ServerSideRender
						block={ metadata.name }
						attributes={ attributes }
						httpMethod="POST"
					/>
				</div>
			</>
		);
	},
	save: () => null,
} );
