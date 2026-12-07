import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { registerBlockFeature } from '../registry';
import { BorderControls } from '../../components/controls/BorderControls/BorderControls';
import { getBorderCssVarsForEditor } from '../../utils/spacingKeys';

const Panel = ( { attributes, setAttributes } ) => (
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
);

registerBlockFeature( {
	name: 'border',
	Panel,
	declarations: getBorderCssVarsForEditor,
} );
