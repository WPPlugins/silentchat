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
 * A class a manager found on disk: its name and the file that defines it.
 *
 * @package SilentChat
 * @since   1.0.0
 */
class Component extends BaseObject
{
    /** @var string */
    protected $name;

    /** @var string */
    protected $path;

    /**
     * @param string $name Fully qualified class name.
     * @param string $path File that defines it.
     * @since 1.0.0
     */
    public function __construct(string $name, string $path)
    {
        parent::__construct();
        $this->name = $name;
        $this->path = $path;
    }

    /**
     * @return string Fully qualified class name.
     * @since 1.0.0
     */
    public function get_name(): string
    {
        return $this->name;
    }

    /**
     * @return string File that defines the class.
     * @since 1.0.0
     */
    public function get_path(): string
    {
        return $this->path;
    }
}
