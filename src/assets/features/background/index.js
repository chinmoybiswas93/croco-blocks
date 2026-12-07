import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { registerBlockFeature } from '../registry';
import { ColorOpacityControl } from '../../components/controls/ColorOpacityControl/ColorOpacityControl';
import { getAdvancedBackgroundStyle } from '../../utils/advancedBackground';

const Panel = ( { attributes, setAttributes } ) => (
	<PanelBody
		className="rivoblocks-advanced-controls__background-panel"
		title={ __( 'Background', 'rivoblocks' ) }
		initialOpen={ false }
	>
		<p className="components-base-control__help rivoblocks-advanced-controls__bg-help">
			{ __( 'Applies to the block wrapper. Leave empty for no background.', 'rivoblocks' ) }
		</p>
		<ColorOpacityControl
			label={ __( 'Background color', 'rivoblocks' ) }
			color={ attributes.rbAdvancedBackgroundColor || '' }
			onChange={ ( value ) => setAttributes( { rbAdvancedBackgroundColor: value || '' } ) }
		/>
	</PanelBody>
);

registerBlockFeature( {
	name: 'background',
	Panel,
	declarations: getAdvancedBackgroundStyle,
} );
