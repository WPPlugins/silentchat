<?php

/**
 * @package SilentChat
 * @since   1.2.0
 */

namespace Forge12\SilentChat\Core;

if (!defined('ABSPATH')) {
    exit;
}

/**
 * The plugin's choices, read in one place. The frontend and the settings
 * screen both go through here, so a value that is not on the list can never
 * reach either of them.
 *
 * @package SilentChat
 * @since   1.2.0
 */
class Settings
{
    const LOAD_IMMEDIATE   = 'immediate';
    const LOAD_INTERACTION = 'interaction';
    const LOAD_CLICK       = 'click';

    const MODE_HIDE = 'hide';
    const MODE_SHOW = 'show';

    const HIDE_NONE     = 'none';
    const HIDE_EDITORS  = 'editors';
    const HIDE_LOGGEDIN = 'loggedin';

    /**
     * When does the widget script load?
     *
     * Installations from 1.0/1.1 only have the old checkbox; it counts until
     * the new choice is saved for the first time.
     *
     * @return string One of the LOAD_* constants.
     * @since 1.2.0
     */
    public static function load_mode(): string
    {
        $stored = get_option(SILENTCHAT_OPTION_LOAD, '');

        if (in_array($stored, [self::LOAD_IMMEDIATE, self::LOAD_INTERACTION, self::LOAD_CLICK], true)) {
            return $stored;
        }

        return get_option(SILENTCHAT_OPTION_CLICK) ? self::LOAD_CLICK : self::LOAD_IMMEDIATE;
    }

    /**
     * Is the page list a list of pages to hide on, or the only pages to show on?
     *
     * @return string MODE_HIDE or MODE_SHOW.
     * @since 1.2.0
     */
    public static function exclude_mode(): string
    {
        return self::MODE_SHOW === get_option(SILENTCHAT_OPTION_EXCLUDE_MODE, '') ? self::MODE_SHOW : self::MODE_HIDE;
    }

    /**
     * Who does not get the chat although the page would show it?
     *
     * @return string One of the HIDE_* constants.
     * @since 1.2.0
     */
    public static function hide_for(): string
    {
        $stored = get_option(SILENTCHAT_OPTION_HIDE_FOR, '');

        return in_array($stored, [self::HIDE_EDITORS, self::HIDE_LOGGEDIN], true) ? $stored : self::HIDE_NONE;
    }

    /**
     * Does the current visitor belong to the group the chat is hidden for?
     *
     * @return bool
     * @since 1.2.0
     */
    public static function hidden_for_current_user(): bool
    {
        switch (self::hide_for()) {
            case self::HIDE_LOGGEDIN:
                return is_user_logged_in();
            case self::HIDE_EDITORS:
                return current_user_can('edit_posts');
            default:
                return false;
        }
    }
}
