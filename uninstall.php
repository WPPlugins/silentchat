<?php
/**
 * Removes everything the plugin stored when it is deleted.
 *
 * @package SilentChat
 */

if (!defined('WP_UNINSTALL_PLUGIN')) {
    exit;
}

delete_option('silentchat_widget_key');
delete_option('silentchat_click_to_open');
delete_option('silentchat_exclude');
delete_option('silentchat_load');
delete_option('silentchat_exclude_mode');
delete_option('silentchat_hide_for');

// Cache of the update check (copies from our own channel only).
delete_transient('silentchat_update_info');
