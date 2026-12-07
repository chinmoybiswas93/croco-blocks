import { useState } from '@wordpress/element';
import { TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { DeviceSwitcher } from '../../ui/DeviceSwitcher/DeviceSwitcher';
import { parsePresetSize } from '../../../utils/parsePresetSize';

const DEFAULT_VALUES = {
	desktop: '',
	tablet: '',
	mobile: '',
};

const PRESET_PLACEHOLDER = '';

export const ResponsiveUnitControl = ( {
	label,
	values = {},
	unit = 'px',
	units = [
		{ value: 'px', label: 'px' },
		{ value: 'vh', label: 'vh' },
		{ value: 'rem', label: 'rem' },
		{ value: 'em', label: 'em' },
	],
	min,
	max,
	step = 1,
	onChange,
	/**
	 * Optional theme.json presets (e.g. from useSetting('typography.fontSizes')),
	 * shape [{ name, slug, size }]. When provided, a preset picker applies a
	 * starting value to the currently active breakpoint only — tablet/mobile
	 * stay independently editable as they already are.
	 */
	presets = null,
} ) => {
	const [ activeDevice, setActiveDevice ] = useState( 'desktop' );

	const currentValues = {
		...DEFAULT_VALUES,
		...values,
	};

	const handleValueChange = ( device, rawValue ) => {
		let numeric = '';

		if ( rawValue !== '' ) {
			const parsed = parseFloat( rawValue );
			numeric = Number.isNaN( parsed ) ? '' : String( parsed );
		}

		const nextValues = {
			...currentValues,
			[ device ]: numeric,
		};

		if ( typeof onChange === 'function' ) {
			onChange( {
				values: nextValues,
				unit,
			} );
		}
	};

	const handleUnitChange = ( event ) => {
		const nextUnit = event?.target?.value || unit;

		if ( typeof onChange === 'function' ) {
			onChange( {
				values: currentValues,
				unit: nextUnit,
			} );
		}
	};

	const activeValue = currentValues[ activeDevice ];

	const handlePresetChange = ( event ) => {
		const slug = event?.target?.value;
		if ( ! slug ) {
			return;
		}

		const preset = ( presets || [] ).find( ( p ) => p.slug === slug );
		const parsed = preset && parsePresetSize( preset.size );

		if ( parsed ) {
			const nextValues = {
				...currentValues,
				[ activeDevice ]: String( parsed.number ),
			};
			if ( typeof onChange === 'function' ) {
				onChange( {
					values: nextValues,
					unit: units.some( ( u ) => u.value === parsed.unit )
						? parsed.unit
						: unit,
				} );
			}
		}

		// Reset to placeholder — the preset is a one-shot starting value,
		// not a live binding, so the select shouldn't claim to "track" it.
		event.target.value = PRESET_PLACEHOLDER;
	};

	return (
		<div className="rb-responsive-unit-control">
			<div className="rb-responsive-unit-control__header">
				{ label && (
					<div className="rb-responsive-unit-control__label">
						{ label }
					</div>
				) }
				{ presets && presets.length > 0 && (
					<select
						className="rb-responsive-unit-control__preset-select"
						defaultValue={ PRESET_PLACEHOLDER }
						onChange={ handlePresetChange }
						aria-label={ __( 'Apply a theme preset', 'rivoblocks' ) }
					>
						<option value={ PRESET_PLACEHOLDER }>
							{ __( 'Theme presets...', 'rivoblocks' ) }
						</option>
						{ presets.map( ( preset ) => (
							<option key={ preset.slug } value={ preset.slug }>
								{ preset.name }
							</option>
						) ) }
					</select>
				) }
				<DeviceSwitcher
					activeDevice={ activeDevice }
					onChange={ setActiveDevice }
				/>
			</div>
			<div className="rb-responsive-unit-control__input-wrapper">
				<TextControl
					className="rb-responsive-unit-control__input"
					type="number"
					min={ min }
					max={ max }
					step={ step }
					value={ activeValue }
					onChange={ ( value ) =>
						handleValueChange( activeDevice, value )
					}
				/>
				<select
					className="rb-responsive-unit-control__unit-select"
					value={ unit }
					onChange={ handleUnitChange }
					aria-label={ __( 'Unit', 'rivoblocks' ) }
				>
					{ units.map( ( option ) => (
						<option
							key={ option.value }
							value={ option.value }
						>
							{ option.label }
						</option>
					) ) }
				</select>
			</div>
		</div>
	);
};
