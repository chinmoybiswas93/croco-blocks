import { registerBlockType } from '@wordpress/blocks';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { __ } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import {
	getBorderCssVarsForEditor,
	getSpacingCssVarsForEditor,
} from '../../utils/spacingKeys';
import { getCoreStyleInlineFromAttributes } from '../../utils/blockStyleInline';
import { getAdvancedBackgroundStyle } from '../../utils/advancedBackground';
import {
	useBlockEditContext,
	useBlockProps,
	useSetting,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RadioControl,
	ToggleControl,
	Spinner,
	Placeholder,
} from '@wordpress/components';
import { InspectorTabs } from '../../components/inspector/InspectorTabs/InspectorTabs';
import { ResponsiveAlignmentControl } from '../../components/controls/ResponsiveAlignmentControl/ResponsiveAlignmentControl';
import { AlignmentControl } from '../../components/controls/AlignmentControl/AlignmentControl';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';
import { ResponsiveUnitControl } from '../../components/controls/ResponsiveUnitControl/ResponsiveUnitControl';
import { SliderUnitControl } from '../../components/controls/SliderUnitControl/SliderUnitControl';
import { useRivoInstanceKey } from '../../hooks/useRivoInstanceKey';
import { useRivoInstanceStylesheet } from '../../hooks/useRivoInstanceStylesheet';
import { buildRivoInstanceCssText } from '../../utils/rivoInstanceCssText';
import {
	getInstanceWrapperClassString,
	shouldUseExternalInstanceCss,
} from '../../utils/rivoInstanceCssSelectors';
import './style.scss';
import './editor.scss';

function parsePxIntForRange( raw, fallback ) {
	const n = parseInt(
		String( raw ?? '' ).replace( /px\s*$/i, '' ),
		10
	);
	return Number.isFinite( n ) ? n : fallback;
}

/** Parse px string for sliders; keeps 0. Uses fallback only when NaN (not for 0). */
function parsePxSliderInt( raw, fallbackIfNaN ) {
	const n = parseInt(
		String( raw ?? '' ).replace( /px\s*$/i, '' ),
		10
	);
	return Number.isNaN( n ) ? fallbackIfNaN : n;
}

const SLIDER_PX_UNITS = [ { value: 'px', label: 'px' } ];

const LINE_HEIGHT_UNITS = [
	{ value: 'px', label: 'px' },
	{ value: 'em', label: 'em' },
	{ value: 'rem', label: 'rem' },
];
const LINE_HEIGHT_FIRST = LINE_HEIGHT_UNITS[ 0 ].value;

const LETTER_SPACING_UNITS = [
	{ value: 'em', label: 'em' },
	{ value: 'rem', label: 'rem' },
	{ value: 'px', label: 'px' },
	{ value: '%', label: '%' },
];
const LETTER_SPACING_FIRST = LETTER_SPACING_UNITS[ 0 ].value;

registerBlockType( metadata.name, {
	edit: ( { attributes, setAttributes } ) => {
		const { clientId } = useBlockEditContext();
		const {
			menuId,
			itemSpacing,
			orientation,
			alignmentDesktop,
			alignmentTablet,
			alignmentMobile,
			submenuTextColor,
			submenuTextHoverColor,
			submenuAlignment,
			submenuTextAlignment,
			submenuOffsetTop,
			submenuHoverBackgroundColor,
			submenuItemPadding,
			mobileMenuTextColor,
			mobileMenuHoverTextColor,
			mobileSubmenuTextColor,
			mobileSubmenuHoverTextColor,
			offcanvasBackgroundColor,
			offcanvasMenuItemPaddingHorizontal,
			offcanvasMenuItemPaddingVertical,
			menuItemPadding,
			menuItemPaddingVertical,
			menuItemTextColor,
			menuItemTextHoverColor,
			menuItemFontSize,
			menuItemFontSizeDesktop,
			menuItemFontSizeTablet,
			menuItemFontSizeMobile,
			menuItemFontSizeUnit,
			menuItemFontWeight,
			menuItemLineHeight,
			menuItemLineHeightSet,
			menuItemLineHeightUnit,
			menuItemLetterSpacing,
			menuItemLetterSpacingValue,
			menuItemLetterSpacingSet,
			menuItemLetterSpacingUnit,
			enableToggle,
			toggleBreakpoint,
			toggleIconColor,
			toggleIconSize,
			toggleIconPadding,
			showDropdownIndicator,
			dropdownIndicatorGap,
			dropdownIndicatorSize,
		} = attributes;

		useRivoInstanceKey(
			attributes,
			setAttributes,
			clientId,
			metadata.name
		);

		// Theme.json's registered font-size scale — offered as a one-shot
		// preset starting value on the menu item font-size control.
		const fontSizePresets = useSetting( 'typography.fontSizes' );

		const instanceCssText = useMemo(
			() => buildRivoInstanceCssText( metadata.name, attributes ),
			[ attributes ]
		);

		const instanceStyleRef = useRivoInstanceStylesheet(
			metadata.name,
			attributes,
			instanceCssText
		);

		const useExternalInstanceCss = shouldUseExternalInstanceCss( attributes );

		const blockProps = useBlockProps( {
			ref: instanceStyleRef,
			className: [
				'rivoblocks-ssr-editor-root',
				getInstanceWrapperClassString( metadata.name, attributes ),
			]
				.filter( Boolean )
				.join( ' ' ),
			style: useExternalInstanceCss
				? undefined
				: {
						...getCoreStyleInlineFromAttributes(
							attributes.style
						),
						...getSpacingCssVarsForEditor( attributes ),
						...getBorderCssVarsForEditor( attributes ),
						...getAdvancedBackgroundStyle( attributes ),
				  },
		} );

		const menus = useSelect(
			( select ) =>
				select( coreStore ).getMenus( { per_page: -1 } ),
			[]
		);

		const isLoading = menus === null;

		const menuOptions = [
			{ label: __( '— Select a Menu —', 'rivoblocks' ), value: 0 },
		];

		const toValueString = ( value ) =>
			value === 0 || typeof value === 'number'
				? String( value )
				: value || '';

		const menuItemFontValues = useMemo( () => {
			let desktopNum = menuItemFontSizeDesktop ?? 0;
			if (
				( ! desktopNum ||
					parseFloat( String( desktopNum ), 10 ) <= 0 ) &&
				menuItemFontSize
			) {
				const m = String( menuItemFontSize )
					.trim()
					.match( /^([\d.]+)/ );
				if ( m ) {
					desktopNum = parseFloat( m[ 1 ], 10 ) || 0;
				}
			}
			return {
				desktop: toValueString( desktopNum ),
				tablet: toValueString( menuItemFontSizeTablet ?? 0 ),
				mobile: toValueString( menuItemFontSizeMobile ?? 0 ),
			};
		}, [
			menuItemFontSizeDesktop,
			menuItemFontSizeTablet,
			menuItemFontSizeMobile,
			menuItemFontSize,
		] );

		const menuItemLineHeightSetResolved = useMemo( () => {
			if ( menuItemLineHeightSet === true ) {
				return true;
			}
			if ( menuItemLineHeightSet === false ) {
				return false;
			}
			return (
				( menuItemLineHeight ?? 0 ) > 0 ||
				( menuItemLineHeightUnit || '' ) !== ''
			);
		}, [
			menuItemLineHeightSet,
			menuItemLineHeight,
			menuItemLineHeightUnit,
		] );

		const menuItemLetterSpacingSetResolved = useMemo( () => {
			if ( menuItemLetterSpacingSet === true ) {
				return true;
			}
			if ( menuItemLetterSpacingSet === false ) {
				return false;
			}
			return (
				( menuItemLetterSpacingValue ?? 0 ) !== 0 ||
				( menuItemLetterSpacingUnit || '' ) !== '' ||
				( menuItemLetterSpacing || '' ).trim() !== ''
			);
		}, [
			menuItemLetterSpacingSet,
			menuItemLetterSpacingValue,
			menuItemLetterSpacingUnit,
			menuItemLetterSpacing,
		] );

		const letterSpacingSliderBounds = useMemo( () => {
			const u = (
				menuItemLetterSpacingUnit || LETTER_SPACING_FIRST
			).toLowerCase();
			if ( u === 'px' ) {
				return {
					min: -5,
					max: 25,
					step: 0.5,
					allowNegative: true,
				};
			}
			if ( u === '%' ) {
				return {
					min: -10,
					max: 30,
					step: 0.5,
					allowNegative: true,
				};
			}
			if ( u === 'rem' ) {
				return {
					min: -0.2,
					max: 0.5,
					step: 0.005,
					allowNegative: true,
				};
			}
			return {
				min: -0.2,
				max: 0.5,
				step: 0.005,
				allowNegative: true,
			};
		}, [ menuItemLetterSpacingUnit ] );

		const lineHeightSliderBounds = useMemo( () => {
			const u = ( menuItemLineHeightUnit || LINE_HEIGHT_FIRST ).toLowerCase();
			if ( u === 'px' ) {
				/* 0 = no custom line-height; slider min aligns thumb with value 0. */
				return { min: 0, max: 96, step: 1 };
			}
			return { min: 0.8, max: 3, step: 0.05 };
		}, [ menuItemLineHeightUnit ] );

		const lineHeightUnitResolved = ( () => {
			const u = (
				menuItemLineHeightUnit || LINE_HEIGHT_FIRST
			).toLowerCase();
			return [ 'px', 'em', 'rem' ].includes( u ) ? u : LINE_HEIGHT_FIRST;
		} )();

		if ( menus ) {
			menus.forEach( ( menu ) => {
				menuOptions.push( { label: menu.name, value: menu.id } );
			} );
		}

		const settingsContent = (
			<>
				<PanelBody
					title={ __( 'Menu Settings', 'rivoblocks' ) }
					initialOpen={ true }
				>
					{ isLoading ? (
						<Spinner />
					) : (
						<SelectControl
							label={ __( 'Select Menu', 'rivoblocks' ) }
							value={ menuId }
							options={ menuOptions }
							onChange={ ( value ) =>
								setAttributes( {
									menuId: parseInt( value, 10 ),
								} )
							}
						/>
					) }
					<RadioControl
						label={ __( 'Orientation', 'rivoblocks' ) }
						selected={ orientation }
						options={ [
							{
								label: __( 'Horizontal', 'rivoblocks' ),
								value: 'horizontal',
							},
							{
								label: __( 'Vertical', 'rivoblocks' ),
								value: 'vertical',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { orientation: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Toggle Menu Settings', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Enable toggle / off-canvas menu',
							'rivoblocks'
						) }
						checked={ !! enableToggle }
						onChange={ ( value ) =>
							setAttributes( { enableToggle: value } )
						}
						help={ __(
							'Below the chosen breakpoint, show a hamburger button and off-canvas menu instead of the horizontal navigation.',
							'rivoblocks'
						) }
					/>
					{ enableToggle && (
						<>
							<SelectControl
								label={ __(
									'Toggle from breakpoint',
									'rivoblocks'
								) }
								value={ toggleBreakpoint || 'mobile' }
								options={ [
									{
										label: __(
											'Tablet and below',
											'rivoblocks'
										),
										value: 'tablet',
									},
									{
										label: __(
											'Mobile only',
											'rivoblocks'
										),
										value: 'mobile',
									},
								] }
								onChange={ ( value ) =>
									setAttributes( {
										toggleBreakpoint: value,
									} )
								}
								help={ __(
									'Choose the viewport width from which the hamburger / off-canvas menu is used.',
									'rivoblocks'
								) }
							/>
							<ColorOpacityControl
								label={ __(
									'Toggle icon color',
									'rivoblocks'
								) }
								color={ toggleIconColor }
								onChange={ ( value ) =>
									setAttributes( {
										toggleIconColor: value,
									} )
								}
							/>
							<SliderUnitControl
								label={ __(
									'Toggle icon size',
									'rivoblocks'
								) }
								value={ parsePxSliderInt(
									toggleIconSize,
									18
								) }
								unit="px"
								units={ SLIDER_PX_UNITS }
								min={ 12 }
								max={ 32 }
								step={ 1 }
								help={ __(
									'Controls the width of the hamburger bars.',
									'rivoblocks'
								) }
								onChange={ ( { value } ) =>
									setAttributes( {
										toggleIconSize: `${ value || 0 }px`,
									} )
								}
							/>
							<SliderUnitControl
								label={ __(
									'Toggle button padding',
									'rivoblocks'
								) }
								value={ parsePxSliderInt(
									toggleIconPadding,
									0
								) }
								unit="px"
								units={ SLIDER_PX_UNITS }
								min={ 0 }
								max={ 16 }
								step={ 1 }
								help={ __(
									'Inner padding around the icon inside the button.',
									'rivoblocks'
								) }
								onChange={ ( { value } ) =>
									setAttributes( {
										toggleIconPadding: `${ value || 0 }px`,
									} )
								}
							/>
						</>
					) }
				</PanelBody>
			</>
		);

		const stylesContent = (
			<>
				<PanelBody
					title={ __( 'Menu text', 'rivoblocks' ) }
					initialOpen={ true }
				>
					<p className="components-base-control__label">
						{ __( 'Colors', 'rivoblocks' ) }
					</p>
					<ColorOpacityControl
						label={ __( 'Top-level text', 'rivoblocks' ) }
						color={ menuItemTextColor || '' }
						onChange={ ( value ) =>
							setAttributes( { menuItemTextColor: value || '' } )
						}
						hoverColor={ menuItemTextHoverColor || '' }
						onHoverChange={ ( value ) =>
							setAttributes( {
								menuItemTextHoverColor: value || '',
							} )
						}
					/>
					<p className="components-base-control__label rb-navigation-inspector__section-heading">
						{ __( 'Typography', 'rivoblocks' ) }
					</p>
					<ResponsiveUnitControl
						label={ __( 'Font size', 'rivoblocks' ) }
						values={ menuItemFontValues }
						unit={ menuItemFontSizeUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
							{ value: '%', label: '%' },
						] }
						presets={ fontSizePresets }
						min={ 8 }
						max={ 96 }
						step={ 1 }
						onChange={ ( next ) => {
							const desk =
								next.values.desktop !== ''
									? parseFloat( next.values.desktop ) || 0
									: 0;
							const u = next.unit || 'px';
							setAttributes( {
								menuItemFontSizeDesktop:
									next.values.desktop !== ''
										? parseFloat( next.values.desktop ) ||
										  0
										: 0,
								menuItemFontSizeTablet:
									next.values.tablet !== ''
										? parseFloat( next.values.tablet ) ||
										  0
										: 0,
								menuItemFontSizeMobile:
									next.values.mobile !== ''
										? parseFloat( next.values.mobile ) ||
										  0
										: 0,
								menuItemFontSizeUnit: u,
								menuItemFontSize:
									desk > 0 ? `${ desk }${ u }` : '',
							} );
						} }
					/>
					<SelectControl
						label={ __( 'Font weight', 'rivoblocks' ) }
						value={ menuItemFontWeight || '' }
						options={ [
							{
								label: __(
									'Default (inherit)',
									'rivoblocks'
								),
								value: '',
							},
							{ label: '400', value: '400' },
							{ label: '500', value: '500' },
							{ label: '600', value: '600' },
							{ label: '700', value: '700' },
						] }
						onChange={ ( value ) =>
							setAttributes( { menuItemFontWeight: value || '' } )
						}
						__nextHasNoMarginBottom
					/>
					<SliderUnitControl
						label={ __( 'Line height', 'rivoblocks' ) }
						value={
							menuItemLineHeightSetResolved
								? menuItemLineHeight
								: null
						}
						unit={ lineHeightUnitResolved }
						units={ LINE_HEIGHT_UNITS }
						min={ lineHeightSliderBounds.min }
						max={ lineHeightSliderBounds.max }
						step={ lineHeightSliderBounds.step }
						emptyWhenUnset
						unsetSliderValue={
							lineHeightUnitResolved === 'px'
								? undefined
								: 1.2
						}
						numberPlaceholder={
							lineHeightUnitResolved === 'px' ? '24' : '1.2'
						}
						onChange={ ( {
							value,
							unit,
							inputCleared,
						} ) => {
							if ( inputCleared ) {
								setAttributes( {
									menuItemLineHeightSet: false,
									menuItemLineHeight: 0,
									menuItemLineHeightUnit: '',
								} );
								return;
							}
							let v = value;
							if (
								typeof v !== 'number' ||
								Number.isNaN( v )
							) {
								v = parseFloat( String( v ), 10 );
							}
							if ( ! Number.isFinite( v ) ) {
								return;
							}
							const prevU =
								menuItemLineHeightUnit || LINE_HEIGHT_FIRST;
							const nextU = [ 'px', 'em', 'rem' ].includes(
								( unit || '' ).toLowerCase()
							)
								? unit
								: LINE_HEIGHT_FIRST;

							if ( ! menuItemLineHeightSetResolved ) {
								if ( v === 0 ) {
									if (
										nextU.toLowerCase() !==
										prevU.toLowerCase()
									) {
										setAttributes( {
											menuItemLineHeightUnit:
												nextU === LINE_HEIGHT_FIRST
													? ''
													: nextU,
										} );
									} else {
										setAttributes( {
											menuItemLineHeightSet: true,
											menuItemLineHeight: 0,
											menuItemLineHeightUnit: nextU,
										} );
									}
									return;
								}
								let nextV = v;
								if ( prevU !== nextU ) {
									if (
										nextU === 'px' &&
										v > 0 &&
										v <= 4
									) {
										nextV = Math.min(
											96,
											Math.max(
												0,
												Math.round( v * 16 )
											)
										);
									} else if (
										prevU === 'px' &&
										nextU !== 'px' &&
										v > 0
									) {
										nextV =
											Math.round(
												( v / 16 ) * 100
											) / 100;
										if ( nextV < 0.8 ) {
											nextV = 1.2;
										}
									}
								}
								setAttributes( {
									menuItemLineHeightSet: true,
									menuItemLineHeight: nextV,
									menuItemLineHeightUnit: nextU,
								} );
								return;
							}

							let nextV = v;
							if ( prevU !== nextU ) {
								if ( nextU === 'px' && v > 0 && v <= 4 ) {
									nextV = Math.min(
										96,
										Math.max(
											0,
											Math.round( v * 16 )
										)
									);
								} else if (
									prevU === 'px' &&
									nextU !== 'px' &&
									v > 0
								) {
									nextV =
										Math.round( ( v / 16 ) * 100 ) /
										100;
									if ( nextV < 0.8 ) {
										nextV = 1.2;
									}
								}
							}
							setAttributes( {
								menuItemLineHeightSet: true,
								menuItemLineHeight: nextV,
								menuItemLineHeightUnit: nextU,
							} );
						} }
						help={ __(
							'Px sets a fixed line height. Em and rem are relative to font size. Leave empty for the default (normal). Use 0 for zero line height.',
							'rivoblocks'
						) }
					/>
					<SliderUnitControl
						label={ __( 'Letter spacing', 'rivoblocks' ) }
						value={
							menuItemLetterSpacingSetResolved
								? menuItemLetterSpacingValue
								: null
						}
						unit={
							menuItemLetterSpacingUnit || LETTER_SPACING_FIRST
						}
						units={ LETTER_SPACING_UNITS }
						min={ letterSpacingSliderBounds.min }
						max={ letterSpacingSliderBounds.max }
						step={ letterSpacingSliderBounds.step }
						allowNegative={
							letterSpacingSliderBounds.allowNegative
						}
						emptyWhenUnset
						numberPlaceholder="0"
						onChange={ ( {
							value,
							unit,
							inputCleared,
						} ) => {
							if ( inputCleared ) {
								setAttributes( {
									menuItemLetterSpacingSet: false,
									menuItemLetterSpacingValue: 0,
									menuItemLetterSpacingUnit: '',
									menuItemLetterSpacing: '',
								} );
								return;
							}
							const prevU =
								menuItemLetterSpacingUnit ||
								LETTER_SPACING_FIRST;
							const nextU = unit || LETTER_SPACING_FIRST;

							if ( ! menuItemLetterSpacingSetResolved ) {
								if ( value === 0 ) {
									if (
										nextU.toLowerCase() !==
										prevU.toLowerCase()
									) {
										setAttributes( {
											menuItemLetterSpacingUnit:
												nextU ===
												LETTER_SPACING_FIRST
													? ''
													: nextU,
											menuItemLetterSpacing: '',
										} );
									} else {
										setAttributes( {
											menuItemLetterSpacingSet: true,
											menuItemLetterSpacingValue: 0,
											menuItemLetterSpacingUnit: nextU,
											menuItemLetterSpacing: '',
										} );
									}
									return;
								}
								setAttributes( {
									menuItemLetterSpacingSet: true,
									menuItemLetterSpacingValue: value,
									menuItemLetterSpacingUnit: nextU,
									menuItemLetterSpacing: '',
								} );
								return;
							}

							setAttributes( {
								menuItemLetterSpacingSet: true,
								menuItemLetterSpacingValue: value,
								menuItemLetterSpacingUnit: nextU,
								menuItemLetterSpacing: '',
							} );
						} }
						help={ __(
							'Leave empty for the default (normal). Use 0 for no extra spacing. Legacy letter-spacing text is used if present.',
							'rivoblocks'
						) }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Spacing', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<SliderUnitControl
						label={ __(
							'Space between items',
							'rivoblocks'
						) }
						value={ parsePxSliderInt( itemSpacing, 20 ) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 80 }
						step={ 2 }
						onChange={ ( { value } ) =>
							setAttributes( {
								itemSpacing: `${ value || 0 }px`,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Menu item padding (horizontal)',
							'rivoblocks'
						) }
						help={ __(
							'Padding for top-level menu links in horizontal layout.',
							'rivoblocks'
						) }
						value={ parsePxSliderInt( menuItemPadding, 0 ) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 40 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								menuItemPadding: `${ value || 0 }px`,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Menu item padding (vertical)',
							'rivoblocks'
						) }
						help={ __(
							'Padding for top-level menu links (top & bottom).',
							'rivoblocks'
						) }
						value={ parsePxSliderInt(
							menuItemPaddingVertical,
							0
						) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 40 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								menuItemPaddingVertical: `${ value || 0 }px`,
							} )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Alignment', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<ResponsiveAlignmentControl
						label={ __(
							'Horizontal alignment',
							'rivoblocks'
						) }
						values={ {
							desktop: alignmentDesktop || 'left',
							tablet: alignmentTablet || '',
							mobile: alignmentMobile || '',
						} }
						onChange={ ( nextValues ) =>
							setAttributes( {
								alignmentDesktop: nextValues.desktop,
								alignmentTablet: nextValues.tablet,
								alignmentMobile: nextValues.mobile,
							} )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Dropdown Settings', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<p className="components-base-control__label">
						{ __( 'Colors', 'rivoblocks' ) }
					</p>
					<ColorOpacityControl
						label={ __(
							'Dropdown text color',
							'rivoblocks'
						) }
						color={ submenuTextColor }
						onChange={ ( value ) =>
							setAttributes( { submenuTextColor: value } )
						}
						hoverColor={ submenuTextHoverColor }
						onHoverChange={ ( value ) =>
							setAttributes( {
								submenuTextHoverColor: value,
							} )
						}
					/>
					<ColorOpacityControl
						label={ __(
							'Dropdown hover background',
							'rivoblocks'
						) }
						color={ submenuHoverBackgroundColor }
						onChange={ ( value ) =>
							setAttributes( {
								submenuHoverBackgroundColor: value,
							} )
						}
					/>

					<p className="components-base-control__label rb-navigation-inspector__section-heading">
						{ __( 'Layout', 'rivoblocks' ) }
					</p>
					<SliderUnitControl
						label={ __(
							'Dropdown top spacing',
							'rivoblocks'
						) }
						value={ parsePxSliderInt( submenuOffsetTop, 0 ) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 40 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								submenuOffsetTop: `${ value || 0 }px`,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Dropdown item padding',
							'rivoblocks'
						) }
						help={ __(
							'Applies uniform vertical & horizontal padding.',
							'rivoblocks'
						) }
						value={ parsePxSliderInt(
							submenuItemPadding,
							8
						) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 32 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								submenuItemPadding: `${ value || 0 }px`,
							} )
						}
					/>

					<AlignmentControl
						label={ __( 'Dropdown alignment', 'rivoblocks' ) }
						value={ submenuAlignment || 'center' }
						onChange={ ( value ) =>
							setAttributes( { submenuAlignment: value } )
						}
					/>

					<AlignmentControl
						label={ __( 'Dropdown text alignment', 'rivoblocks' ) }
						value={ submenuTextAlignment || 'left' }
						onChange={ ( value ) =>
							setAttributes( { submenuTextAlignment: value } )
						}
					/>

					<p className="components-base-control__label rb-navigation-inspector__section-heading">
						{ __( 'Indicator', 'rivoblocks' ) }
					</p>
					<ToggleControl
						label={ __(
							'Show dropdown arrow for items with submenus',
							'rivoblocks'
						) }
						checked={ !! showDropdownIndicator }
						onChange={ ( value ) =>
							setAttributes( {
								showDropdownIndicator: value,
							} )
						}
					/>
					{ showDropdownIndicator && (
						<>
							<SliderUnitControl
								label={ __(
									'Spacing between label and arrow',
									'rivoblocks'
								) }
								value={ parsePxIntForRange(
									dropdownIndicatorGap,
									8
								) }
								unit="px"
								units={ SLIDER_PX_UNITS }
								min={ 0 }
								max={ 24 }
								step={ 1 }
								onChange={ ( { value } ) =>
									setAttributes( {
										dropdownIndicatorGap: `${ value || 0 }px`,
									} )
								}
							/>
							<SliderUnitControl
								label={ __(
									'Arrow icon size',
									'rivoblocks'
								) }
								value={ parsePxIntForRange(
									dropdownIndicatorSize,
									12
								) }
								unit="px"
								units={ SLIDER_PX_UNITS }
								min={ 0 }
								max={ 24 }
								step={ 1 }
								onChange={ ( { value } ) =>
									setAttributes( {
										dropdownIndicatorSize: `${ value || 0 }px`,
									} )
								}
							/>
						</>
					) }
				</PanelBody>
				<PanelBody
					title={ __(
						'Off Canvas Body Customization',
						'rivoblocks'
					) }
					initialOpen={ false }
				>
					<p className="components-base-control__label">
						{ __( 'Colors', 'rivoblocks' ) }
					</p>
					<div className="rb-navigation-inspector-color-group">
						<ColorOpacityControl
							label={ __(
								'Off-canvas panel background',
								'rivoblocks'
							) }
							color={ offcanvasBackgroundColor }
							onChange={ ( value ) =>
								setAttributes( {
									offcanvasBackgroundColor: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __(
								'Mobile menu text',
								'rivoblocks'
							) }
							color={ mobileMenuTextColor }
							onChange={ ( value ) =>
								setAttributes( {
									mobileMenuTextColor: value,
								} )
							}
							hoverColor={ mobileMenuHoverTextColor }
							onHoverChange={ ( value ) =>
								setAttributes( {
									mobileMenuHoverTextColor: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __(
								'Mobile submenu text',
								'rivoblocks'
							) }
							color={ mobileSubmenuTextColor }
							onChange={ ( value ) =>
								setAttributes( {
									mobileSubmenuTextColor: value,
								} )
							}
							hoverColor={ mobileSubmenuHoverTextColor }
							onHoverChange={ ( value ) =>
								setAttributes( {
									mobileSubmenuHoverTextColor: value,
								} )
							}
						/>
					</div>
					<p className="components-base-control__label rb-navigation-inspector__section-heading">
						{ __( 'Spacing', 'rivoblocks' ) }
					</p>
					<SliderUnitControl
						label={ __(
							'Menu item horizontal spacing',
							'rivoblocks'
						) }
						value={ parsePxIntForRange(
							offcanvasMenuItemPaddingHorizontal,
							0
						) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 48 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								offcanvasMenuItemPaddingHorizontal: `${ value || 0 }px`,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Menu item vertical spacing',
							'rivoblocks'
						) }
						value={ parsePxIntForRange(
							offcanvasMenuItemPaddingVertical,
							0
						) }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 48 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								offcanvasMenuItemPaddingVertical: `${ value || 0 }px`,
							} )
						}
					/>
				</PanelBody>
			</>
		);

		return (
			<div { ...blockProps }>
				<InspectorTabs
					attributes={ attributes }
					setAttributes={ setAttributes }
					settings={ settingsContent }
					styles={ stylesContent }
				/>

				{ ! menuId ? (
					<Placeholder
						icon="menu"
						label={ __( 'Rivo Navigation', 'rivoblocks' ) }
						instructions={ __(
							'Select a menu from the block settings to display navigation links.',
							'rivoblocks'
						) }
					>
						{ isLoading ? (
							<Spinner />
						) : (
							<SelectControl
								value={ menuId }
								options={ menuOptions }
								onChange={ ( value ) =>
									setAttributes( {
										menuId: parseInt( value, 10 ),
									} )
								}
							/>
						) }
					</Placeholder>
				) : (
					<ServerSideRender
						block={ metadata.name }
						attributes={ attributes }
						// POST: with ~90 attributes (and slide text) the GET
						// query string exceeds the server URL limit (HTTP 414).
						httpMethod="POST"
					/>
				) }
			</div>
		);
	},

	save: () => null,
} );
