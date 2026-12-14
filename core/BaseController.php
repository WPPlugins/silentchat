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
 * Abstract base controller: owns a set of extensions for one domain.
 *
 * @package SilentChat
 * @since   1.0.0
 */
abstract class BaseController extends BaseObject
{
    /** @var BaseApp */
    protected $Controller;

    /** @var array<string, BaseControllerComponent> */
    protected $extensions = [];

    /**
     * Initialize the controller with the parent application.
     *
     * @param BaseApp $Controller The parent application instance.
     * @since 1.0.0
     */
    public function __construct(BaseApp $Controller)
    {
        parent::__construct();

        $this->Controller = $Controller;
        $this->on_init();
    }

    /**
     * Retrieve the parent application instance.
     *
     * @return BaseApp The application instance.
     * @since 1.0.0
     */
    public function get_app(): BaseApp
    {
        return $this->Controller;
    }

    /**
     * Register an extension on this controller.
     *
     * @param string                  $key The extension key.
     * @param BaseControllerComponent $ext The extension instance.
     * @return void
     * @since 1.0.0
     */
    public function add_extension(string $key, BaseControllerComponent $ext): void
    {
        $this->extensions[$key] = $ext;
    }

    /**
     * Retrieve a registered extension by name.
     *
     * @param string $name The extension key.
     * @return BaseControllerComponent|null The extension or null if not found.
     * @since 1.0.0
     */
    public function get_extension(string $name): ?BaseControllerComponent
    {
        return $this->extensions[$name] ?? null;
    }

    /**
     * Perform controller-specific initialization. Called during construction.
     *
     * @return void
     * @since 1.0.0
     */
    abstract protected function on_init(): void;
}
