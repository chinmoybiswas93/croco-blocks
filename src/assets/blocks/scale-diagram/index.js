import { registerBlockType } from '@wordpress/blocks';
import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
	RangeControl,
	Button,
	Flex,
	FlexItem,
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import './style.scss';
import './editor.scss';
import { InspectorTabs } from '../../components/inspector/InspectorTabs/InspectorTabs';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';
import { getFeatureStyle } from '../../features';
import { getInstanceWrapperClassString } from '../../utils/rivoInstanceCssSelectors';

const NEW_ITEM = { label: '', width: 1000, height: 1000, note: '', group: '', labelPosition: 'none' };

const ItemFields = ( { item, index, count, onChange, onMove, onRemove } ) => {
	const set = ( key ) => ( value ) => onChange( { ...item, [ key ]: value } );
	const num = ( key ) => ( value ) => onChange( { ...item, [ key ]: Math.max( 0, parseFloat( value ) || 0 ) } );
	return (
		<PanelBody
			title={ item.label || `${ item.width } × ${ item.height }` }
			initialOpen={ false }
		>
			<TextControl
				label={ __( 'Label', 'rivoblocks' ) }
				help={ __( 'Empty = “width × height”.', 'rivoblocks' ) }
				value={ item.label }
				onChange={ set( 'label' ) }
				__nextHasNoMarginBottom
			/>
			<Flex>
				<FlexItem isBlock>
					<NumberControl label={ __( 'Width', 'rivoblocks' ) } value={ item.width } min={ 0 } onChange={ num( 'width' ) } />
				</FlexItem>
				<FlexItem isBlock>
					<NumberControl label={ __( 'Height', 'rivoblocks' ) } value={ item.height } min={ 0 } onChange={ num( 'height' ) } />
				</FlexItem>
			</Flex>
			<TextControl
				label={ __( 'Group', 'rivoblocks' ) }
				help={ __( 'Nested arrangement: items with the same group share a corner; groups stack.', 'rivoblocks' ) }
				value={ item.group }
				onChange={ set( 'group' ) }
				__nextHasNoMarginBottom
			/>
			<SelectControl
				label={ __( 'Size label in the drawing', 'rivoblocks' ) }
				value={ item.labelPosition }
				options={ [
					{ label: __( 'None', 'rivoblocks' ), value: 'none' },
					{ label: __( 'After the box', 'rivoblocks' ), value: 'end' },
					{ label: __( 'Under the box', 'rivoblocks' ), value: 'below' },
				] }
				onChange={ set( 'labelPosition' ) }
				__nextHasNoMarginBottom
			/>
			<TextControl
				label={ __( 'Readout note', 'rivoblocks' ) }
				help={ __( 'Replaces the area line for this item.', 'rivoblocks' ) }
				value={ item.note }
				onChange={ set( 'note' ) }
				__nextHasNoMarginBottom
			/>
			<Flex justify="flex-start">
				<Button size="small" variant="secondary" disabled={ index === 0 } onClick={ () => onMove( -1 ) }>
					{ __( 'Move up', 'rivoblocks' ) }
				</Button>
				<Button size="small" variant="secondary" disabled={ index === count - 1 } onClick={ () => onMove( 1 ) }>
					{ __( 'Move down', 'rivoblocks' ) }
				</Button>
				<Button size="small" variant="secondary" isDestructive onClick={ onRemove }>
					{ __( 'Remove', 'rivoblocks' ) }
				</Button>
			</Flex>
		</PanelBody>
	);
};

registerBlockType( metadata.name, {
	edit: ( { attributes: a, setAttributes } ) => {
		const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
		const blockProps = useBlockProps( {
			className: [ 'rivoblocks-ssr-editor-root', getInstanceWrapperClassString( metadata.name, a ) ].join( ' ' ),
			style: getFeatureStyle( metadata.name, a ),
		} );
		const items = Array.isArray( a.items ) ? a.items : [];
		const setItems = ( next ) => setAttributes( { items: next } );

		const settings = (
			<>
				<PanelBody title={ __( 'Sizes', 'rivoblocks' ) } initialOpen={ true }>
					<SelectControl
						label={ __( 'Unit (all items)', 'rivoblocks' ) }
						value={ a.unit }
						options={ [ 'mm', 'cm', 'm', 'in' ].map( ( u ) => ( { label: u, value: u } ) ) }
						onChange={ set( 'unit' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Arrangement', 'rivoblocks' ) }
						value={ a.arrangement }
						options={ [
							{ label: __( 'Nested (shared corner, per group)', 'rivoblocks' ), value: 'nested' },
							{ label: __( 'Side by side', 'rivoblocks' ), value: 'row' },
						] }
						onChange={ set( 'arrangement' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Selected at load', 'rivoblocks' ) }
						value={ String( a.highlight ) }
						options={ [ { label: __( 'None', 'rivoblocks' ), value: '-1' } ].concat(
							items.map( ( it, i ) => ( { label: it.label || `${ it.width } × ${ it.height }`, value: String( i ) } ) )
						) }
						onChange={ ( v ) => setAttributes( { highlight: parseInt( v, 10 ) } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				{ items.map( ( item, i ) => (
					<ItemFields
						key={ i }
						item={ item }
						index={ i }
						count={ items.length }
						onChange={ ( next ) => setItems( items.map( ( it, j ) => ( j === i ? next : it ) ) ) }
						onMove={ ( d ) => {
							const next = [ ...items ];
							[ next[ i ], next[ i + d ] ] = [ next[ i + d ], next[ i ] ];
							setItems( next );
						} }
						onRemove={ () => setItems( items.filter( ( _, j ) => j !== i ) ) }
					/>
				) ) }
				<PanelBody>
					<Button variant="secondary" onClick={ () => setItems( [ ...items, { ...NEW_ITEM } ] ) }>
						{ __( 'Add a size', 'rivoblocks' ) }
					</Button>
				</PanelBody>
				<PanelBody title={ __( 'Ruler', 'rivoblocks' ) } initialOpen={ false }>
					<ToggleControl label={ __( 'Show the ruler', 'rivoblocks' ) } checked={ a.showRuler } onChange={ set( 'showRuler' ) } __nextHasNoMarginBottom />
					{ a.showRuler && (
						<>
							<NumberControl label={ sprintf( /* translators: %s: unit */ __( 'Tick every (%s)', 'rivoblocks' ), a.unit ) } value={ a.rulerStep } min={ 0 } onChange={ ( v ) => setAttributes( { rulerStep: parseFloat( v ) || 1000 } ) } />
							<RangeControl label={ __( 'Label every N ticks', 'rivoblocks' ) } value={ a.rulerMajorEvery } min={ 1 } max={ 10 } onChange={ ( v ) => setAttributes( { rulerMajorEvery: v || 1 } ) } __nextHasNoMarginBottom />
							<NumberControl label={ __( 'Divide labels by', 'rivoblocks' ) } help={ __( 'e.g. 1000 to show mm as m', 'rivoblocks' ) } value={ a.rulerDivisor } min={ 0 } onChange={ ( v ) => setAttributes( { rulerDivisor: parseFloat( v ) || 1 } ) } />
							<TextControl label={ __( 'Label unit', 'rivoblocks' ) } value={ a.rulerUnit } onChange={ set( 'rulerUnit' ) } __nextHasNoMarginBottom />
						</>
					) }
				</PanelBody>
				<PanelBody title={ __( 'Readout and buttons', 'rivoblocks' ) } initialOpen={ false }>
					<ToggleControl label={ __( 'Size buttons', 'rivoblocks' ) } checked={ a.selectable } onChange={ set( 'selectable' ) } __nextHasNoMarginBottom />
					<TextControl label={ __( 'Buttons label', 'rivoblocks' ) } value={ a.legendLabel } onChange={ set( 'legendLabel' ) } __nextHasNoMarginBottom />
					<ToggleControl label={ __( 'Readout', 'rivoblocks' ) } checked={ a.showReadout } onChange={ set( 'showReadout' ) } __nextHasNoMarginBottom />
					<TextControl
						label={ __( 'Readout line', 'rivoblocks' ) }
						help={ __( '{area}, {areaUnit} (m² or ft²), {unit}', 'rivoblocks' ) }
						value={ a.readoutTemplate }
						onChange={ set( 'readoutTemplate' ) }
						__nextHasNoMarginBottom
					/>
					<RangeControl label={ __( 'Area decimals', 'rivoblocks' ) } value={ a.areaDecimals } min={ 0 } max={ 3 } onChange={ ( v ) => setAttributes( { areaDecimals: v ?? 1 } ) } __nextHasNoMarginBottom />
					<TextControl label={ __( 'Accessible title', 'rivoblocks' ) } value={ a.ariaLabel } onChange={ set( 'ariaLabel' ) } __nextHasNoMarginBottom />
					<TextControl label={ __( 'Caption', 'rivoblocks' ) } value={ a.caption } onChange={ set( 'caption' ) } __nextHasNoMarginBottom />
				</PanelBody>
			</>
		);

		const styles = (
			<PanelBody title={ __( 'Drawing', 'rivoblocks' ) } initialOpen={ true }>
				{ [
					[ 'lineColor', __( 'Box line', 'rivoblocks' ) ],
					[ 'highlightColor', __( 'Selected line', 'rivoblocks' ) ],
					[ 'highlightFill', __( 'Selected fill', 'rivoblocks' ) ],
					[ 'textColor', __( 'Labels', 'rivoblocks' ) ],
					[ 'readoutColor', __( 'Readout', 'rivoblocks' ) ],
				].map( ( [ key, label ] ) => (
					<ColorOpacityControl key={ key } label={ label } color={ a[ key ] } onChange={ ( v ) => setAttributes( { [ key ]: v || '' } ) } />
				) ) }
				<RangeControl label={ __( 'Max height (px, 0 = none)', 'rivoblocks' ) } value={ a.maxHeight } min={ 0 } max={ 1200 } onChange={ ( v ) => setAttributes( { maxHeight: v || 0 } ) } __nextHasNoMarginBottom />
				<TextControl
					label={ __( 'Button classes', 'rivoblocks' ) }
					help={ __( 'Your theme’s own button component classes.', 'rivoblocks' ) }
					value={ a.buttonClassName }
					onChange={ set( 'buttonClassName' ) }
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
