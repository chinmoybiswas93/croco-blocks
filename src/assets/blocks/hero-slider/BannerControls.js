/**
 * Editor controls for the hero-slider "banner" layout (spec 11).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
	RangeControl,
	FocalPointPicker,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';

const num = ( v, fallback ) => ( Number.isFinite( Number( v ) ) && v !== '' && v !== undefined ? Number( v ) : fallback );

/**
 * Per-slide fields shown for the banner layout.
 *
 * @param {Object}   props
 * @param {Object}   props.slide
 * @param {number}   props.index
 * @param {Function} props.updateSlide
 */
export const BannerSlideFields = ( { slide, index, updateSlide } ) => (
	<div className="rb-hero-slider-editor__field-group rb-hero-slider-editor__banner-fields">
		<ToggleGroupControl
			label={ __( 'Text side', 'rivoblocks' ) }
			value={ slide.textSide === 'end' ? 'end' : 'start' }
			isBlock
			__nextHasNoMarginBottom
			onChange={ ( value ) => updateSlide( index, { textSide: value } ) }
		>
			<ToggleGroupControlOption value="start" label={ __( 'Start', 'rivoblocks' ) } />
			<ToggleGroupControlOption value="end" label={ __( 'End', 'rivoblocks' ) } />
		</ToggleGroupControl>
		<p className="components-base-control__help">
			{ __( 'The copy and the scrim sit on this side; keep the subject of the photo on the other.', 'rivoblocks' ) }
		</p>
		<FocalPointPicker
			label={ __( 'Mobile focal point (image under the copy)', 'rivoblocks' ) }
			url={ slide.imageUrl }
			value={ slide.mobileFocalPoint || slide.focalPoint || { x: 0.5, y: 0.5 } }
			onChange={ ( value ) => updateSlide( index, { mobileFocalPoint: value } ) }
		/>
		<TextControl
			label={ __( 'Eyebrow', 'rivoblocks' ) }
			value={ slide.eyebrow || '' }
			onChange={ ( value ) => updateSlide( index, { eyebrow: value } ) }
			__nextHasNoMarginBottom
		/>
		<TextControl
			label={ __( 'Secondary button label', 'rivoblocks' ) }
			value={ slide.secondaryLabel || '' }
			onChange={ ( value ) => updateSlide( index, { secondaryLabel: value } ) }
			__nextHasNoMarginBottom
		/>
		<TextControl
			label={ __( 'Secondary button URL', 'rivoblocks' ) }
			type="url"
			value={ slide.secondaryUrl || '' }
			onChange={ ( value ) => updateSlide( index, { secondaryUrl: value } ) }
			__nextHasNoMarginBottom
		/>
		<ToggleControl
			label={ __( 'Open secondary link in new tab', 'rivoblocks' ) }
			checked={ !! slide.secondaryNewTab }
			onChange={ ( value ) => updateSlide( index, { secondaryNewTab: value } ) }
			__nextHasNoMarginBottom
		/>
	</div>
);

/**
 * Style-tab panels for the banner layout: Banner, Scrim, Controls.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes
 * @param {Function} props.setAttributes
 */
export const BannerPanels = ( { attributes: a, setAttributes } ) => (
	<>
		<PanelBody title={ __( 'Banner layout', 'rivoblocks' ) } initialOpen={ true }>
			<SelectControl
				label={ __( 'First slide heading', 'rivoblocks' ) }
				help={ __( 'Use H1 when the slider is the top of the page. Other slides are always H2.', 'rivoblocks' ) }
				value={ a.firstHeadingLevel || 'h2' }
				options={ [
					{ label: 'H2', value: 'h2' },
					{ label: 'H1', value: 'h1' },
				] }
				onChange={ ( value ) => setAttributes( { firstHeadingLevel: value } ) }
				__nextHasNoMarginBottom
			/>
			<TextControl
				label={ __( 'Copy start when text is on the end side', 'rivoblocks' ) }
				help={ __( 'For example 50% or 560px, measured from the start of the content width.', 'rivoblocks' ) }
				value={ a.bannerEndOffset ?? '50%' }
				onChange={ ( value ) => setAttributes( { bannerEndOffset: value } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Heading max width (px, 0 = none)', 'rivoblocks' ) }
				value={ num( a.bannerHeadingMaxWidth, 0 ) }
				min={ 0 }
				max={ 1200 }
				step={ 10 }
				onChange={ ( v ) => setAttributes( { bannerHeadingMaxWidth: num( v, 0 ) } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Text max width (px, 0 = none)', 'rivoblocks' ) }
				value={ num( a.bannerTextMaxWidth, 0 ) }
				min={ 0 }
				max={ 1200 }
				step={ 10 }
				onChange={ ( v ) => setAttributes( { bannerTextMaxWidth: num( v, 0 ) } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Space below the copy, desktop (px)', 'rivoblocks' ) }
				help={ __( 'Lifts the copy when content overlaps the bottom of the banner.', 'rivoblocks' ) }
				value={ num( a.bannerPaddingBottomDesktop, 0 ) }
				min={ 0 }
				max={ 240 }
				onChange={ ( v ) => setAttributes( { bannerPaddingBottomDesktop: num( v, 0 ) } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Mobile: space above the copy (px)', 'rivoblocks' ) }
				value={ num( a.bannerPaddingTopMobile, 32 ) }
				min={ 0 }
				max={ 120 }
				onChange={ ( v ) => setAttributes( { bannerPaddingTopMobile: num( v, 32 ) } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Mobile: space below the copy (px)', 'rivoblocks' ) }
				value={ num( a.bannerPaddingBottomMobile, 24 ) }
				min={ 0 }
				max={ 120 }
				onChange={ ( v ) => setAttributes( { bannerPaddingBottomMobile: num( v, 24 ) } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Mobile: image height (px)', 'rivoblocks' ) }
				value={ num( a.mobileImageHeight, 240 ) }
				min={ 120 }
				max={ 600 }
				step={ 10 }
				onChange={ ( v ) => setAttributes( { mobileImageHeight: num( v, 240 ) } ) }
				__nextHasNoMarginBottom
			/>
			<ToggleControl
				label={ __( 'Eyebrow marker element', 'rivoblocks' ) }
				help={ __( 'Adds an empty <i> before the eyebrow text for a theme mark.', 'rivoblocks' ) }
				checked={ !! a.eyebrowMarker }
				onChange={ ( v ) => setAttributes( { eyebrowMarker: v } ) }
				__nextHasNoMarginBottom
			/>
			<SelectControl
				label={ __( 'Secondary button icon', 'rivoblocks' ) }
				value={ a.secondaryIcon || 'none' }
				options={ [
					{ label: __( 'None', 'rivoblocks' ), value: 'none' },
					{ label: 'WhatsApp', value: 'whatsapp' },
					{ label: __( 'Phone', 'rivoblocks' ), value: 'phone' },
					{ label: __( 'Mail', 'rivoblocks' ), value: 'mail' },
					{ label: __( 'Arrow', 'rivoblocks' ), value: 'arrow' },
				] }
				onChange={ ( v ) => setAttributes( { secondaryIcon: v } ) }
				__nextHasNoMarginBottom
			/>
			<p className="components-base-control__help">
				{ __( 'Class hooks: add your theme’s own component classes. A class wins over the block’s typography defaults.', 'rivoblocks' ) }
			</p>
			{ [
				[ 'eyebrowClassName', __( 'Eyebrow classes', 'rivoblocks' ) ],
				[ 'headingClassName', __( 'Heading classes', 'rivoblocks' ) ],
				[ 'buttonClassName', __( 'Button classes', 'rivoblocks' ) ],
				[ 'secondaryButtonClassName', __( 'Secondary button classes', 'rivoblocks' ) ],
			].map( ( [ key, label ] ) => (
				<TextControl
					key={ key }
					label={ label }
					value={ a[ key ] || '' }
					onChange={ ( v ) => setAttributes( { [ key ]: v } ) }
					__nextHasNoMarginBottom
				/>
			) ) }
		</PanelBody>
		<PanelBody title={ __( 'Scrim', 'rivoblocks' ) } initialOpen={ false }>
			<ColorOpacityControl
				label={ __( 'Scrim colour', 'rivoblocks' ) }
				color={ a.scrimColor || '#ffffff' }
				onChange={ ( v ) => setAttributes( { scrimColor: v || '#ffffff' } ) }
			/>
			<RangeControl
				label={ __( 'Scrim strength', 'rivoblocks' ) }
				value={ num( a.scrimStrength, 0.9 ) }
				min={ 0 }
				max={ 1 }
				step={ 0.05 }
				onChange={ ( v ) => setAttributes( { scrimStrength: num( v, 0.9 ) } ) }
				__nextHasNoMarginBottom
			/>
		</PanelBody>
		<PanelBody title={ __( 'Controls', 'rivoblocks' ) } initialOpen={ false }>
			<SelectControl
				label={ __( 'Position', 'rivoblocks' ) }
				value={ a.controlsPosition || 'bottom-end' }
				options={ [
					{ label: __( 'Bottom end', 'rivoblocks' ), value: 'bottom-end' },
					{ label: __( 'Bottom start', 'rivoblocks' ), value: 'bottom-start' },
					{ label: __( 'Bottom centre', 'rivoblocks' ), value: 'bottom-center' },
				] }
				onChange={ ( v ) => setAttributes( { controlsPosition: v } ) }
				__nextHasNoMarginBottom
			/>
			<SelectControl
				label={ __( 'Style', 'rivoblocks' ) }
				value={ a.controlsStyle || 'panel' }
				options={ [
					{ label: __( 'Panel (frosted strip)', 'rivoblocks' ), value: 'panel' },
					{ label: __( 'Plain', 'rivoblocks' ), value: 'plain' },
				] }
				onChange={ ( v ) => setAttributes( { controlsStyle: v } ) }
				__nextHasNoMarginBottom
			/>
			<RangeControl
				label={ __( 'Distance from the bottom (px)', 'rivoblocks' ) }
				value={ num( a.controlsOffsetY, 24 ) }
				min={ 0 }
				max={ 240 }
				onChange={ ( v ) => setAttributes( { controlsOffsetY: num( v, 24 ) } ) }
				__nextHasNoMarginBottom
			/>
			<SelectControl
				label={ __( 'Dot style', 'rivoblocks' ) }
				value={ a.dotStyle || 'dot' }
				options={ [
					{ label: __( 'Dot', 'rivoblocks' ), value: 'dot' },
					{ label: __( 'Bar', 'rivoblocks' ), value: 'bar' },
				] }
				onChange={ ( v ) => setAttributes( { dotStyle: v } ) }
				__nextHasNoMarginBottom
			/>
			{ a.dotStyle === 'bar' && (
				<RangeControl
					label={ __( 'Bar slant (deg)', 'rivoblocks' ) }
					value={ num( a.dotSkew, 0 ) }
					min={ -45 }
					max={ 45 }
					onChange={ ( v ) => setAttributes( { dotSkew: num( v, 0 ) } ) }
					__nextHasNoMarginBottom
				/>
			) }
			<ColorOpacityControl
				label={ __( 'Dot colour', 'rivoblocks' ) }
				color={ a.dotColor || '' }
				onChange={ ( v ) => setAttributes( { dotColor: v || '' } ) }
			/>
			<ColorOpacityControl
				label={ __( 'Active dot and arrow hover', 'rivoblocks' ) }
				color={ a.accentColor || '' }
				onChange={ ( v ) => setAttributes( { accentColor: v || '' } ) }
			/>
		</PanelBody>
	</>
);
