import { __ } from '@wordpress/i18n';
import { useSetting } from '@wordpress/block-editor';
import { registerBlockFeature } from '../registry';
import { ResponsiveSpacingControl } from '../../components/controls/ResponsiveSpacingControl/ResponsiveSpacingControl';
import { getSpacingCssVarsForEditor } from '../../utils/spacingKeys';

const Panel = ( { attributes, setAttributes } ) => {
	// Theme.json's registered spacing scale, offered as one-shot preset starting values.
	const spacingSizes = useSetting( 'spacing.spacingSizes' );
	return (
		<ResponsiveSpacingControl
			label={ __( 'Padding', 'rivoblocks' ) }
			mode="padding"
			attributes={ attributes }
			setAttributes={ setAttributes }
			spacingSizes={ spacingSizes }
		/>
	);
};

registerBlockFeature( {
	name: 'padding',
	group: 'spacing',
	Panel,
	declarations: ( attributes ) => getSpacingCssVarsForEditor( attributes, [ 'padding' ] ),
} );
