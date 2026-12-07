import { useState, useMemo } from '@wordpress/element';
import { SelectControl, Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { link, linkOff } from '@wordpress/icons';
import { DeviceSwitcher } from '../../ui/DeviceSwitcher/DeviceSwitcher';
import {
	SPACING_SIDES,
	SPACING_UNITS,
	getSpacingAttrKey,
	getSpacingUnitKey,
	getSpacingLinkedKey,
	parseSpacingValue,
	formatSpacingValue,
} from '../../../utils/spacingKeys';
import { parsePresetSize } from '../../../utils/parsePresetSize';
import './ResponsiveSpacingControl.scss';

const PRESET_PLACEHOLDER = '';

/**
 * @param {Object} props
 * @param {string} props.label
 * @param {'padding'|'margin'|'border'|'borderHover'|'borderRadius'|'borderRadiusHover'} props.mode
 * @param {Object} props.attributes
 * @param {Function} props.setAttributes
 * @param {Array<{name: string, slug: string, size: string}>} [props.spacingSizes]
 *   Optional theme.json presets (from useSetting('spacing.spacingSizes')).
 *   Applies to the currently active side (all sides if linked) as a
 *   one-shot starting value, same convention as ResponsiveUnitControl.
 */
export const ResponsiveSpacingControl = ( {
	label,
	mode,
	attributes,
	setAttributes,
	spacingSizes = null,
} ) => {
	const unitKey = getSpacingUnitKey( mode );
	const linkedKey = getSpacingLinkedKey( mode );
	const unit = attributes[ unitKey ] || 'px';
	const linked = !! attributes[ linkedKey ];

	const [ device, setDevice ] = useState( 'desktop' );

	const sideLabels = useMemo(
		() => ( {
			Top: __( 'Top', 'rivoblocks' ),
			Right: __( 'Right', 'rivoblocks' ),
			Bottom: __( 'Bottom', 'rivoblocks' ),
			Left: __( 'Left', 'rivoblocks' ),
		} ),
		[]
	);

	const getValueForSide = ( side ) => {
		const k = getSpacingAttrKey( mode, side, device );
		return attributes[ k ] ?? '';
	};

	const setAllSides = ( formatted ) => {
		const patch = {};
		for ( const s of SPACING_SIDES ) {
			patch[ getSpacingAttrKey( mode, s, device ) ] = formatted;
		}
		setAttributes( patch );
	};

	const handleNumericChange = ( side, raw ) => {
		const numStr =
			raw === undefined || raw === null ? '' : String( raw ).trim();
		const formatted = formatSpacingValue( numStr, unit, mode );
		if ( linked ) {
			setAllSides( formatted );
			return;
		}
		setAttributes( {
			[ getSpacingAttrKey( mode, side, device ) ]: formatted,
		} );
	};

	const handleUnitChange = ( newUnit ) => {
		const patch = { [ unitKey ]: newUnit };
		const devs = [ 'desktop', 'tablet', 'mobile' ];
		for ( const d of devs ) {
			for ( const side of SPACING_SIDES ) {
				const key = getSpacingAttrKey( mode, side, d );
				const raw = attributes[ key ];
				if ( raw === undefined || raw === null || String( raw ).trim() === '' ) {
					patch[ key ] =
						mode === 'margin'
							? ''
							: formatSpacingValue( '0', newUnit, mode );
					continue;
				}
				const { num } = parseSpacingValue( raw );
				patch[ key ] = formatSpacingValue( num, newUnit, mode );
			}
		}
		setAttributes( patch );
	};

	const handlePresetChange = ( event ) => {
		const slug = event?.target?.value;
		event.target.value = PRESET_PLACEHOLDER;

		if ( ! slug ) {
			return;
		}

		const preset = ( spacingSizes || [] ).find( ( p ) => p.slug === slug );
		const parsed = preset && parsePresetSize( preset.size );

		if ( ! parsed ) {
			return;
		}

		if ( parsed.unit !== unit ) {
			handleUnitChange( parsed.unit );
		}

		// A preset applies to all four sides for the active breakpoint —
		// there's no single "selected side" in this layout (all four are
		// always visible), so "all sides" is the coherent target, same as
		// what the link toggle already treats as the block's spacing value.
		setAllSides( formatSpacingValue( String( parsed.number ), parsed.unit, mode ) );
	};

	const toggleLinked = () => {
		const next = ! linked;
		if ( next ) {
			let source = '';
			for ( const s of SPACING_SIDES ) {
				const v = getValueForSide( s );
				if ( v && String( v ).trim() !== '' ) {
					source = v;
					break;
				}
			}
			const { num } = parseSpacingValue( source );
			const val = formatSpacingValue( num, unit, mode );
			const patch = { [ linkedKey ]: true };
			for ( const s of SPACING_SIDES ) {
				patch[ getSpacingAttrKey( mode, s, device ) ] = val;
			}
			setAttributes( patch );
		} else {
			setAttributes( { [ linkedKey ]: false } );
		}
	};

	const displayNumForSide = ( side ) => {
		const raw = linked ? getValueForSide( 'Top' ) : getValueForSide( side );
		const { num } = parseSpacingValue( raw );
		if ( num === '' ) {
			/* Margin: show blank so “unset” is clear; padding/border show 0 as default. */
			return mode === 'margin' ? '' : '0';
		}
		if (
			mode === 'padding' ||
			mode === 'border' ||
			mode === 'borderHover' ||
			mode === 'borderRadius' ||
			mode === 'borderRadiusHover'
		) {
			const p = parseFloat( num );
			if ( Number.isFinite( p ) && p < 0 ) {
				return '0';
			}
		}
		return num;
	};

	return (
		<div className="rb-responsive-spacing">
			<div className="rb-responsive-spacing__header">
				<span className="rb-responsive-spacing__title">{ label }</span>
				<div className="rb-responsive-spacing__header-right">
					<DeviceSwitcher
						activeDevice={ device }
						onChange={ setDevice }
					/>
					{ spacingSizes && spacingSizes.length > 0 && (
						<select
							className="rb-responsive-spacing__preset-select"
							defaultValue={ PRESET_PLACEHOLDER }
							onChange={ handlePresetChange }
							aria-label={ __(
								'Apply a theme spacing preset',
								'rivoblocks'
							) }
						>
							<option value={ PRESET_PLACEHOLDER }>
								{ __( 'Theme presets...', 'rivoblocks' ) }
							</option>
							{ spacingSizes.map( ( preset ) => (
								<option
									key={ preset.slug }
									value={ preset.slug }
								>
									{ preset.name }
								</option>
							) ) }
						</select>
					) }
					<SelectControl
						className="rb-responsive-spacing__unit"
						value={ unit }
						options={ SPACING_UNITS }
						onChange={ handleUnitChange }
						label={ __( 'Unit', 'rivoblocks' ) }
						hideLabelFromVision
					/>
				</div>
			</div>

			<div className="rb-responsive-spacing__track" role="group">
				<div className="rb-responsive-spacing__track-inputs">
					{ SPACING_SIDES.map( ( side, index ) => {
						const disabled =
							linked && index > 0;
						const num = displayNumForSide( side );
						return (
							<div
								key={ side }
								className="rb-responsive-spacing__track-cell"
							>
								<input
									className="rb-responsive-spacing__input-native"
									type="number"
									step="any"
									min={
										mode === 'padding' ||
										mode === 'border' ||
										mode === 'borderHover' ||
										mode === 'borderRadius' ||
										mode === 'borderRadiusHover'
											? 0
											: undefined
									}
									value={ num }
									disabled={ disabled }
									aria-disabled={ disabled }
									onChange={ ( e ) =>
										handleNumericChange(
											side,
											e.target.value
										)
									}
									aria-label={ sideLabels[ side ] }
								/>
							</div>
						);
					} ) }
				</div>
				<div className="rb-responsive-spacing__track-link">
					<Button
						className="rb-responsive-spacing__link-btn"
						variant="secondary"
						onClick={ toggleLinked }
						icon={ linked ? linkOff : link }
						label={
							linked
								? __( 'Unlink sides', 'rivoblocks' )
								: __( 'Link sides', 'rivoblocks' )
						}
						showTooltip
					/>
				</div>
			</div>

			<div
				className="rb-responsive-spacing__labels"
				aria-hidden="true"
			>
				{ SPACING_SIDES.map( ( side ) => (
					<span
						key={ side }
						className="rb-responsive-spacing__label-text"
					>
						{ sideLabels[ side ] }
					</span>
				) ) }
				<span className="rb-responsive-spacing__label-spacer" />
			</div>
			{ mode === 'margin' && (
				<p className="components-base-control__help rb-responsive-spacing__help-margin">
					{ __(
						'Empty = parent block spacing only. In flex or grid groups, gap and these margins combine; in default stack layout, a value here sets that side’s margin instead of an empty field.',
						'rivoblocks'
					) }
				</p>
			) }
		</div>
	);
};
