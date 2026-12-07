import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
	RangeControl,
	FormTokenField,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import './style.scss';
import './editor.scss';
import { InspectorTabs } from '../../components/inspector/InspectorTabs/InspectorTabs';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';
import { getFeatureStyle } from '../../features';
import { getInstanceWrapperClassString } from '../../utils/rivoInstanceCssSelectors';

const decode = ( s ) =>
	new DOMParser().parseFromString( String( s ?? '' ), 'text/html' ).documentElement.textContent;

/** Manual tabs as "Label | key" lines (key optional). */
const tabsToText = ( tabs ) =>
	( tabs || [] ).map( ( t ) => ( t.key ? `${ t.label } | ${ t.key }` : t.label ) ).join( '\n' );
const textToTabs = ( text ) =>
	String( text )
		.split( '\n' )
		.map( ( line ) => line.split( '|' ).map( ( p ) => p.trim() ) )
		.filter( ( [ label ] ) => label )
		.map( ( [ label, key ] ) => ( { label, key: key || '' } ) );

const TermTokens = ( { label, taxonomy, value, onChange } ) => {
	const terms = useSelect(
		( select ) =>
			taxonomy
				? select( coreStore ).getEntityRecords( 'taxonomy', taxonomy, { per_page: 100, hide_empty: false, _fields: 'id,name' } )
				: [],
		[ taxonomy ]
	);
	const list = terms || [];
	const byId = new Map( list.map( ( t ) => [ t.id, decode( t.name ) ] ) );
	const byName = new Map( list.map( ( t ) => [ decode( t.name ), t.id ] ) );
	return (
		<FormTokenField
			label={ label }
			value={ ( value || [] ).map( ( id ) => byId.get( id ) ).filter( Boolean ) }
			suggestions={ [ ...byName.keys() ] }
			onChange={ ( names ) => onChange( names.map( ( n ) => byName.get( n ) ).filter( Boolean ) ) }
			__experimentalExpandOnFocus
			__nextHasNoMarginBottom
		/>
	);
};

registerBlockType( metadata.name, {
	edit: ( { attributes: a, setAttributes } ) => {
		const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
		const blockProps = useBlockProps( {
			className: [ 'rivoblocks-ssr-editor-root', getInstanceWrapperClassString( metadata.name, a ) ].join( ' ' ),
			style: getFeatureStyle( metadata.name, a ),
		} );
		const taxonomies = useSelect(
			( select ) => select( coreStore ).getTaxonomies( { per_page: -1 } ),
			[]
		);
		const taxOptions = ( taxonomies || [] )
			.filter( ( t ) => t.visibility?.public !== false && t.slug !== 'nav_menu' )
			.map( ( t ) => ( { label: decode( t.name ), value: t.slug } ) );
		const defaultPrefix =
			a.source === 'manual' ? 'is-' : a.taxonomy === 'category' ? 'category-' : a.taxonomy === 'post_tag' ? 'tag-' : `${ a.taxonomy }-`;

		const settings = (
			<>
				<PanelBody title={ __( 'Tabs', 'rivoblocks' ) } initialOpen={ true }>
					<SelectControl
						label={ __( 'Tabs from', 'rivoblocks' ) }
						value={ a.source }
						options={ [
							{ label: __( 'Taxonomy terms', 'rivoblocks' ), value: 'taxonomy' },
							{ label: __( 'Manual list', 'rivoblocks' ), value: 'manual' },
						] }
						onChange={ set( 'source' ) }
						__nextHasNoMarginBottom
					/>
					{ a.source === 'taxonomy' ? (
						<>
							<SelectControl
								label={ __( 'Taxonomy', 'rivoblocks' ) }
								value={ a.taxonomy }
								options={ taxOptions.length ? taxOptions : [ { label: a.taxonomy, value: a.taxonomy } ] }
								onChange={ ( v ) => setAttributes( { taxonomy: v, terms: [], excludeTerms: [] } ) }
								__nextHasNoMarginBottom
							/>
							<TermTokens
								label={ __( 'Only these terms (empty = all)', 'rivoblocks' ) }
								taxonomy={ a.taxonomy }
								value={ a.terms }
								onChange={ set( 'terms' ) }
							/>
							<TermTokens
								label={ __( 'Leave out', 'rivoblocks' ) }
								taxonomy={ a.taxonomy }
								value={ a.excludeTerms }
								onChange={ set( 'excludeTerms' ) }
							/>
							<SelectControl
								label={ __( 'Order', 'rivoblocks' ) }
								value={ a.orderBy }
								options={ [
									{ label: __( 'Name', 'rivoblocks' ), value: 'name' },
									{ label: __( 'Post count', 'rivoblocks' ), value: 'count' },
									{ label: __( 'As listed above', 'rivoblocks' ), value: 'include' },
								] }
								onChange={ set( 'orderBy' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) : (
						<TextareaControl
							label={ __( 'Tabs, one per line: Label | key', 'rivoblocks' ) }
							help={ __( 'An item matches when it has the class prefix + key. Without a key, the label is turned into one.', 'rivoblocks' ) }
							value={ tabsToText( a.manualTabs ) }
							onChange={ ( v ) => setAttributes( { manualTabs: textToTabs( v ) } ) }
							__nextHasNoMarginBottom
						/>
					) }
					<TextControl
						label={ __( 'Item class prefix', 'rivoblocks' ) }
						help={ __( 'Default: ', 'rivoblocks' ) + defaultPrefix }
						placeholder={ defaultPrefix }
						value={ a.classPrefix }
						onChange={ set( 'classPrefix' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl label={ __( 'Show an “All” tab', 'rivoblocks' ) } checked={ a.showAll } onChange={ set( 'showAll' ) } __nextHasNoMarginBottom />
					{ a.showAll && (
						<TextControl label={ __( 'All tab label', 'rivoblocks' ) } value={ a.allLabel } onChange={ set( 'allLabel' ) } __nextHasNoMarginBottom />
					) }
					<TextControl
						label={ __( 'Start on tab (key)', 'rivoblocks' ) }
						help={ __( 'Empty = All, or the first tab.', 'rivoblocks' ) }
						value={ a.defaultKey }
						onChange={ set( 'defaultKey' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl label={ __( 'Show counts', 'rivoblocks' ) } checked={ a.showCounts } onChange={ set( 'showCounts' ) } __nextHasNoMarginBottom />
					<ToggleControl label={ __( 'Hide tabs with no items', 'rivoblocks' ) } checked={ a.hideEmpty } onChange={ set( 'hideEmpty' ) } __nextHasNoMarginBottom />
					<TextControl
						label={ __( 'Accessible name', 'rivoblocks' ) }
						placeholder={ __( 'Filter', 'rivoblocks' ) }
						value={ a.label }
						onChange={ set( 'label' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody title={ __( 'Target', 'rivoblocks' ) } initialOpen={ false }>
					<TextControl
						label={ __( 'Target selector', 'rivoblocks' ) }
						help={ __( 'Empty = the next block. Items are a Query Loop’s posts, a gallery’s images, or the target’s children.', 'rivoblocks' ) }
						value={ a.target }
						onChange={ set( 'target' ) }
						__nextHasNoMarginBottom
					/>
					<TextControl label={ __( 'Item selector (inside the target)', 'rivoblocks' ) } value={ a.itemSelector } onChange={ set( 'itemSelector' ) } __nextHasNoMarginBottom />
					<TextControl
						label={ __( 'Count these inside each item', 'rivoblocks' ) }
						help={ __( 'For grouped lists, e.g. .wp-block-post: counts distinct posts, so one shown in two groups counts once.', 'rivoblocks' ) }
						value={ a.countSelector }
						onChange={ set( 'countSelector' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Keep the tab in the URL', 'rivoblocks' ) }
						value={ a.urlSync }
						options={ [
							{ label: __( 'No', 'rivoblocks' ), value: 'none' },
							{ label: '?filter=key', value: 'query' },
							{ label: '#filter-key', value: 'hash' },
						] }
						onChange={ set( 'urlSync' ) }
						__nextHasNoMarginBottom
					/>
					{ a.urlSync !== 'none' && (
						<TextControl label={ __( 'URL parameter', 'rivoblocks' ) } value={ a.urlParam } onChange={ set( 'urlParam' ) } __nextHasNoMarginBottom />
					) }
				</PanelBody>
				<PanelBody title={ __( 'Status line', 'rivoblocks' ) } initialOpen={ false }>
					<ToggleControl
						label={ __( 'Show the count line', 'rivoblocks' ) }
						help={ __( 'It is always announced to screen readers.', 'rivoblocks' ) }
						checked={ a.showStatus }
						onChange={ set( 'showStatus' ) }
						__nextHasNoMarginBottom
					/>
					<TextControl label={ __( 'Noun, one', 'rivoblocks' ) } value={ a.statusSingular } onChange={ set( 'statusSingular' ) } __nextHasNoMarginBottom />
					<TextControl label={ __( 'Noun, many', 'rivoblocks' ) } value={ a.statusPlural } onChange={ set( 'statusPlural' ) } __nextHasNoMarginBottom />
					<TextControl
						label={ __( 'Text for “All” ({count} = number)', 'rivoblocks' ) }
						value={ a.statusAllText }
						onChange={ set( 'statusAllText' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</>
		);

		const styles = (
			<PanelBody title={ __( 'Buttons', 'rivoblocks' ) } initialOpen={ true }>
				<SelectControl
					label={ __( 'On small screens', 'rivoblocks' ) }
					value={ a.mobileBehavior }
					options={ [
						{ label: __( 'One scrolling row', 'rivoblocks' ), value: 'scroll' },
						{ label: __( 'Wrap', 'rivoblocks' ), value: 'wrap' },
					] }
					onChange={ set( 'mobileBehavior' ) }
					__nextHasNoMarginBottom
				/>
				{ [
					[ 'tabTextColor', __( 'Text', 'rivoblocks' ) ],
					[ 'tabBorderColor', __( 'Border', 'rivoblocks' ) ],
					[ 'activeBgColor', __( 'Active background', 'rivoblocks' ) ],
					[ 'activeTextColor', __( 'Active text', 'rivoblocks' ) ],
					[ 'countColor', __( 'Count', 'rivoblocks' ) ],
				].map( ( [ key, label ] ) => (
					<ColorOpacityControl key={ key } label={ label } color={ a[ key ] } onChange={ ( v ) => setAttributes( { [ key ]: v || '' } ) } />
				) ) }
				<RangeControl label={ __( 'Corner radius', 'rivoblocks' ) } value={ a.tabRadius } min={ 0 } max={ 40 } onChange={ ( v ) => setAttributes( { tabRadius: v || 0 } ) } __nextHasNoMarginBottom />
				<RangeControl label={ __( 'Gap', 'rivoblocks' ) } value={ a.gap } min={ 0 } max={ 40 } onChange={ ( v ) => setAttributes( { gap: v ?? 8 } ) } __nextHasNoMarginBottom />
				<TextControl
					label={ __( 'Button classes', 'rivoblocks' ) }
					help={ __( 'Your theme’s own button component classes; they win over the defaults.', 'rivoblocks' ) }
					value={ a.tabClassName }
					onChange={ set( 'tabClassName' ) }
					__nextHasNoMarginBottom
				/>
			</PanelBody>
		);

		return (
			<div { ...blockProps }>
				<InspectorTabs attributes={ a } setAttributes={ setAttributes } settings={ settings } styles={ styles } />
				<ServerSideRender block={ metadata.name } attributes={ a } skipBlockSupportAttributes />
			</div>
		);
	},
	save: () => null,
} );
