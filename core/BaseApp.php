<?php

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat\Core;

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Abstract base application class that bootstraps managers and controllers.
 *
 * Mirrors Forge12\Security\Core\BaseApp with one difference: translations are
 * not loaded here. A copy from wordpress.org gets its language packs from
 * there, and Plugin Check flags loading a text domain by hand in such a copy —
 * so loading the bundled catalogues is the job of the update controller, which
 * only the copy from our own channel contains (see build.sh --wporg).
 *
 * @package SilentChat
 * @since   1.0.0
 */
abstract class BaseApp extends BaseObject
{
    /** @var array<string, string> */
    protected $props = [];

    /** @var array<string, BaseManager> */
    protected $manager = [];

    /** @var array<string, BaseController> */
    protected $controllers = [];

    /**
     * Initialize the application and register the plugins_loaded hook.
     *
     * @since 1.0.0
     */
    public function __construct()
    {
        parent::__construct();

        add_action('plugins_loaded', [$this, 'after_plugins_loaded'], 1);
    }

    /**
     * Log an error message when WP_DEBUG and WP_DEBUG_LOG are enabled.
     *
     * @param string $message The message to log.
     * @return void
     * @since 1.0.0
     */
    public function error(string $message): void
    {
        if (defined('WP_DEBUG') && WP_DEBUG && defined('WP_DEBUG_LOG') && WP_DEBUG_LOG) {
            // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- Debug logging behind WP_DEBUG check.
            error_log('[SilentChat] ' . $message);
        }
    }

    /**
     * Callback executed after all plugins are loaded.
     *
     * @return void
     * @since 1.0.0
     */
    public function after_plugins_loaded(): void
    {
        $this->on_init();
        $this->init_manager();
        $this->init_components();
    }

    /**
     * Hook for custom initialization logic. Override in subclasses.
     *
     * @return void
     * @since 1.0.0
     */
    public function on_init(): void
    {
    }

    /**
     * Initialize all managers required by the application.
     *
     * @return void
     * @since 1.0.0
     */
    abstract protected function init_manager(): void;

    /**
     * Initialize all controllers required by the application.
     *
     * @return void
     * @since 1.0.0
     */
    abstract protected function init_components(): void;

    /**
     * Retrieve a registered manager by name.
     *
     * @param string $name The manager identifier.
     * @return BaseManager The requested manager instance.
     * @throws \RuntimeException If the manager is not registered.
     * @since 1.0.0
     */
    public function get_manager(string $name): BaseManager
    {
        if (!isset($this->manager[$name])) {
            throw new \RuntimeException(sprintf('Manager %s not found.', esc_attr($name)));
        }

        return $this->manager[$name];
    }

    /**
     * Register a controller.
     *
     * @param string         $name       The controller class name.
     * @param BaseController $controller The controller instance.
     * @return void
     * @since 1.0.0
     */
    protected function add_controller(string $name, BaseController $controller): void
    {
        $this->controllers[$name] = $controller;
    }

    /**
     * Retrieve a registered controller, or null if it is not loaded.
     *
     * @param string $name The controller class name.
     * @return BaseController|null
     * @since 1.0.0
     */
    public function get_controller(string $name): ?BaseController
    {
        return $this->controllers[$name] ?? null;
    }

    /**
     * Retrieve a stored application property.
     *
     * @param string $name The property name.
     * @return string The property value or an empty string if not set.
     * @since 1.0.0
     */
    public function get_prop(string $name): string
    {
        return isset($this->props[$name]) ? (string) $this->props[$name] : '';
    }
}
