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
 * Abstract base class for extensions that belong to a controller.
 *
 * @package SilentChat
 * @since   1.0.0
 */
abstract class BaseControllerComponent extends BaseObject
{
    /** @var BaseController */
    protected $Controller;

    /**
     * Initialize the component with its parent controller.
     *
     * @param BaseController $Controller The parent controller instance.
     * @since 1.0.0
     */
    public function __construct(BaseController $Controller)
    {
        parent::__construct();

        $this->Controller = $Controller;
        $this->on_init();
    }

    /**
     * Retrieve the parent controller instance.
     *
     * @return BaseController The parent controller.
     * @since 1.0.0
     */
    public function get_controller(): BaseController
    {
        return $this->Controller;
    }

    /**
     * Retrieve the application instance from the parent controller.
     *
     * @return BaseApp The application instance.
     * @since 1.0.0
     */
    public function get_app(): BaseApp
    {
        return $this->Controller->get_app();
    }

    /**
     * Register hooks. Called during construction.
     *
     * @return void
     * @since 1.0.0
     */
    abstract public function on_init(): void;
}
