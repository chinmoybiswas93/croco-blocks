import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import './style.scss';
import './editor.scss';
import {
	useBlockEditContext,
	useBlockProps,
	useSetting,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	Button,
	FocalPointPicker,
	Placeholder,
} from '@wordpress/components';
import { InspectorTabs } from '../../components/inspector/InspectorTabs/InspectorTabs';
import { BannerSlideFields, BannerPanels } from './BannerControls';
import { ResponsiveUnitControl } from '../../components/controls/ResponsiveUnitControl/ResponsiveUnitControl';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';
import { SliderUnitControl } from '../../components/controls/SliderUnitControl/SliderUnitControl';
import { getFeatureStyle } from '../../features';
import { getCoreStyleInlineFromAttributes } from '../../utils/blockStyleInline';
import { useRivoInstanceKey } from '../../hooks/useRivoInstanceKey';
import { useRivoInstanceStylesheet } from '../../hooks/useRivoInstanceStylesheet';
import { buildRivoInstanceCssText } from '../../utils/rivoInstanceCssText';
import {
	getInstanceWrapperClassString,
	shouldUseExternalInstanceCss,
} from '../../utils/rivoInstanceCssSelectors';

const DEFAULT_SLIDE = {
	id: null,
	imageId: 0,
	imageUrl: '',
	imageAlt: '',
	focalPoint: { x: 0.5, y: 0.5 },
	heading: '',
	text: '',
	buttonLabel: '',
	buttonUrl: '',
	buttonNewTab: false,
	// Split layout only.
	eyebrow: '',
	headingAccent: '',
	chip: '',
	secondaryLabel: '',
	secondaryUrl: '',
	secondaryNewTab: false,
	// Banner layout only.
	textSide: 'start',
	mobileFocalPoint: null,
};

const SLIDER_PX_UNITS = [ { value: 'px', label: 'px' } ];
const SLIDER_MS_UNITS = [ { value: 'ms', label: 'ms' } ];
const LINE_HEIGHT_UNITS = [
	{ value: 'px', label: 'px' },
	{ value: 'em', label: 'em' },
	{ value: 'rem', label: 'rem' },
];
const LINE_HEIGHT_UNIT_DEFAULT = LINE_HEIGHT_UNITS[ 0 ].value;

registerBlockType( metadata.name, {
	edit( { attributes, setAttributes } ) {
		const { clientId } = useBlockEditContext();
		const {
			slides = [],
			showArrows,
			showDots,
			autoplay,
			autoplaySpeed,
			loop,
			pauseOnHover,
			heightMode,
			heightDesktop,
			heightTablet,
			heightMobile,
			overlayColor,
			overlayGradient,
			overlayOpacity,
			contentAlign,
			headingColor,
			textColor,
			headingFontSize,
			textFontSize,
			headingFontSizeDesktop,
			headingFontSizeTablet,
			headingFontSizeMobile,
			headingFontSizeUnit,
			textFontSizeDesktop,
			textFontSizeTablet,
			textFontSizeMobile,
			textFontSizeUnit,
			headingLineHeight,
			headingLineHeightSet,
			headingLineHeightUnit,
			textLineHeight,
			textLineHeightSet,
			textLineHeightUnit,
			headingMarginBottom,
			textMarginBottom,
			headingMarginBottomDesktop,
			headingMarginBottomTablet,
			headingMarginBottomMobile,
			headingMarginBottomUnit,
			textMarginBottomDesktop,
			textMarginBottomTablet,
			textMarginBottomMobile,
			textMarginBottomUnit,
			buttonPaddingY,
			buttonPaddingX,
			buttonMarginTop,
			buttonBorderRadius,
			buttonBorderWidth,
			contentMaxWidth,
			contentPaddingTopDesktop,
			contentPaddingTopTablet,
			contentPaddingTopMobile,
			contentPaddingTopUnit,
			buttonAlign,
			buttonBgColor,
			buttonBgColorHover,
			buttonTextColor,
			buttonTextColorHover,
			buttonBorderColor,
			buttonIconId,
			buttonIconUrl,
			buttonIconAlt,
			buttonShowText,
			buttonIconSizeDesktop,
			buttonIconSizeTablet,
			buttonIconSizeMobile,
			buttonStyle,
			layout,
			showCounter,
			containerBgColor,
			containerRadius,
			accentColor,
			mediaBgColor,
			splitMediaWidth,
		} = attributes;
		const isSplit = layout === 'split';
		const isBanner = layout === 'banner';

		useRivoInstanceKey(
			attributes,
			setAttributes,
			clientId,
			metadata.name
		);

		// Theme.json's registered font-size scale — offered as one-shot
		// preset starting values on the Title/Text font size controls.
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
						...getFeatureStyle( metadata.name, attributes ),
				  },
		} );

		const updateSlide = ( index, updates ) => {
			const nextSlides = [ ...slides ];
			nextSlides[ index ] = {
				...DEFAULT_SLIDE,
				...nextSlides[ index ],
				...updates,
			};
			setAttributes( { slides: nextSlides } );
		};

		const addSlide = () => {
			setAttributes( {
				slides: [
					...slides,
					{ ...DEFAULT_SLIDE, id: Date.now() },
				],
			} );
		};

		const removeSlide = ( index ) => {
			const nextSlides = [ ...slides ];
			nextSlides.splice( index, 1 );
			setAttributes( { slides: nextSlides } );
		};

		const hasSlides = slides && slides.length > 0;

		const headingLineHeightSetResolved = useMemo( () => {
			if ( headingLineHeightSet === true ) {
				return true;
			}
			if ( headingLineHeightSet === false ) {
				return false;
			}
			return (
				( headingLineHeight ?? 0 ) > 0 ||
				( headingLineHeightUnit || '' ) !== ''
			);
		}, [
			headingLineHeightSet,
			headingLineHeight,
			headingLineHeightUnit,
		] );

		const textLineHeightSetResolved = useMemo( () => {
			if ( textLineHeightSet === true ) {
				return true;
			}
			if ( textLineHeightSet === false ) {
				return false;
			}
			return (
				( textLineHeight ?? 0 ) > 0 ||
				( textLineHeightUnit || '' ) !== ''
			);
		}, [ textLineHeightSet, textLineHeight, textLineHeightUnit ] );

		const headingLineHeightSliderBounds = useMemo( () => {
			const u = (
				headingLineHeightUnit || LINE_HEIGHT_UNIT_DEFAULT
			).toLowerCase();
			if ( u === 'px' ) {
				return { min: 0, max: 96, step: 1 };
			}
			return { min: 0.8, max: 3, step: 0.05 };
		}, [ headingLineHeightUnit ] );

		const textLineHeightSliderBounds = useMemo( () => {
			const u = (
				textLineHeightUnit || LINE_HEIGHT_UNIT_DEFAULT
			).toLowerCase();
			if ( u === 'px' ) {
				return { min: 0, max: 96, step: 1 };
			}
			return { min: 0.8, max: 3, step: 0.05 };
		}, [ textLineHeightUnit ] );

		const resolveHeroLineHeightUnit = ( raw ) => {
			const u = ( raw || LINE_HEIGHT_UNIT_DEFAULT ).toLowerCase();
			return [ 'px', 'em', 'rem' ].includes( u )
				? u
				: LINE_HEIGHT_UNIT_DEFAULT;
		};

		const heightValues = {
			desktop: heightDesktop
				? String( parseFloat( heightDesktop ) || '' )
				: '',
			tablet: heightTablet
				? String( parseFloat( heightTablet ) || '' )
				: '',
			mobile: heightMobile
				? String( parseFloat( heightMobile ) || '' )
				: '',
		};

		let heightUnit = 'vh';
		if ( typeof heightDesktop === 'string' ) {
			if ( /px$/i.test( heightDesktop ) ) {
				heightUnit = 'px';
			} else if ( /vh$/i.test( heightDesktop ) ) {
				heightUnit = 'vh';
			}
		} else if ( heightMode === 'fixed' ) {
			heightUnit = 'px';
		} else if ( heightMode === 'vh' ) {
			heightUnit = 'vh';
		}

		const toValueString = ( value ) =>
			value === 0 || typeof value === 'number'
				? String( value )
				: value || '';

		const contentTopValues = {
			desktop: toValueString( contentPaddingTopDesktop ),
			tablet: toValueString( contentPaddingTopTablet ),
			mobile: toValueString( contentPaddingTopMobile ),
		};

		const headingFontValues = {
			desktop: toValueString(
				headingFontSizeDesktop ?? headingFontSize
			),
			tablet: toValueString( headingFontSizeTablet ),
			mobile: toValueString( headingFontSizeMobile ),
		};

		const textFontValues = {
			desktop: toValueString(
				textFontSizeDesktop ?? textFontSize
			),
			tablet: toValueString( textFontSizeTablet ),
			mobile: toValueString( textFontSizeMobile ),
		};

		const headingMarginValues = {
			desktop: toValueString(
				headingMarginBottomDesktop ?? headingMarginBottom
			),
			tablet: toValueString( headingMarginBottomTablet ),
			mobile: toValueString( headingMarginBottomMobile ),
		};

		const textMarginValues = {
			desktop: toValueString(
				textMarginBottomDesktop ?? textMarginBottom
			),
			tablet: toValueString( textMarginBottomTablet ),
			mobile: toValueString( textMarginBottomMobile ),
		};

		const iconSizeValues = {
			desktop: toValueString( buttonIconSizeDesktop ),
			tablet: toValueString( buttonIconSizeTablet ),
			mobile: toValueString( buttonIconSizeMobile ),
		};

		const settingsContent = (
			<>
				<PanelBody
					title={ __( 'Slider Settings', 'rivoblocks' ) }
					initialOpen={ true }
				>
					<SelectControl
						label={ __( 'Layout', 'rivoblocks' ) }
						value={ layout || 'overlay' }
						options={ [
							{
								label: __(
									'Overlay (image behind text)',
									'rivoblocks'
								),
								value: 'overlay',
							},
							{
								label: __(
									'Split (text beside image)',
									'rivoblocks'
								),
								value: 'split',
							},
							{
								label: __(
									'Banner (photo, copy on one side)',
									'rivoblocks'
								),
								value: 'banner',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					{ isSplit && (
						<ToggleControl
							label={ __( 'Show slide counter', 'rivoblocks' ) }
							checked={ !! showCounter }
							onChange={ ( value ) =>
								setAttributes( { showCounter: value } )
							}
						/>
					) }
					<ToggleControl
						label={ __( 'Show arrows', 'rivoblocks' ) }
						checked={ showArrows }
						onChange={ ( value ) =>
							setAttributes( { showArrows: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Show dots', 'rivoblocks' ) }
						checked={ showDots }
						onChange={ ( value ) =>
							setAttributes( { showDots: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Autoplay', 'rivoblocks' ) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
					{ autoplay && (
						<SliderUnitControl
							label={ __(
								'Autoplay speed',
								'rivoblocks'
							) }
							value={ ( () => {
								const n =
									typeof autoplaySpeed === 'number'
										? autoplaySpeed
										: parseFloat( autoplaySpeed );
								return Number.isFinite( n ) ? n : 5000;
							} )() }
							unit="ms"
							units={ SLIDER_MS_UNITS }
							min={ 1000 }
							max={ 10000 }
							step={ 500 }
							onChange={ ( { value: v } ) =>
								setAttributes( {
									autoplaySpeed: Number.isFinite( v )
										? v
										: 5000,
								} )
							}
						/>
					) }
					<ToggleControl
						label={ __( 'Loop slides', 'rivoblocks' ) }
						checked={ loop }
						onChange={ ( value ) =>
							setAttributes( { loop: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Pause on hover', 'rivoblocks' ) }
						checked={ pauseOnHover }
						onChange={ ( value ) =>
							setAttributes( { pauseOnHover: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Height & Layout', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Height mode', 'rivoblocks' ) }
						value={ heightMode }
						options={ [
							{
								label: __(
									'Auto (content-based)',
									'rivoblocks'
								),
								value: 'auto',
							},
							{
								label: __(
									'Viewport height (vh)',
									'rivoblocks'
								),
								value: 'vh',
							},
							{
								label: __(
									'Fixed pixels',
									'rivoblocks'
								),
								value: 'fixed',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { heightMode: value } )
						}
					/>
					{ heightMode !== 'auto' && (
						<ResponsiveUnitControl
							label={ __(
								'Heights by breakpoint',
								'rivoblocks'
							) }
							values={ heightValues }
							unit={ heightUnit }
							units={ [
								{ value: 'vh', label: 'vh' },
								{ value: 'px', label: 'px' },
							] }
							onChange={ ( next ) => {
								setAttributes( {
									heightDesktop: next.values.desktop
										? `${ next.values.desktop }${ next.unit }`
										: '',
									heightTablet: next.values.tablet
										? `${ next.values.tablet }${ next.unit }`
										: '',
									heightMobile: next.values.mobile
										? `${ next.values.mobile }${ next.unit }`
										: '',
									heightMode:
										next.unit === 'vh'
											? 'vh'
											: 'fixed',
								} );
							} }
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Slides', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<Button variant="primary" onClick={ addSlide }>
						{ __( 'Add slide', 'rivoblocks' ) }
					</Button>

					{ ! hasSlides && (
						<p className="rb-hero-slider-editor__help">
							{ __(
								'Add one or more slides. Each slide can have its own background image, heading, text, and a single call-to-action button.',
								'rivoblocks'
							) }
						</p>
					) }

					{ slides.map( ( slide, index ) => (
						<div
							className="rb-hero-slider-editor__slide"
							key={ slide.id || index }
						>
							<div className="rb-hero-slider-editor__slide-header">
								<h4>
									{ __( 'Slide', 'rivoblocks' ) }{ ' ' }
									{ index + 1 }
								</h4>
								<Button
									variant="secondary"
									isDestructive
									onClick={ () => removeSlide( index ) }
								>
									{ __( 'Remove', 'rivoblocks' ) }
								</Button>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ isSplit
										? __( 'Slide image', 'rivoblocks' )
										: __(
												'Background image',
												'rivoblocks'
										  ) }
								</label>
								<MediaPlaceholder
									onSelect={ ( media ) =>
										updateSlide( index, {
											imageId: media.id,
											imageUrl:
												media.sizes?.large?.url ||
												media.url,
											imageAlt: media.alt || '',
										} )
									}
									allowedTypes={ [ 'image' ] }
									multiple={ false }
									labels={ {
										title: __(
											'Background image',
											'rivoblocks'
										),
									} }
									mediaPreview={
										slide.imageUrl ? (
											<div className="rb-hero-slider-editor__image-preview">
												<img
													src={ slide.imageUrl }
													alt={
														slide.imageAlt || ''
													}
												/>
											</div>
										) : null
									}
								/>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __(
										'Image focal point',
										'rivoblocks'
									) }
								</label>
								<FocalPointPicker
									url={ slide.imageUrl }
									value={
										slide.focalPoint ||
										DEFAULT_SLIDE.focalPoint
									}
									onChange={ ( value ) =>
										updateSlide( index, {
											focalPoint: value,
										} )
									}
								/>
							</div>

							{ isBanner && (
								<BannerSlideFields
									slide={ slide }
									index={ index }
									updateSlide={ updateSlide }
								/>
							) }

							{ isSplit && (
								<>
							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Eyebrow tag', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.eyebrow || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											eyebrow: event.target.value,
										} )
									}
									placeholder="SEEDS · TOOLS"
								/>
							</div>
							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Second heading line (accent colour)', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.headingAccent || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											headingAccent: event.target.value,
										} )
									}
									placeholder="Quality harvest."
								/>
							</div>
							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Image chip (e.g. price)', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.chip || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											chip: event.target.value,
										} )
									}
									placeholder="From 120৳"
								/>
							</div>
							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Secondary button label', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.secondaryLabel || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											secondaryLabel: event.target.value,
										} )
									}
									placeholder="Sales network"
								/>
							</div>
							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Secondary button URL', 'rivoblocks' ) }
								</label>
								<input
									type="url"
									value={ slide.secondaryUrl || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											secondaryUrl: event.target.value,
										} )
									}
									placeholder="https://"
								/>
							</div>
								</>
							) }

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Heading', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.heading || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											heading: event.target.value,
										} )
									}
									placeholder={ __(
										'Add heading…',
										'rivoblocks'
									) }
								/>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __( 'Text', 'rivoblocks' ) }
								</label>
								<input
									type="text"
									value={ slide.text || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											text: event.target.value,
										} )
									}
									placeholder={ __(
										'Add description…',
										'rivoblocks'
									) }
								/>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __(
										'Button label',
										'rivoblocks'
									) }
								</label>
								<input
									type="text"
									value={ slide.buttonLabel || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											buttonLabel:
												event.target.value,
										} )
									}
									placeholder={ __(
										'Learn more',
										'rivoblocks'
									) }
								/>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<label className="rb-hero-slider-editor__label">
									{ __(
										'Button URL',
										'rivoblocks'
									) }
								</label>
								<input
									type="url"
									value={ slide.buttonUrl || '' }
									onChange={ ( event ) =>
										updateSlide( index, {
											buttonUrl:
												event.target.value,
										} )
									}
									placeholder="https://"
								/>
							</div>

							<div className="rb-hero-slider-editor__field-group">
								<ToggleControl
									label={ __(
										'Open button link in new tab',
										'rivoblocks'
									) }
									checked={ slide.buttonNewTab || false }
									onChange={ ( value ) =>
										updateSlide( index, {
											buttonNewTab: value,
										} )
									}
								/>
							</div>
						</div>
					) ) }
				</PanelBody>
			</>
		);

		const stylesContent = (
			<>
				<PanelBody
					title={ __( 'Color', 'rivoblocks' ) }
					initialOpen={ true }
				>
					<div className="rb-hero-slider-control-group">
						<div className="rb-hero-slider-control-group-label">
							{ __( 'Text & heading', 'rivoblocks' ) }
						</div>
						<ColorOpacityControl
							label={ __( 'Text', 'rivoblocks' ) }
							color={ textColor }
							onChange={ ( value ) =>
								setAttributes( { textColor: value } )
							}
						/>
						<ColorOpacityControl
							label={ __( 'Heading', 'rivoblocks' ) }
							color={ headingColor }
							onChange={ ( value ) =>
								setAttributes( { headingColor: value } )
							}
						/>
					</div>

					{ ! isBanner && (
						<>
					<div className="rb-hero-slider-control-group">
						<div className="rb-hero-slider-control-group-label">
							{ __( 'Overlay', 'rivoblocks' ) }
						</div>
						<ColorOpacityControl
							label={ __( 'Overlay', 'rivoblocks' ) }
							color={ overlayColor }
							onChange={ ( value ) =>
								setAttributes( { overlayColor: value } )
							}
						/>
					</div>
					<ResponsiveUnitControl
						label={ __(
							'Content top spacing',
							'rivoblocks'
						) }
						values={ contentTopValues }
						unit={ contentPaddingTopUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'vh', label: 'vh' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
						] }
						onChange={ ( next ) =>
							setAttributes( {
								contentPaddingTopDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								contentPaddingTopTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								contentPaddingTopMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
								contentPaddingTopUnit:
									next.unit || 'px',
							} )
						}
					/>
						</>
					) }
				</PanelBody>

				{ isBanner && (
					<BannerPanels
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				) }

				{ isSplit && (
					<PanelBody
						title={ __( 'Split layout', 'rivoblocks' ) }
						initialOpen={ true }
					>
						<ColorOpacityControl
							label={ __( 'Panel background', 'rivoblocks' ) }
							color={ containerBgColor }
							onChange={ ( value ) =>
								setAttributes( { containerBgColor: value } )
							}
						/>
						<ColorOpacityControl
							label={ __( 'Accent (tag, highlight, buttons, dots)', 'rivoblocks' ) }
							color={ accentColor }
							onChange={ ( value ) =>
								setAttributes( { accentColor: value } )
							}
						/>
						<ColorOpacityControl
							label={ __( 'Image area background', 'rivoblocks' ) }
							color={ mediaBgColor }
							onChange={ ( value ) =>
								setAttributes( { mediaBgColor: value } )
							}
						/>
						<SliderUnitControl
							label={ __( 'Corner radius', 'rivoblocks' ) }
							value={ Number.isFinite( containerRadius ) ? containerRadius : 0 }
							unit="px"
							units={ SLIDER_PX_UNITS }
							min={ 0 }
							max={ 64 }
							step={ 2 }
							onChange={ ( { value: v } ) =>
								setAttributes( {
									containerRadius: Number.isFinite( v ) ? v : 0,
								} )
							}
						/>
						<SliderUnitControl
							label={ __( 'Image area width', 'rivoblocks' ) }
							value={ Number.isFinite( splitMediaWidth ) ? splitMediaWidth : 560 }
							unit="px"
							units={ SLIDER_PX_UNITS }
							min={ 280 }
							max={ 800 }
							step={ 10 }
							onChange={ ( { value: v } ) =>
								setAttributes( {
									splitMediaWidth: Number.isFinite( v ) ? v : 560,
								} )
							}
						/>
					</PanelBody>
				) }

				<PanelBody
					title={ __( 'Title & Text', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Alignment', 'rivoblocks' ) }
						value={ contentAlign }
						options={ [
							{
								label: __( 'Left', 'rivoblocks' ),
								value: 'left',
							},
							{
								label: __( 'Center', 'rivoblocks' ),
								value: 'center',
							},
							{
								label: __( 'Right', 'rivoblocks' ),
								value: 'right',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { contentAlign: value } )
						}
					/>
					<ResponsiveUnitControl
						label={ __(
							'Title font size',
							'rivoblocks'
						) }
						values={ headingFontValues }
						unit={ headingFontSizeUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
						] }
						presets={ fontSizePresets }
						onChange={ ( next ) =>
							setAttributes( {
								headingFontSizeDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								headingFontSizeTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								headingFontSizeMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
								headingFontSizeUnit:
									next.unit || 'px',
								headingFontSize:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Title line height',
							'rivoblocks'
						) }
						value={
							headingLineHeightSetResolved
								? headingLineHeight
								: null
						}
						unit={ resolveHeroLineHeightUnit(
							headingLineHeightUnit
						) }
						units={ LINE_HEIGHT_UNITS }
						min={ headingLineHeightSliderBounds.min }
						max={ headingLineHeightSliderBounds.max }
						step={ headingLineHeightSliderBounds.step }
						emptyWhenUnset
						unsetSliderValue={
							resolveHeroLineHeightUnit(
								headingLineHeightUnit
							) === 'px'
								? undefined
								: 1.2
						}
						numberPlaceholder={
							resolveHeroLineHeightUnit(
								headingLineHeightUnit
							) === 'px'
								? '24'
								: '1.2'
						}
						onChange={ ( {
							value,
							unit,
							inputCleared,
						} ) => {
							if ( inputCleared ) {
								setAttributes( {
									headingLineHeightSet: false,
									headingLineHeight: 0,
									headingLineHeightUnit: '',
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
								headingLineHeightUnit ||
								LINE_HEIGHT_UNIT_DEFAULT;
							const nextU = [
								'px',
								'em',
								'rem',
							].includes( ( unit || '' ).toLowerCase() )
								? unit
								: LINE_HEIGHT_UNIT_DEFAULT;

							if ( ! headingLineHeightSetResolved ) {
								if ( v === 0 ) {
									if (
										nextU.toLowerCase() !==
										prevU.toLowerCase()
									) {
										setAttributes( {
											headingLineHeightUnit:
												nextU ===
												LINE_HEIGHT_UNIT_DEFAULT
													? ''
													: nextU,
										} );
									} else {
										setAttributes( {
											headingLineHeightSet: true,
											headingLineHeight: 0,
											headingLineHeightUnit: nextU,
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
									headingLineHeightSet: true,
									headingLineHeight: nextV,
									headingLineHeightUnit: nextU,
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
								headingLineHeightSet: true,
								headingLineHeight: nextV,
								headingLineHeightUnit: nextU,
							} );
						} }
					/>
					<ResponsiveUnitControl
						label={ __(
							'Title bottom spacing',
							'rivoblocks'
						) }
						values={ headingMarginValues }
						unit={ headingMarginBottomUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
						] }
						onChange={ ( next ) =>
							setAttributes( {
								headingMarginBottomDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								headingMarginBottomTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								headingMarginBottomMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
								headingMarginBottomUnit:
									next.unit || 'px',
								headingMarginBottom:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
							} )
						}
					/>
					<ResponsiveUnitControl
						label={ __(
							'Text font size',
							'rivoblocks'
						) }
						values={ textFontValues }
						unit={ textFontSizeUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
						] }
						presets={ fontSizePresets }
						onChange={ ( next ) =>
							setAttributes( {
								textFontSizeDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								textFontSizeTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								textFontSizeMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
								textFontSizeUnit:
									next.unit || 'px',
								textFontSize:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Text line height',
							'rivoblocks'
						) }
						value={
							textLineHeightSetResolved
								? textLineHeight
								: null
						}
						unit={ resolveHeroLineHeightUnit(
							textLineHeightUnit
						) }
						units={ LINE_HEIGHT_UNITS }
						min={ textLineHeightSliderBounds.min }
						max={ textLineHeightSliderBounds.max }
						step={ textLineHeightSliderBounds.step }
						emptyWhenUnset
						unsetSliderValue={
							resolveHeroLineHeightUnit(
								textLineHeightUnit
							) === 'px'
								? undefined
								: 1.2
						}
						numberPlaceholder={
							resolveHeroLineHeightUnit(
								textLineHeightUnit
							) === 'px'
								? '24'
								: '1.2'
						}
						onChange={ ( {
							value,
							unit,
							inputCleared,
						} ) => {
							if ( inputCleared ) {
								setAttributes( {
									textLineHeightSet: false,
									textLineHeight: 0,
									textLineHeightUnit: '',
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
								textLineHeightUnit ||
								LINE_HEIGHT_UNIT_DEFAULT;
							const nextU = [
								'px',
								'em',
								'rem',
							].includes( ( unit || '' ).toLowerCase() )
								? unit
								: LINE_HEIGHT_UNIT_DEFAULT;

							if ( ! textLineHeightSetResolved ) {
								if ( v === 0 ) {
									if (
										nextU.toLowerCase() !==
										prevU.toLowerCase()
									) {
										setAttributes( {
											textLineHeightUnit:
												nextU ===
												LINE_HEIGHT_UNIT_DEFAULT
													? ''
													: nextU,
										} );
									} else {
										setAttributes( {
											textLineHeightSet: true,
											textLineHeight: 0,
											textLineHeightUnit: nextU,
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
									textLineHeightSet: true,
									textLineHeight: nextV,
									textLineHeightUnit: nextU,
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
								textLineHeightSet: true,
								textLineHeight: nextV,
								textLineHeightUnit: nextU,
							} );
						} }
					/>
					<ResponsiveUnitControl
						label={ __(
							'Text bottom spacing',
							'rivoblocks'
						) }
						values={ textMarginValues }
						unit={ textMarginBottomUnit || 'px' }
						units={ [
							{ value: 'px', label: 'px' },
							{ value: 'rem', label: 'rem' },
							{ value: 'em', label: 'em' },
						] }
						onChange={ ( next ) =>
							setAttributes( {
								textMarginBottomDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								textMarginBottomTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								textMarginBottomMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
								textMarginBottomUnit:
									next.unit || 'px',
								textMarginBottom:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Content max width',
							'rivoblocks'
						) }
						value={ contentMaxWidth || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 400 }
						max={ 1600 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								contentMaxWidth: value || 0,
							} )
						}
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Button', 'rivoblocks' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Alignment', 'rivoblocks' ) }
						value={ buttonAlign || 'left' }
						options={ [
							{
								label: __( 'Left', 'rivoblocks' ),
								value: 'left',
							},
							{
								label: __( 'Center', 'rivoblocks' ),
								value: 'center',
							},
							{
								label: __( 'Right', 'rivoblocks' ),
								value: 'right',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { buttonAlign: value } )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Vertical padding',
							'rivoblocks'
						) }
						value={ buttonPaddingY || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 40 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								buttonPaddingY: value || 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Horizontal padding',
							'rivoblocks'
						) }
						value={ buttonPaddingX || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 80 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								buttonPaddingX: value || 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Top margin',
							'rivoblocks'
						) }
						value={ buttonMarginTop || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 80 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								buttonMarginTop: value || 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Border radius',
							'rivoblocks'
						) }
						value={ buttonBorderRadius || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								buttonBorderRadius: value || 0,
							} )
						}
					/>
					<SliderUnitControl
						label={ __(
							'Border width',
							'rivoblocks'
						) }
						value={ buttonBorderWidth || 0 }
						unit="px"
						units={ SLIDER_PX_UNITS }
						min={ 0 }
						max={ 10 }
						step={ 1 }
						onChange={ ( { value } ) =>
							setAttributes( {
								buttonBorderWidth: value || 0,
							} )
						}
					/>
					<div className="rb-hero-slider-editor__field-group">
						<div className="rb-hero-slider-control-group-label">
							{ __( 'Colors', 'rivoblocks' ) }
						</div>
						<ColorOpacityControl
							label={ __(
								'Background',
								'rivoblocks'
							) }
							color={ buttonBgColor }
							onChange={ ( value ) =>
								setAttributes( {
									buttonBgColor: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __(
								'Background (hover)',
								'rivoblocks'
							) }
							color={ buttonBgColorHover }
							onChange={ ( value ) =>
								setAttributes( {
									buttonBgColorHover: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __( 'Text', 'rivoblocks' ) }
							color={ buttonTextColor }
							onChange={ ( value ) =>
								setAttributes( {
									buttonTextColor: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __(
								'Text (hover)',
								'rivoblocks'
							) }
							color={ buttonTextColorHover }
							onChange={ ( value ) =>
								setAttributes( {
									buttonTextColorHover: value,
								} )
							}
						/>
						<ColorOpacityControl
							label={ __( 'Border', 'rivoblocks' ) }
							color={ buttonBorderColor }
							onChange={ ( value ) =>
								setAttributes( {
									buttonBorderColor: value,
								} )
							}
						/>
					</div>
					<div className="rb-hero-slider-editor__field-group">
						<label className="rb-hero-slider-editor__label">
							{ __( 'Button icon', 'rivoblocks' ) }
						</label>
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ ( media ) =>
									setAttributes( {
										buttonIconId: media.id,
										buttonIconUrl: media.url,
										buttonIconAlt:
											media.alt || '',
									} )
								}
								allowedTypes={ [ 'image' ] }
								value={ buttonIconId }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ buttonIconUrl
											? __(
													'Change icon',
													'rivoblocks'
												)
											: __(
													'Select icon',
													'rivoblocks'
												) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ buttonIconUrl && (
							<div className="rb-hero-slider-editor__image-preview">
								<img
									src={ buttonIconUrl }
									alt={ buttonIconAlt || '' }
								/>
								<Button
									isDestructive
									variant="link"
									onClick={ () =>
										setAttributes( {
											buttonIconId: 0,
											buttonIconUrl: '',
											buttonIconAlt: '',
										} )
									}
								>
									{ __(
										'Remove icon',
										'rivoblocks'
									) }
								</Button>
							</div>
						) }
					</div>
					<ResponsiveUnitControl
						label={ __(
							'Icon size by breakpoint',
							'rivoblocks'
						) }
						values={ iconSizeValues }
						unit="px"
						units={ [ { value: 'px', label: 'px' } ] }
						onChange={ ( next ) =>
							setAttributes( {
								buttonIconSizeDesktop:
									next.values.desktop !== ''
										? parseFloat(
												next.values.desktop
										  ) || 0
										: 0,
								buttonIconSizeTablet:
									next.values.tablet !== ''
										? parseFloat(
												next.values.tablet
										  ) || 0
										: 0,
								buttonIconSizeMobile:
									next.values.mobile !== ''
										? parseFloat(
												next.values.mobile
										  ) || 0
										: 0,
							} )
						}
					/>
					<SelectControl
						label={ __(
							'Button style',
							'rivoblocks'
						) }
						value={ buttonStyle || 'filled' }
						options={ [
							{
								label: __( 'Filled', 'rivoblocks' ),
								value: 'filled',
							},
							{
								label: __( 'Outline', 'rivoblocks' ),
								value: 'outline',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { buttonStyle: value } )
						}
					/>
					<ToggleControl
						label={ __(
							'Show button text',
							'rivoblocks'
						) }
						checked={
							typeof buttonShowText === 'boolean'
								? buttonShowText
								: true
						}
						onChange={ ( value ) =>
							setAttributes( { buttonShowText: value } )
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

				{ hasSlides ? (
					<ServerSideRender
						block={ metadata.name }
						attributes={ attributes }
						// POST: with ~90 attributes (and slide text) the GET
						// query string exceeds the server URL limit (HTTP 414).
						httpMethod="POST"
					/>
				) : (
					<Placeholder
						icon="images-alt2"
						label={ __( 'CB Hero Slider', 'rivoblocks' ) }
						instructions={ __(
							'Use the block settings sidebar to add slides and configure the hero slider.',
							'rivoblocks'
						) }
					/>
				) }
			</div>
		);
	},

	save() {
		return null;
	},
} );
