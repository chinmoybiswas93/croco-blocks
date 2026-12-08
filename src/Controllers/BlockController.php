<?php
/**
 * Block registration, shared attributes, and front-end style enqueue.
 *
 * @package RivoBlocks
 */

namespace RivoBlocks\Controllers;

use RivoBlocks\Core\Plugin;
use RivoBlocks\BlockSupport\Animation;
use RivoBlocks\BlockSupport\Features;
use RivoBlocks\BlockSupport\InstanceCss;

class BlockController {

	/** Frontend handle for the shared feature rules (keyed on .rb-block). */
	const FEATURES_STYLE = 'rivoblocks-features';

	/** Editor handle for the same rules on the editor root. */
	const FEATURES_EDITOR_STYLE = 'rivoblocks-features-editor';

	/**
	 * Merge the feature attributes and the shared feature stylesheets into every rivoblocks block.
	 *
	 * @param array  $args Block type settings.
	 * @param string $name Block name (e.g. rivoblocks/navigation-menu).
	 * @return array
	 */
	public static function merge_feature_args( $args, $name ) {
		if ( ! is_string( $name ) || strpos( $name, 'rivoblocks/' ) !== 0 ) {
			return $args;
		}

		$shared             = Features::block_attributes( $name );
		$attrs              = isset( $args['attributes'] ) && is_array( $args['attributes'] ) ? $args['attributes'] : array();
		$args['attributes'] = array_merge( $shared, $attrs );

		foreach ( array(
			'style_handles'        => self::FEATURES_STYLE,
			'editor_style_handles' => self::FEATURES_EDITOR_STYLE,
		) as $key => $handle ) {
			if ( ! wp_style_is( $handle, 'registered' ) ) {
				continue;
			}
			$handles = isset( $args[ $key ] ) && is_array( $args[ $key ] ) ? $args[ $key ] : array();
			if ( ! in_array( $handle, $handles, true ) ) {
				array_unshift( $handles, $handle );
			}
			$args[ $key ] = $handles;
		}

		return $args;
	}

	/**
	 * Register the shared feature stylesheets (build/block-support/).
	 *
	 * @return void
	 */
	private static function register_feature_styles() {
		$files = array(
			self::FEATURES_STYLE        => 'style-index.css',
			self::FEATURES_EDITOR_STYLE => 'index.css',
		);
		foreach ( $files as $handle => $file ) {
			$path = RIVOBLOCKS_PLUGIN_DIR . 'build/block-support/' . $file;
			if ( file_exists( $path ) ) {
				wp_register_style( $handle, RIVOBLOCKS_PLUGIN_URL . 'build/block-support/' . $file, array(), (string) filemtime( $path ) );
			}
		}
	}

	/**
	 * @return void
	 */
	public static function register() {
		InstanceCss::bootstrap();
		Features::register_defaults();
		self::register_feature_styles();
		Animation::register();

		add_filter( 'block_type_metadata', array( Features::class, 'capture_metadata' ) );
		add_filter( 'register_block_type_args', array( __CLASS__, 'merge_feature_args' ), 10, 2 );

		$active = Plugin::get_active_blocks();

		foreach ( $active as $slug ) {
			$block_dir = RIVOBLOCKS_PLUGIN_DIR . 'build/blocks/' . $slug;

			if ( file_exists( $block_dir . '/block.json' ) ) {
				register_block_type( $block_dir );
			}
		}

		add_filter( 'render_block', array( __CLASS__, 'enqueue_frontend_block_style_on_render' ), 10, 2 );

		if ( current_user_can( 'manage_options' ) ) {
			$all     = Plugin::get_all_block_slugs();
			$missing = array();

			foreach ( $all as $slug ) {
				if ( ! file_exists( RIVOBLOCKS_PLUGIN_DIR . 'build/blocks/' . $slug . '/block.json' ) ) {
					$missing[] = $slug;
				}
			}

			if ( ! empty( $missing ) ) {
				add_action(
					'admin_notices',
					static function () use ( $missing ) {
						echo '<div class="notice notice-warning"><p>';
						echo esc_html(
							sprintf(
								/* translators: 1: npm command, 2: block names */
								__( 'Rivo Blocks: run %1$s in the plugin folder so blocks load (%2$s).', 'rivoblocks' ),
								'npm run build',
								implode( ', ', $missing )
							)
						);
						echo '</p></div>';
					}
				);
			}
		}
	}

	/**
	 * Enqueue block frontend CSS when a block is rendered (including template parts / FSE).
	 *
	 * @param string $block_content Rendered HTML.
	 * @param array  $parsed_block  Parsed block.
	 * @return string Unchanged HTML.
	 */
	public static function enqueue_frontend_block_style_on_render( $block_content, $parsed_block ) {
		if ( is_admin() ) {
			return $block_content;
		}

		$name = isset( $parsed_block['blockName'] ) ? $parsed_block['blockName'] : '';
		if ( ! is_string( $name ) || strpos( $name, 'rivoblocks/' ) !== 0 ) {
			return $block_content;
		}

		$slug       = substr( $name, strlen( 'rivoblocks/' ) );
		$block_type = \WP_Block_Type_Registry::get_instance()->get_registered( $name );

		if ( $block_type && ! empty( $block_type->style_handles ) ) {
			foreach ( $block_type->style_handles as $handle ) {
				wp_enqueue_style( $handle );
			}
			return $block_content;
		}

		$path = RIVOBLOCKS_PLUGIN_DIR . 'build/blocks/' . $slug . '/style-index.css';
		$url  = RIVOBLOCKS_PLUGIN_URL . 'build/blocks/' . $slug . '/style-index.css';

		if ( ! file_exists( $path ) ) {
			return $block_content;
		}

		$handle = 'rivoblocks-' . $slug . '-style-fallback';
		if ( ! wp_style_is( $handle, 'registered' ) ) {
			wp_register_style(
				$handle,
				$url,
				array(),
				RIVOBLOCKS_VERSION
			);
		}
		wp_enqueue_style( $handle );

		return $block_content;
	}
}
