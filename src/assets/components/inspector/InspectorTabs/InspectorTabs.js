import { InspectorControls, useBlockEditContext } from '@wordpress/block-editor';
import { Icon, TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { cog, brush, settings } from '@wordpress/icons';
import { getBlockFeatures } from '../../../features';

const TABS = [
	{
		name: 'settings',
		title: (
			<>
				<Icon icon={ cog } />
				<span>{ __( 'General', 'rivoblocks' ) }</span>
			</>
		),
	},
	{
		name: 'styles',
		title: (
			<>
				<Icon icon={ brush } />
				<span>{ __( 'Style', 'rivoblocks' ) }</span>
			</>
		),
	},
	{
		name: 'advanced',
		title: (
			<>
				<Icon icon={ settings } />
				<span>{ __( 'Advanced', 'rivoblocks' ) }</span>
			</>
		),
	},
];

/**
 * Registered features for a tab; consecutive panels that share a `group` share a wrapper
 * (padding + margin → .rivoblocks-advanced-controls__spacing).
 */
const FeaturePanels = ( { tab, blockName, attributes, setAttributes } ) => {
	const runs = [];
	for ( const f of getBlockFeatures( { blockName, tab } ) ) {
		if ( ! f.Panel ) {
			continue;
		}
		const last = runs[ runs.length - 1 ];
		if ( f.group && last && last.group === f.group ) {
			last.items.push( f );
		} else {
			runs.push( { group: f.group, items: [ f ] } );
		}
	}
	const render = ( f ) => (
		<f.Panel
			key={ f.name }
			attributes={ attributes }
			setAttributes={ setAttributes }
			blockName={ blockName }
		/>
	);
	return (
		<div className={ `rivoblocks-${ tab }-controls` }>
			{ runs.map( ( run, i ) =>
				run.group ? (
					<div key={ run.group + i } className={ `rivoblocks-advanced-controls__${ run.group }` }>
						{ run.items.map( ( f ) => (
							<div key={ f.name } className="rivoblocks-advanced-controls__section">
								{ render( f ) }
							</div>
						) ) }
					</div>
				) : (
					render( run.items[ 0 ] )
				)
			) }
		</div>
	);
};

export const InspectorTabs = ( {
	attributes,
	setAttributes,
	settings: settingsPanel,
	styles,
} ) => {
	const { name: blockName } = useBlockEditContext();
	return (
		<InspectorControls>
			<TabPanel
				className="rivoblocks-inspector-tabs"
				activeClass="is-active"
				initialTabName="settings"
				tabs={ TABS }
			>
				{ ( tab ) => (
					<div className="rivoblocks-inspector-tabs__content">
						{ tab.name === 'settings' && settingsPanel }
						{ tab.name === 'styles' && styles }
						{ tab.name === 'advanced' && (
							<FeaturePanels
								tab="advanced"
								blockName={ blockName }
								attributes={ attributes }
								setAttributes={ setAttributes }
							/>
						) }
					</div>
				) }
			</TabPanel>
		</InspectorControls>
	);
};
