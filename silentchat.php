<?php
/**
 * @formatter:off
 * Plugin Name:       SilentChat – Live Chat & AI Chatbot
 * Plugin URI:        https://silentchat.de/?utm_source=wordpress-plugin&utm_medium=referral&utm_campaign=plugin-header
 * Description:       Adds the SilentChat live chat widget to your site — hosted in Germany, no cookies, optional consent before the chat or loading on click.
 * Version:           1.3.0
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Forge12 Interactive GmbH
 * Author URI:        https://forge12.com
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       silentchat
 * Domain Path:       /languages
 * @formatter:on
 */

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat;

if (!defined('ABSPATH')) {
    exit;
}

define('SILENTCHAT_VERSION', '1.3.0');
define('SILENTCHAT_FILE', __FILE__);
define('SILENTCHAT_DIR', plugin_dir_path(__FILE__));
define('SILENTCHAT_URL', plugin_dir_url(__FILE__));
define('SILENTCHAT_BASENAME', plugin_basename(__FILE__));

// Where the widget comes from and talks to. Fixed on purpose: the plugin only
// embeds the hosted service, no self-hosted endpoints.
define('SILENTCHAT_SCRIPT_URL', 'https://cdn.silentchat.de/silentchat.min.js');
define('SILENTCHAT_API_URL', 'https://api.silentchat.de');
define('SILENTCHAT_WS_URL', 'wss://ws.silentchat.de');
define('SILENTCHAT_APP_URL', 'https://app.silentchat.de');

// Option names — also removed in uninstall.php.
define('SILENTCHAT_OPTION_KEY', 'silentchat_widget_key');
define('SILENTCHAT_OPTION_CLICK', 'silentchat_click_to_open');
define('SILENTCHAT_OPTION_EXCLUDE', 'silentchat_exclude');
define('SILENTCHAT_OPTION_LOAD', 'silentchat_load');
define('SILENTCHAT_OPTION_EXCLUDE_MODE', 'silentchat_exclude_mode');
define('SILENTCHAT_OPTION_HIDE_FOR', 'silentchat_hide_for');

// Core classes
require_once SILENTCHAT_DIR . 'core/BaseObject.php';
require_once SILENTCHAT_DIR . 'core/BaseApp.php';
require_once SILENTCHAT_DIR . 'core/BaseController.php';
require_once SILENTCHAT_DIR . 'core/BaseControllerComponent.php';
require_once SILENTCHAT_DIR . 'core/BaseManager.php';
require_once SILENTCHAT_DIR . 'core/Component.php';
require_once SILENTCHAT_DIR . 'core/WidgetKey.php';
require_once SILENTCHAT_DIR . 'core/Exclusions.php';
require_once SILENTCHAT_DIR . 'core/Settings.php';

// Manager
require_once SILENTCHAT_DIR . 'manager/ManagerController.php';

use Forge12\SilentChat\Core\BaseApp;
use Forge12\SilentChat\Manager\ManagerController;
use Forge12\SilentChat\Controller\ControllerSettings;
use Forge12\SilentChat\Controller\ControllerFrontend;
use Forge12\SilentChat\Controller\ControllerUpdate;

/**
 * Main plugin class implementing the singleton pattern.
 *
 * @since 1.0.0
 */
class SilentChat extends BaseApp
{
    /** @var SilentChat|null Singleton instance. */
    private static $instance = null;

    /**
     * Private constructor to enforce singleton pattern.
     */
    private function __construct()
    {
        $this->props = [
            'name'        => 'SilentChat',
            'version'     => SILENTCHAT_VERSION,
            'text_domain' => 'silentchat',
            'file'        => SILENTCHAT_FILE,
        ];

        parent::__construct();
    }

    private function __clone()
    {
    }

    /**
     * Get the singleton instance of the plugin.
     *
     * @return SilentChat
     */
    public static function getInstance(): SilentChat
    {
        if (null === self::$instance) {
            self::$instance = new self();
        }

        return self::$instance;
    }

    /**
     * @return void
     */
    protected function init_manager(): void
    {
        $this->manager = [
            ManagerController::class => new ManagerController($this),
        ];
    }

    /**
     * @return void
     */
    protected function init_components(): void
    {
        do_action('silentchat/init', $this);

        /** @var ManagerController $ManagerController */
        $ManagerController = $this->get_manager(ManagerController::class);

        $controllers = [
            ControllerSettings::class => $ManagerController->factory(ControllerSettings::class),
            ControllerFrontend::class => $ManagerController->factory(ControllerFrontend::class),
            // Updates and translations for copies from our own channel. In
            // the wordpress.org package it loads nothing (build.sh --wporg).
            ControllerUpdate::class   => $ManagerController->factory(ControllerUpdate::class),
        ];

        foreach ($controllers as $className => $controller) {
            $this->add_controller($className, $controller);
        }

        do_action('silentchat/after_init', $this);
    }
}

// Initialize the plugin
SilentChat::getInstance();
