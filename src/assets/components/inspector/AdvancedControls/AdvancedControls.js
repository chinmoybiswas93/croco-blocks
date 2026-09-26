import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useSetting } from '@wordpress/block-editor';
import { ResponsiveSpacingControl } from '../../controls/ResponsiveSpacingControl/ResponsiveSpacingControl';
import { ColorOpacityControl } from '../../controls/ColorOpacityControl/ColorOpacityControl';
import { BorderControls } from '../../controls/BorderControls/BorderControls';

export const AdvancedControls = ( { attributes, setAttributes } ) => {
	// Theme.json's registered spacing scale (e.g. RivoFrame's 10–80 steps) —
	// offered as one-shot preset starting values, see ResponsiveSpacingControl.
	const spacingSizes = useSetting( 'spacing.spacingSizes' );

	return (
		<div className="rivoblocks-advanced-controls">
			<div className="rivoblocks-advanced-controls__spacing">
				<div className="rivoblocks-advanced-controls__section">
					<ResponsiveSpacingControl
						label={ __( 'Padding', 'rivoblocks' ) }
						mode="padding"
						attributes={ attributes }
						setAttributes={ setAttributes }
						spacingSizes={ spacingSizes }
					/>
				</div>
				<div className="rivoblocks-advanced-controls__section">
					<ResponsiveSpacingControl
						label={ __( 'Margin', 'rivoblocks' ) }
						mode="margin"
						attributes={ attributes }
						setAttributes={ setAttributes }
						spacingSizes={ spacingSizes }
					/>
				</div>
			</div>
			<PanelBody
				className="rivoblocks-advanced-controls__border-panel"
				title={ __( 'Border', 'rivoblocks' ) }
				initialOpen={ false }
			>
				<BorderControls
					attributes={ attributes }
					setAttributes={ setAttributes }
					showSectionTitle={ false }
				/>
			</PanelBody>
			<PanelBody
				className="rivoblocks-advanced-controls__background-panel"
				title={ __( 'Background', 'rivoblocks' ) }
				initialOpen={ false }
			>
				<p className="components-base-control__help rivoblocks-advanced-controls__bg-help">
					{ __(
						'Applies to the block wrapper. Leave empty for no background.',
						'rivoblocks'
					) }
				</p>
				<ColorOpacityControl
					label={ __( 'Background color', 'rivoblocks' ) }
					color={ attributes.rbAdvancedBackgroundColor || '' }
					onChange={ ( value ) =>
						setAttributes( {
							rbAdvancedBackgroundColor: value || '',
						} )
					}
				/>
			</PanelBody>
		</div>
	);
};
