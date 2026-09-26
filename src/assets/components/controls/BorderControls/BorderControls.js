import { SelectControl, TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ResponsiveSpacingControl } from '../ResponsiveSpacingControl/ResponsiveSpacingControl';
import { BorderRadiusControl } from '../BorderRadiusControl/BorderRadiusControl';
import { ColorOpacityControl } from '../ColorOpacityControl/ColorOpacityControl';
import './BorderControls.scss';

const TAB_NORMAL = 'normal';
const TAB_HOVER = 'hover';

const BORDER_STYLE_OPTIONS = [
	{ value: '', label: __( '— None —', 'rivoblocks' ) },
	{ value: 'solid', label: __( 'Solid', 'rivoblocks' ) },
	{ value: 'dashed', label: __( 'Dashed', 'rivoblocks' ) },
	{ value: 'dotted', label: __( 'Dotted', 'rivoblocks' ) },
	{ value: 'double', label: __( 'Double', 'rivoblocks' ) },
	{ value: 'groove', label: __( 'Groove', 'rivoblocks' ) },
	{ value: 'ridge', label: __( 'Ridge', 'rivoblocks' ) },
	{ value: 'inset', label: __( 'Inset', 'rivoblocks' ) },
	{ value: 'outset', label: __( 'Outset', 'rivoblocks' ) },
];

/**
 * @param {string} style Raw border style attribute.
 * @return {boolean} Whether width/color controls should show.
 */
function borderStyleShowsDetails( style ) {
	if ( style === undefined || style === null ) {
		return false;
	}
	const s = String( style ).trim();
	if ( s === '' || s === 'none' ) {
		return false;
	}
	return true;
}

/**
 * Value for SelectControl: legacy saves may use `none`; map to empty so one "None" option matches.
 *
 * @param {string|undefined|null} style
 * @return {string}
 */
function borderStyleSelectValue( style ) {
	if ( style === undefined || style === null ) {
		return '';
	}
	const s = String( style ).trim();
	if ( s === '' || s === 'none' ) {
		return '';
	}
	return s;
}

/**
 * Responsive border (normal + hover) for the Advanced inspector tab. Reusable anywhere `attributes` / `setAttributes` match rbBorder* keys.
 *
 * @param {Object} props
 * @param {Object} props.attributes
 * @param {Function} props.setAttributes
 * @param {boolean} [props.showSectionTitle=true] When false, omit the inline "Border" heading (e.g. when wrapped in `PanelBody`).
 */
export const BorderControls = ( {
	attributes,
	setAttributes,
	showSectionTitle = true,
} ) => {
	return (
		<div
			className={
				showSectionTitle
					? 'rivoblocks-border-controls'
					: 'rivoblocks-border-controls rivoblocks-border-controls--in-panel'
			}
		>
			{ showSectionTitle && (
				<span className="rivoblocks-advanced-controls__section-title">
					{ __( 'Border', 'rivoblocks' ) }
				</span>
			) }
			<TabPanel
				className="rivoblocks-border-controls__tabs"
				activeClass="is-active"
				initialTabName={ TAB_NORMAL }
				tabs={ [
					{
						name: TAB_NORMAL,
						title: __( 'Normal', 'rivoblocks' ),
					},
					{
						name: TAB_HOVER,
						title: __( 'Hover', 'rivoblocks' ),
					},
				] }
			>
				{ ( tab ) =>
					tab.name === TAB_NORMAL ? (
						<div className="rivoblocks-border-controls__panel">
							<div className="rivoblocks-border-controls__field">
								<SelectControl
									label={ __( 'Border type', 'rivoblocks' ) }
									value={ borderStyleSelectValue(
										attributes.rbBorderStyle
									) }
									options={ BORDER_STYLE_OPTIONS }
									onChange={ ( value ) =>
										setAttributes( {
											rbBorderStyle: value || '',
										} )
									}
									__nextHasNoMarginBottom
								/>
							</div>
							{ borderStyleShowsDetails(
								attributes.rbBorderStyle
							) && (
								<>
									<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
										<ResponsiveSpacingControl
											label={ __(
												'Border width',
												'rivoblocks'
											) }
											mode="border"
											attributes={ attributes }
											setAttributes={ setAttributes }
										/>
									</div>
									<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
										<ColorOpacityControl
											label={ __(
												'Border color',
												'rivoblocks'
											) }
											color={
												attributes.rbBorderColor ||
												''
											}
											onChange={ ( value ) =>
												setAttributes( {
													rbBorderColor:
														value || '',
												} )
											}
										/>
									</div>
								</>
							) }
							<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
								<BorderRadiusControl
									mode="borderRadius"
									attributes={ attributes }
									setAttributes={ setAttributes }
								/>
							</div>
						</div>
					) : (
						<div className="rivoblocks-border-controls__panel">
							<div className="rivoblocks-border-controls__field">
								<SelectControl
									label={ __( 'Border type', 'rivoblocks' ) }
									value={ borderStyleSelectValue(
										attributes.rbBorderHoverStyle
									) }
									options={ BORDER_STYLE_OPTIONS }
									onChange={ ( value ) =>
										setAttributes( {
											rbBorderHoverStyle: value || '',
										} )
									}
									__nextHasNoMarginBottom
								/>
							</div>
							{ borderStyleShowsDetails(
								attributes.rbBorderHoverStyle
							) && (
								<>
									<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
										<ResponsiveSpacingControl
											label={ __(
												'Border width',
												'rivoblocks'
											) }
											mode="borderHover"
											attributes={ attributes }
											setAttributes={ setAttributes }
										/>
									</div>
									<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
										<ColorOpacityControl
											label={ __(
												'Border color',
												'rivoblocks'
											) }
											color={
												attributes.rbBorderHoverColor ||
												''
											}
											onChange={ ( value ) =>
												setAttributes( {
													rbBorderHoverColor:
														value || '',
												} )
											}
										/>
									</div>
								</>
							) }
							<div className="rivoblocks-advanced-controls__section rivoblocks-advanced-controls__section--nested">
								<BorderRadiusControl
									mode="borderRadiusHover"
									attributes={ attributes }
									setAttributes={ setAttributes }
								/>
							</div>
						</div>
					)
				}
			</TabPanel>
		</div>
	);
};
