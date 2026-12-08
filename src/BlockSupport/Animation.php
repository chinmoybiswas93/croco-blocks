<?php
/**
 * Entrance animation (spec 07) for any block, core blocks included.
 *
 * - Attributes `rbAnimation`, `rbAnimationDuration`, `rbAnimationDelay`, `rbAnimationOnce` and
 *   `rbAnimationStagger` are added to every registered block type (server side here, editor
 *   side in src/assets/animation/editor.js).
 * - On render, a block with an animation gets `rb-animate` plus data attributes on its root
 *   tag, and the shared runtime (build/animation/view.js + view.css) is enqueued, once per page.
 * - The hidden pre-animation state comes only from a class the script adds, so with no
 *   JavaScript (or with reduced motion) the content is simply visible.
 *
 * @package RivoBlocks
 */

namespace RivoBlocks\BlockSupport;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Animation {

	/** Runtime handles (script and style share the name). */
	const HANDLE = 'rivoblocks-animation';

	/** Editor script handle. */
	const EDITOR_HANDLE = 'rivoblocks-animation-editor';

	/** The animation names the runtime styles. */
	const TYPES = array( 'fade', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'zoom-in', 'zoom-out' );

	/**
	 * Wire the hooks.
	 *
	 * @return void
	 */
	public static function register() {
		self::register_assets();
		add_filter( 'render_block', array( __CLASS__, 'render' ), 10, 2 );
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'enqueue_editor' ) );
		add_action( 'enqueue_block_assets', array( __CLASS__, 'enqueue_editor_canvas_style' ) );
	}

	/**
	 * Hooks that must exist before core registers its blocks (on `init`): the attributes have
	 * to be on every block type, or the REST block renderer rejects them (HTTP 400).
	 *
	 * @return void
	 */
	public static function boot() {
		add_filter( 'register_block_type_args', array( __CLASS__, 'add_attributes' ), 10, 2 );
	}

	/**
	 * The attribute definitions, also used by the editor (it reads the server's block types).
	 *
	 * @return array
	 */
	public static function attributes() {
		return array(
			'rbAnimation'         => array(
				'type'    => 'string',
				'default' => '',
			),
			'rbAnimationDuration' => array( 'type' => 'number' ),
			'rbAnimationDelay'    => array( 'type' => 'number' ),
			'rbAnimationOnce'     => array(
				'type'    => 'boolean',
				'default' => true,
			),
			'rbAnimationStagger'  => array( 'type' => 'number' ),
		);
	}

	/**
	 * Whether a block type can carry an animation. All of them by default.
	 *
	 * @param string $name Block name.
	 * @return bool
	 */
	public static function supports( $name ) {
		$skip = array( 'core/freeform', 'core/missing', 'core/html', 'core/shortcode', 'core/template-part', 'core/post-content', 'core/pattern', 'core/block' );
		/**
		 * Filters whether a block type gets the entrance-animation attributes and panel.
		 *
		 * @param bool   $supported Default: true unless in the skip list.
		 * @param string $name      Block name.
		 */
		return (bool) apply_filters( 'rivoblocks_animation_supported', ! in_array( $name, $skip, true ), $name );
	}

	/**
	 * Add the attributes to a block type.
	 *
	 * @param array  $args Block type settings.
	 * @param string $name Block name.
	 * @return array
	 */
	public static function add_attributes( $args, $name ) {
		if ( ! is_string( $name ) || ! self::supports( $name ) ) {
			return $args;
		}
		$attrs              = isset( $args['attributes'] ) && is_array( $args['attributes'] ) ? $args['attributes'] : array();
		$args['attributes'] = array_merge( self::attributes(), $attrs );
		return $args;
	}

	/**
	 * Register the runtime and editor assets from build/animation/.
	 *
	 * @return void
	 */
	private static function register_assets() {
		$dir = RIVOBLOCKS_PLUGIN_DIR . 'build/animation/';
		$url = RIVOBLOCKS_PLUGIN_URL . 'build/animation/';

		if ( file_exists( $dir . 'view.js' ) ) {
			$asset = file_exists( $dir . 'view.asset.php' ) ? include $dir . 'view.asset.php' : array(
				'dependencies' => array(),
				'version'      => RIVOBLOCKS_VERSION,
			);
			wp_register_script(
				self::HANDLE,
				$url . 'view.js',
				array(),
				$asset['version'],
				array(
					'in_footer' => true,
					'strategy'  => 'defer',
				)
			);
		}
		if ( file_exists( $dir . 'style-view.css' ) ) {
			wp_register_style( self::HANDLE, $url . 'style-view.css', array(), (string) filemtime( $dir . 'style-view.css' ) );
		}
		if ( file_exists( $dir . 'editor.js' ) ) {
			$asset = file_exists( $dir . 'editor.asset.php' ) ? include $dir . 'editor.asset.php' : array(
				'dependencies' => array( 'wp-blocks', 'wp-hooks', 'wp-compose', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-i18n' ),
				'version'      => RIVOBLOCKS_VERSION,
			);
			wp_register_script( self::EDITOR_HANDLE, $url . 'editor.js', $asset['dependencies'], $asset['version'], true );
		}
	}

	/**
	 * Editor: the Animation panel and the attribute registration for every block.
	 *
	 * @return void
	 */
	public static function enqueue_editor() {
		if ( wp_script_is( self::EDITOR_HANDLE, 'registered' ) ) {
			wp_enqueue_script( self::EDITOR_HANDLE );
			wp_set_script_translations( self::EDITOR_HANDLE, 'rivoblocks' );
		}
	}

	/**
	 * Editor canvas (iframe): the runtime CSS, for the Play preview.
	 *
	 * @return void
	 */
	public static function enqueue_editor_canvas_style() {
		if ( is_admin() && wp_style_is( self::HANDLE, 'registered' ) ) {
			wp_enqueue_style( self::HANDLE );
		}
	}

	/**
	 * Mark an animated block's root tag and enqueue the runtime.
	 *
	 * @param string $content Rendered block HTML.
	 * @param array  $block   Parsed block.
	 * @return string
	 */
	public static function render( $content, $block ) {
		$type = isset( $block['attrs']['rbAnimation'] ) ? (string) $block['attrs']['rbAnimation'] : '';
		if ( '' === $type || '' === trim( $content ) || is_admin() || ! in_array( $type, self::TYPES, true ) ) {
			return $content;
		}

		$attrs = $block['attrs'];
		$tags  = new \WP_HTML_Tag_Processor( $content );
		if ( ! $tags->next_tag() ) {
			return $content;
		}

		$tags->add_class( 'rb-animate' );
		$tags->set_attribute( 'data-rb-animation', $type );
		if ( isset( $attrs['rbAnimationOnce'] ) && false === $attrs['rbAnimationOnce'] ) {
			$tags->set_attribute( 'data-rb-animation-once', 'false' );
		}
		$vars = array();
		foreach ( array(
			'rbAnimationDuration' => '--rb-animation-duration',
			'rbAnimationDelay'    => '--rb-animation-delay',
			'rbAnimationStagger'  => '--rb-animation-stagger',
		) as $key => $var ) {
			if ( isset( $attrs[ $key ] ) && is_numeric( $attrs[ $key ] ) && $attrs[ $key ] >= 0 ) {
				$vars[] = $var . ':' . min( 10000, (int) $attrs[ $key ] ) . 'ms';
			}
		}
		if ( ! empty( $attrs['rbAnimationStagger'] ) ) {
			$tags->set_attribute( 'data-rb-animation-stagger', '' );
		}
		if ( $vars ) {
			$style = (string) $tags->get_attribute( 'style' );
			$style = '' === $style ? '' : rtrim( $style, '; ' ) . ';';
			$tags->set_attribute( 'style', $style . implode( ';', $vars ) );
		}

		if ( wp_script_is( self::HANDLE, 'registered' ) ) {
			wp_enqueue_script( self::HANDLE );
		}
		if ( wp_style_is( self::HANDLE, 'registered' ) ) {
			wp_enqueue_style( self::HANDLE );
		}

		return $tags->get_updated_html();
	}
}
