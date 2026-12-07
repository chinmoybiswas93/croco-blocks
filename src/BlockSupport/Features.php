<?php
/**
 * Block feature framework (spec 00): one schema for shared attributes, a declarations
 * registry, and per-block opt-out via block.json "rivoblocks": { "disableFeatures": [] }.
 *
 * @package RivoBlocks
 */

namespace RivoBlocks\BlockSupport;

defined( 'ABSPATH' ) || exit;

class Features {

	/**
	 * @var array|null Decoded config/features.json.
	 */
	private static $schema = null;

	/**
	 * @var array<string, callable> Feature name => callable( array $attributes ): string.
	 */
	private static $declarations = array();

	/**
	 * @var array<string, string[]> Block name => disabled feature names, from block.json.
	 */
	private static $disabled = array();

	/**
	 * @return array{sides: string[], devices: string[], features: array, extra: array}
	 */
	public static function schema() {
		if ( null === self::$schema ) {
			$file   = RIVOBLOCKS_PLUGIN_DIR . 'config/features.json';
			$data   = file_exists( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : null; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$data   = is_array( $data ) ? $data : array();
			$schema = array(
				'sides'    => isset( $data['sides'] ) ? (array) $data['sides'] : array(),
				'devices'  => isset( $data['devices'] ) ? (array) $data['devices'] : array(),
				'features' => isset( $data['features'] ) ? (array) $data['features'] : array(),
				'extra'    => isset( $data['extra'] ) ? (array) $data['extra'] : array(),
			);
			/**
			 * Filter the feature schema (add a feature from another plugin).
			 *
			 * @param array $schema Decoded config/features.json.
			 */
			self::$schema = apply_filters( 'rivoblocks_feature_schema', $schema );
		}
		return self::$schema;
	}

	/**
	 * @return string[] Feature names in schema order.
	 */
	public static function names() {
		$names = array();
		foreach ( self::schema()['features'] as $feature ) {
			if ( isset( $feature['name'] ) ) {
				$names[] = (string) $feature['name'];
			}
		}
		return $names;
	}

	/**
	 * Attribute definitions for one feature, in key order.
	 *
	 * @param array $feature One entry of schema()['features'].
	 * @return array<string, array{type: string, default: mixed}>
	 */
	public static function expand( $feature ) {
		$schema = self::schema();
		$out    = array();
		$groups = isset( $feature['groups'] ) ? (array) $feature['groups'] : array();

		foreach ( $groups as $group ) {
			$variants = ! empty( $group['hover'] ) ? array( '', 'Hover' ) : array( '' );
			foreach ( $variants as $variant ) {
				$base = 'rb' . $group['key'] . $variant;

				foreach ( isset( $group['before'] ) ? $group['before'] : array() as $suffix => $def ) {
					$out[ $base . $suffix ] = $def;
				}
				if ( ! empty( $group['sides'] ) ) {
					$empty = array(
						'type'    => 'string',
						'default' => '',
					);
					foreach ( $schema['sides'] as $side ) {
						$out[ $base . $side ] = $empty;
					}
					foreach ( $schema['sides'] as $side ) {
						foreach ( $schema['devices'] as $device ) {
							$out[ $base . $side . $device ] = $empty;
						}
					}
				}
				if ( isset( $group['unit'] ) ) {
					$out[ $base . 'Unit' ] = array(
						'type'    => 'string',
						'default' => (string) $group['unit'],
					);
				}
				if ( ! empty( $group['linked'] ) ) {
					$out[ $base . 'Linked' ] = array(
						'type'    => 'boolean',
						'default' => false,
					);
				}
				foreach ( isset( $group['after'] ) ? $group['after'] : array() as $suffix => $def ) {
					$out[ $base . $suffix ] = $def;
				}
			}
		}
		return $out;
	}

	/**
	 * All shared attributes for a block, minus its disabled features.
	 *
	 * @param string $block_name Block name.
	 * @return array<string, array>
	 */
	public static function block_attributes( $block_name = '' ) {
		$out = array();
		foreach ( self::schema()['features'] as $feature ) {
			if ( ! self::is_enabled( $block_name, isset( $feature['name'] ) ? $feature['name'] : '' ) ) {
				continue;
			}
			$out = array_merge( $out, self::expand( $feature ) );
		}
		return array_merge( $out, self::schema()['extra'] );
	}

	/**
	 * @param string $block_name Block name.
	 * @param string $feature    Feature name.
	 * @return bool
	 */
	public static function is_enabled( $block_name, $feature ) {
		return ! ( isset( self::$disabled[ $block_name ] ) && in_array( $feature, self::$disabled[ $block_name ], true ) );
	}

	/**
	 * Register the PHP twin of a feature's JS `declarations`.
	 *
	 * @param string   $feature  Feature name.
	 * @param callable $callback Receives the attributes, returns "prop:value;…;" or "".
	 */
	public static function register_declarations( $feature, $callback ) {
		self::$declarations[ $feature ] = $callback;
	}

	/**
	 * Inline declarations of every enabled feature, in schema order ("a:b;c:d;" or "").
	 *
	 * @param string $block_name Block name.
	 * @param array  $attributes Block attributes.
	 * @return string
	 */
	public static function declarations( $block_name, $attributes ) {
		$out = '';
		foreach ( self::names() as $name ) {
			if ( ! isset( self::$declarations[ $name ] ) || ! self::is_enabled( $block_name, $name ) ) {
				continue;
			}
			$fragment = (string) call_user_func( self::$declarations[ $name ], is_array( $attributes ) ? $attributes : array() );
			if ( '' !== $fragment ) {
				$out .= rtrim( $fragment, ';' ) . ';';
			}
		}
		return $out;
	}

	/**
	 * block_type_metadata filter: remember "rivoblocks": { "disableFeatures": [] }.
	 *
	 * @param array $metadata block.json contents.
	 * @return array
	 */
	public static function capture_metadata( $metadata ) {
		if ( isset( $metadata['name'], $metadata['rivoblocks']['disableFeatures'] ) && is_array( $metadata['rivoblocks']['disableFeatures'] ) ) {
			self::$disabled[ $metadata['name'] ] = array_values( array_map( 'strval', $metadata['rivoblocks']['disableFeatures'] ) );
		}
		return $metadata;
	}

	/**
	 * Default declarations for the built-in features.
	 */
	public static function register_defaults() {
		self::register_declarations(
			'padding',
			static function ( $a ) {
				return SpacingCss::spacing_vars_style( $a, array( 'padding' ) );
			}
		);
		self::register_declarations(
			'margin',
			static function ( $a ) {
				return SpacingCss::spacing_vars_style( $a, array( 'margin' ) );
			}
		);
		self::register_declarations( 'border', array( SpacingCss::class, 'border_vars_style' ) );
		self::register_declarations( 'background', array( SpacingCss::class, 'background_style_fragment' ) );
		/**
		 * Register declarations for added features: Features::register_declarations( $name, $cb ).
		 */
		do_action( 'rivoblocks_register_feature_declarations' );
	}
}
