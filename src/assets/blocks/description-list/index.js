import { registerBlockType } from '@wordpress/blocks';
import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	BlockControls,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToolbarButton,
	Button,
	Flex,
	FlexItem,
} from '@wordpress/components';
import { plus } from '@wordpress/icons';
import metadata from './block.json';
import './editor.scss';

const EMPTY = { term: '', description: '', descriptionClass: '' };

/**
 * A semantic <dl>: each row is a <div><dt>term</dt><dd>description</dd></div>, so a theme can
 * lay rows out as a grid. Static markup: the content lives in the post, not in attributes.
 */
registerBlockType( metadata.name, {
	edit( { attributes, setAttributes } ) {
		const items = attributes.items && attributes.items.length ? attributes.items : [ EMPTY ];
		const update = ( index, patch ) =>
			setAttributes( {
				items: items.map( ( item, i ) => ( i === index ? { ...item, ...patch } : item ) ),
			} );
		const add = ( after = items.length - 1 ) =>
			setAttributes( {
				items: [ ...items.slice( 0, after + 1 ), { ...EMPTY }, ...items.slice( after + 1 ) ],
			} );
		const remove = ( index ) =>
			setAttributes( { items: items.length > 1 ? items.filter( ( _, i ) => i !== index ) : [ { ...EMPTY } ] } );
		const move = ( index, to ) => {
			if ( to < 0 || to >= items.length ) {
				return;
			}
			const next = [ ...items ];
			const [ row ] = next.splice( index, 1 );
			next.splice( to, 0, row );
			setAttributes( { items: next } );
		};

		return (
			<>
				<BlockControls group="block">
					<ToolbarButton icon={ plus } label={ __( 'Add row', 'rivoblocks' ) } onClick={ () => add() } />
				</BlockControls>
				<InspectorControls>
					{ items.map( ( item, index ) => (
						<PanelBody
							key={ index }
							title={
								// translators: %d: row number.
								sprintf( __( 'Row %d', 'rivoblocks' ), index + 1 )
							}
							initialOpen={ false }
						>
							<TextControl
								label={ __( 'Description CSS class', 'rivoblocks' ) }
								help={ __( 'Optional class on this row’s description (<dd>).', 'rivoblocks' ) }
								value={ item.descriptionClass || '' }
								onChange={ ( value ) => update( index, { descriptionClass: value } ) }
								__nextHasNoMarginBottom
							/>
							<Flex justify="flex-start" style={ { marginTop: 12 } }>
								<FlexItem>
									<Button size="small" variant="secondary" disabled={ 0 === index } onClick={ () => move( index, index - 1 ) }>
										{ __( 'Move up', 'rivoblocks' ) }
									</Button>
								</FlexItem>
								<FlexItem>
									<Button size="small" variant="secondary" disabled={ index === items.length - 1 } onClick={ () => move( index, index + 1 ) }>
										{ __( 'Move down', 'rivoblocks' ) }
									</Button>
								</FlexItem>
								<FlexItem>
									<Button size="small" variant="secondary" onClick={ () => add( index ) }>
										{ __( 'Add below', 'rivoblocks' ) }
									</Button>
								</FlexItem>
								<FlexItem>
									<Button size="small" isDestructive variant="secondary" onClick={ () => remove( index ) }>
										{ __( 'Remove', 'rivoblocks' ) }
									</Button>
								</FlexItem>
							</Flex>
						</PanelBody>
					) ) }
				</InspectorControls>
				<dl { ...useBlockProps() }>
					{ items.map( ( item, index ) => (
						<div key={ index }>
							<RichText
								tagName="dt"
								value={ item.term }
								onChange={ ( value ) => update( index, { term: value } ) }
								placeholder={ __( 'Term', 'rivoblocks' ) }
								allowedFormats={ [ 'core/bold', 'core/italic', 'core/link' ] }
							/>
							<RichText
								tagName="dd"
								className={ item.descriptionClass || undefined }
								value={ item.description }
								onChange={ ( value ) => update( index, { description: value } ) }
								placeholder={ __( 'Description', 'rivoblocks' ) }
							/>
						</div>
					) ) }
				</dl>
			</>
		);
	},

	save( { attributes } ) {
		const items = attributes.items || [];
		return (
			<dl { ...useBlockProps.save() }>
				{ items.map( ( item, index ) => (
					<div key={ index }>
						<RichText.Content tagName="dt" value={ item.term } />
						<RichText.Content tagName="dd" className={ item.descriptionClass || undefined } value={ item.description } />
					</div>
				) ) }
			</dl>
		);
	},
} );
