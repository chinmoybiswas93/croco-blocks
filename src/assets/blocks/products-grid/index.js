import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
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

/**
 * Token field that stores term slugs but shows term names.
 *
 * @param {Object}   props
 * @param {string}   props.label    Field label.
 * @param {string}   props.taxonomy Taxonomy slug.
 * @param {string[]} props.value    Selected slugs.
 * @param {Function} props.onChange Receives the new slug list.
 */
const TermTokenField = ( { label, taxonomy, value, onChange } ) => {
	const terms = useSelect(
		( select ) =>
			select( coreStore ).getEntityRecords( 'taxonomy', taxonomy, {
				per_page: 100,
				hide_empty: false,
			} ) || [],
		[ taxonomy ]
	);
	const decode = ( s ) =>
		new DOMParser().parseFromString( s, 'text/html' ).documentElement
			.textContent;
	const bySlug = new Map( terms.map( ( t ) => [ t.slug, decode( t.name ) ] ) );
	const byName = new Map( terms.map( ( t ) => [ decode( t.name ), t.slug ] ) );

	return (
		<FormTokenField
			label={ label }
			value={ value.map( ( slug ) => bySlug.get( slug ) || slug ) }
			suggestions={ [ ...byName.keys() ] }
			onChange={ ( tokens ) =>
				onChange(
					tokens
						.map( ( tok ) => byName.get( tok ) )
						.filter( Boolean )
				)
			}
			__experimentalExpandOnFocus
			__nextHasNoMarginBottom
		/>
	);
};

registerBlockType( metadata.name, {
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps();
		const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );

		return (
			<>
				<InspectorControls>
					<PanelBody title={ __( 'Products', 'rivoblocks' ) }>
						<ToggleControl
							label={ __( 'Use the archive query (shop, category, tag pages)', 'rivoblocks' ) }
							help={ __( 'Shows the products of the current archive. The editor preview uses the settings below.', 'rivoblocks' ) }
							checked={ attributes.inherit }
							onChange={ set( 'inherit' ) }
							__nextHasNoMarginBottom
						/>
						<SelectControl
							label={ __( 'Style', 'rivoblocks' ) }
							value={ attributes.variant }
							options={ [
								{ label: __( 'Cards', 'rivoblocks' ), value: 'card' },
								{ label: __( 'Compact list (sidebars)', 'rivoblocks' ), value: 'compact' },
							] }
							onChange={ set( 'variant' ) }
							__nextHasNoMarginBottom
						/>
						<SelectControl
							label={ __( 'Collection', 'rivoblocks' ) }
							value={ attributes.collection }
							options={ [
								{ label: __( 'Latest', 'rivoblocks' ), value: 'latest' },
								{ label: __( 'Featured', 'rivoblocks' ), value: 'featured' },
								{ label: __( 'On sale', 'rivoblocks' ), value: 'on_sale' },
								{ label: __( 'Best selling', 'rivoblocks' ), value: 'best_selling' },
								{ label: __( 'Related (single product)', 'rivoblocks' ), value: 'related' },
							] }
							onChange={ set( 'collection' ) }
							__nextHasNoMarginBottom
						/>
						<TermTokenField
							label={ __( 'Categories', 'rivoblocks' ) }
							taxonomy="product_cat"
							value={ attributes.categories }
							onChange={ set( 'categories' ) }
						/>
						<TermTokenField
							label={ __( 'Tags', 'rivoblocks' ) }
							taxonomy="product_tag"
							value={ attributes.tags }
							onChange={ set( 'tags' ) }
						/>
						<SelectControl
							label={ __( 'Order by', 'rivoblocks' ) }
							value={ attributes.orderby }
							options={ [
								{ label: __( 'Date', 'rivoblocks' ), value: 'date' },
								{ label: __( 'Title', 'rivoblocks' ), value: 'title' },
								{ label: __( 'Price', 'rivoblocks' ), value: 'price' },
								{ label: __( 'Random', 'rivoblocks' ), value: 'rand' },
							] }
							onChange={ set( 'orderby' ) }
							__nextHasNoMarginBottom
						/>
						<SelectControl
							label={ __( 'Order', 'rivoblocks' ) }
							value={ attributes.order }
							options={ [
								{ label: __( 'Descending', 'rivoblocks' ), value: 'DESC' },
								{ label: __( 'Ascending', 'rivoblocks' ), value: 'ASC' },
							] }
							onChange={ set( 'order' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Number of products', 'rivoblocks' ) }
							value={ attributes.count }
							min={ 1 }
							max={ 24 }
							onChange={ set( 'count' ) }
							__nextHasNoMarginBottom
						/>
					</PanelBody>
					<PanelBody title={ __( 'Layout', 'rivoblocks' ) } initialOpen={ false }>
						<RangeControl
							label={ __( 'Columns (desktop)', 'rivoblocks' ) }
							value={ attributes.columnsDesktop }
							min={ 1 }
							max={ 6 }
							onChange={ set( 'columnsDesktop' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Columns (tablet, up to 1024px)', 'rivoblocks' ) }
							value={ attributes.columnsTablet }
							min={ 1 }
							max={ 6 }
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
							label={ __( 'Products shown on tablet (0 = all)', 'rivoblocks' ) }
							value={ attributes.countTablet }
							min={ 0 }
							max={ 24 }
							onChange={ set( 'countTablet' ) }
							__nextHasNoMarginBottom
						/>
						<RangeControl
							label={ __( 'Products shown on mobile (0 = all)', 'rivoblocks' ) }
							value={ attributes.countMobile }
							min={ 0 }
							max={ 24 }
							onChange={ set( 'countMobile' ) }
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
					<PanelBody title={ __( 'Card', 'rivoblocks' ) } initialOpen={ false }>
						<ToggleControl
							label={ __( 'Show badge', 'rivoblocks' ) }
							checked={ attributes.showBadge }
							onChange={ set( 'showBadge' ) }
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Tag that shows the "HOT" badge', 'rivoblocks' ) }
							value={ attributes.hotTag }
							onChange={ set( 'hotTag' ) }
							__nextHasNoMarginBottom
						/>
						{ attributes.inherit && (
							<>
								<ToggleControl
									label={ __( 'Show toolbar (Show, Filter, Sort)', 'rivoblocks' ) }
									checked={ attributes.showToolbar }
									onChange={ set( 'showToolbar' ) }
									__nextHasNoMarginBottom
								/>
								<ToggleControl
									label={ __( 'Show pagination', 'rivoblocks' ) }
									checked={ attributes.showPagination }
									onChange={ set( 'showPagination' ) }
									__nextHasNoMarginBottom
								/>
							</>
						) }
						<ToggleControl
							label={ __( 'Show button', 'rivoblocks' ) }
							checked={ attributes.showButton }
							onChange={ set( 'showButton' ) }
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
