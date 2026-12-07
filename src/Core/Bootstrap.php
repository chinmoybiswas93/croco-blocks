<?php
/**
 * Loads the plugin after translations and other plugins are available.
 *
 * @package RivoBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'plugins_loaded',
	static function () {
		\RivoBlocks\Core\Plugin::instance()->run();
	},
	10
);
