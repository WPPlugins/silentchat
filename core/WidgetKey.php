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
 * The widget key: what it looks like and where it is stored.
 *
 * @package SilentChat
 * @since   1.0.0
 */
class WidgetKey
{
    /**
     * Is this a widget key as SilentChat issues it?
     *
     * Keys are "pk_" followed by the first 24 characters of a UUID
     * (internal/models/widget.go, GeneratePublicKey). The pattern allows a
     * little room so a future, longer key does not lock people out.
     *
     * @param mixed $key Candidate key.
     * @return bool
     * @since 1.0.0
     */
    public static function is_valid($key): bool
    {
        return is_string($key) && 1 === preg_match('/^pk_[A-Za-z0-9-]{16,64}$/', $key);
    }

    /**
     * The stored key, or an empty string when none or an invalid one is stored.
     *
     * @return string
     * @since 1.0.0
     */
    public static function get(): string
    {
        $key = get_option(SILENTCHAT_OPTION_KEY, '');

        return self::is_valid($key) ? $key : '';
    }
}
