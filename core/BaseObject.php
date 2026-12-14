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
 * Abstract base class providing error handling.
 *
 * Same shape as Forge12\Security\Core\BaseObject, so both plugins read alike.
 * Written for PHP 7.4: no mixed or union types.
 *
 * @package SilentChat
 * @since   1.0.0
 */
abstract class BaseObject
{
    /** @var string */
    private $last_error_message = '';

    /**
     * Initialize the base object.
     *
     * @since 1.0.0
     */
    public function __construct()
    {
    }

    /**
     * Check whether an error has been recorded.
     *
     * @return bool True if an error message exists.
     * @since 1.0.0
     */
    public function has_error(): bool
    {
        return '' !== $this->last_error_message;
    }

    /**
     * Retrieve the last recorded error message.
     *
     * @return string The last error message.
     * @since 1.0.0
     */
    public function get_last_error(): string
    {
        return $this->last_error_message;
    }

    /**
     * Set the last error message.
     *
     * @param string $message The error message to store.
     * @return void
     * @since 1.0.0
     */
    protected function set_error(string $message): void
    {
        $this->last_error_message = $message;
    }
}
