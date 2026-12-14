<?php

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat\Controller;

if (!defined('ABSPATH')) {
    exit;
}

use Forge12\SilentChat\Core\BaseControllerComponent;
use Forge12\SilentChat\Core\Exclusions;
use Forge12\SilentChat\Core\Settings;
use Forge12\SilentChat\Core\WidgetKey;

/**
 * Settings page: a React screen (ui/react-app) that reads and saves through
 * our own REST routes (Extension_Settings_Rest). The options are still
 * registered here, so options.php and update_option() run the same sanitizers.
 *
 * @since 1.0.0
 */
class Extension_Settings_Page extends BaseControllerComponent
{
    const PAGE   = 'silentchat';
    const GROUP  = 'silentchat_settings';
    const HANDLE = 'silentchat-admin';
    // Built by ui/react-app (npm run build), shipped in the package.
    const DIST   = 'ui/react-app/dist/';

    /**
     * Register hooks.
     *
     * @return void
     */
    public function on_init(): void
    {
        add_action('admin_menu', [$this, 'add_page']);
        // admin_init for options.php, rest_api_init for our REST routes: a REST
        // request never fires admin_init, and update_option() there must run
        // the same sanitizers as options.php.
        add_action('admin_init', [$this, 'register']);
        add_action('rest_api_init', [$this, 'register']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
        add_filter('script_loader_tag', [$this, 'module_type'], 10, 2);
        add_filter('plugin_action_links_' . SILENTCHAT_BASENAME, [$this, 'action_links']);
    }

    /**
     * Adds the page under Settings.
     *
     * @return void
     */
    public function add_page(): void
    {
        $hook = add_options_page(
            __('SilentChat', 'silentchat'),
            __('SilentChat', 'silentchat'),
            'manage_options',
            self::PAGE,
            [$this, 'render']
        );

        if ($hook) {
            add_action('load-' . $hook, [$this, 'on_page_load']);
        }
    }

    /**
     * Runs only when our page loads: notices of WordPress and other plugins
     * would sit above the screen and push it down (same as SilentShield,
     * ui/ReactApp.php). Errors of the screen itself are shown inside it.
     *
     * @return void
     */
    public function on_page_load(): void
    {
        remove_all_actions('admin_notices');
        remove_all_actions('all_admin_notices');
    }

    /**
     * "Settings" link on the plugins screen.
     *
     * @param string[] $links Existing links.
     * @return string[]
     */
    public function action_links($links): array
    {
        $links = (array) $links;
        $url = admin_url('options-general.php?page=' . self::PAGE);
        array_unshift($links, '<a href="' . esc_url($url) . '">' . esc_html__('Settings', 'silentchat') . '</a>');

        return $links;
    }

    /**
     * Registers the options, so the sanitize callbacks below run on every
     * update_option() — from options.php, from our own route
     * (Extension_Settings_Rest) and from code alike. Not `show_in_rest`:
     * since 1.3 the screen saves through silentchat/v1 only, and the options
     * need not appear in the core endpoint /wp/v2/settings.
     *
     * @return void
     */
    public function register(): void
    {
        register_setting(self::GROUP, SILENTCHAT_OPTION_KEY, [
            'type'              => 'string',
            'sanitize_callback' => [$this, 'sanitize_key'],
            'default'           => '',
        ]);
        register_setting(self::GROUP, SILENTCHAT_OPTION_CLICK, [
            'type'              => 'boolean',
            'sanitize_callback' => [$this, 'sanitize_bool'],
            'default'           => false,
        ]);
        register_setting(self::GROUP, SILENTCHAT_OPTION_EXCLUDE, [
            'type'              => 'string',
            'sanitize_callback' => [$this, 'sanitize_exclude'],
            'default'           => '',
        ]);
        register_setting(self::GROUP, SILENTCHAT_OPTION_LOAD, [
            'type'              => 'string',
            'sanitize_callback' => [$this, 'sanitize_load'],
            'default'           => '',
        ]);
        register_setting(self::GROUP, SILENTCHAT_OPTION_EXCLUDE_MODE, [
            'type'              => 'string',
            'sanitize_callback' => [$this, 'sanitize_exclude_mode'],
            'default'           => Settings::MODE_HIDE,
        ]);
        register_setting(self::GROUP, SILENTCHAT_OPTION_HIDE_FOR, [
            'type'              => 'string',
            'sanitize_callback' => [$this, 'sanitize_hide_for'],
            'default'           => Settings::HIDE_NONE,
        ]);
    }

    /**
     * One of the allowed values, or the fallback — a value that is not on the
     * list must never be stored, whoever sends it.
     *
     * @param mixed    $value    Submitted value.
     * @param string[] $allowed  Allowed values.
     * @param string   $fallback Stored when the value is not allowed.
     * @return string
     */
    private function one_of($value, array $allowed, string $fallback): string
    {
        $value = is_string($value) ? $value : '';

        return in_array($value, $allowed, true) ? $value : $fallback;
    }

    /**
     * @param mixed $value Submitted value.
     * @return string
     */
    public function sanitize_load($value): string
    {
        return $this->one_of($value, [Settings::LOAD_IMMEDIATE, Settings::LOAD_INTERACTION, Settings::LOAD_CLICK], Settings::load_mode());
    }

    /**
     * @param mixed $value Submitted value.
     * @return string
     */
    public function sanitize_exclude_mode($value): string
    {
        return $this->one_of($value, [Settings::MODE_HIDE, Settings::MODE_SHOW], Settings::MODE_HIDE);
    }

    /**
     * @param mixed $value Submitted value.
     * @return string
     */
    public function sanitize_hide_for($value): string
    {
        return $this->one_of($value, [Settings::HIDE_NONE, Settings::HIDE_EDITORS, Settings::HIDE_LOGGEDIN], Settings::HIDE_NONE);
    }

    /**
     * Loads the React screen (ui/react-app/dist) — only on our page.
     *
     * React and wp-i18n come from WordPress, so every plugin on the page shares
     * one React instance and the bundle stays small (same as SilentShield,
     * ui/ReactApp.php). The texts are in the script itself and are translated
     * through wp_set_script_translations().
     *
     * @param string $hook Current admin page.
     * @return void
     */
    public function enqueue($hook): void
    {
        if ('settings_page_' . self::PAGE !== $hook) {
            return;
        }

        $js_file  = SILENTCHAT_DIR . self::DIST . self::HANDLE . '.js';
        $css_file = SILENTCHAT_DIR . self::DIST . self::HANDLE . '.css';

        if (!file_exists($js_file)) {
            return;
        }

        // filemtime() rather than the plugin version alone: a rebuilt screen
        // within the same version must not be served from the browser cache.
        $version = SILENTCHAT_VERSION . '-' . (string) filemtime($js_file);

        if (file_exists($css_file)) {
            wp_enqueue_style(self::HANDLE, SILENTCHAT_URL . self::DIST . self::HANDLE . '.css', [], $version);
        }

        $deps = ['react', 'react-dom', 'wp-i18n'];
        // react-jsx-runtime exists from WordPress 6.6; on 6.3–6.5 the bundle
        // falls back to React.createElement (see vite.config.ts).
        if (wp_script_is('react-jsx-runtime', 'registered')) {
            $deps[] = 'react-jsx-runtime';
        }

        wp_enqueue_script(self::HANDLE, SILENTCHAT_URL . self::DIST . self::HANDLE . '.js', $deps, $version, true);

        // Without a path WordPress looks for language packs in wp-content/languages
        // (translate.wordpress.org). The copy from our own channel points it at
        // the bundled catalogue — Extension_Update_Translations.
        wp_set_script_translations(self::HANDLE, 'silentchat');

        $utm = '?utm_source=wordpress-plugin&utm_medium=referral&utm_campaign=settings';

        wp_localize_script(self::HANDLE, 'silentChatConfig', [
            // rest_url(), never a fixed "/wp-json/": that breaks on plain permalinks.
            'restUrl'     => esc_url_raw(rest_url(Extension_Settings_Rest::NAMESPACE_V1 . '/')),
            'nonce'       => wp_create_nonce('wp_rest'),
            'version'     => SILENTCHAT_VERSION,
            'locale'      => determine_locale(),
            'siteUrl'     => esc_url_raw(home_url('/')),
            'appUrl'      => esc_url_raw(SILENTCHAT_APP_URL . '/' . $utm),
            'registerUrl' => esc_url_raw(SILENTCHAT_APP_URL . '/register' . $utm),
            'homeUrl'     => esc_url_raw('https://silentchat.de/' . $utm),
            'forumUrl'    => esc_url_raw('https://wordpress.org/support/plugin/silentchat/'),
            // Page titles for the rules ("Contact" instead of "42"). Non-scalar
            // values pass wp_localize_script() unchanged.
            'ruleTitles'  => (object) $this->rule_titles(),
            'privacyHtml' => $this->privacy_extra(),
        ]);
    }

    /**
     * Adds type="module" to our script tag: the Vite bundle loads its pages
     * with dynamic import(), which needs an ES module.
     *
     * @param string $tag    The script tag.
     * @param string $handle Script handle.
     * @return string
     */
    public function module_type($tag, $handle): string
    {
        $tag = (string) $tag;

        if (self::HANDLE !== $handle || false !== strpos($tag, 'type="module"')) {
            return $tag;
        }

        return str_replace('<script ', '<script type="module" ', $tag);
    }

    /**
     * Keeps a valid key, rejects anything else with a notice and keeps the
     * previous value — a typo must not silently remove the chat.
     *
     * @param mixed $value Submitted value.
     * @return string
     */
    public function sanitize_key($value): string
    {
        $value = trim(sanitize_text_field((string) $value));

        if ('' === $value || WidgetKey::is_valid($value)) {
            return $value;
        }

        // The notice is for options.php. add_settings_error() lives in wp-admin
        // and does not exist during a REST request — calling it there is a fatal
        // error. The React screen shows its own message when the key it sent did
        // not come back.
        if (function_exists('add_settings_error')) {
            add_settings_error(
                SILENTCHAT_OPTION_KEY,
                'silentchat_invalid_key',
                __('That does not look like a SilentChat widget key. It starts with "pk_" — copy it from your SilentChat dashboard under Your website → Chat window → your chat window → Install.', 'silentchat')
            );
        }

        return (string) get_option(SILENTCHAT_OPTION_KEY, '');
    }

    /**
     * Checkbox value.
     *
     * @param mixed $value Submitted value.
     * @return bool
     */
    public function sanitize_bool($value): bool
    {
        return !empty($value);
    }

    /**
     * Stores the exclusion list in its normalised form.
     *
     * @param mixed $value Submitted value.
     * @return string
     */
    public function sanitize_exclude($value): string
    {
        return implode("\n", Exclusions::parse(sanitize_textarea_field((string) $value)));
    }

    /**
     * Titles of the pages named in the rules, so the screen can show
     * "Contact" instead of "42".
     *
     * @return array<string,string>
     */
    private function rule_titles(): array
    {
        $titles = [];

        foreach (Exclusions::parse((string) get_option(SILENTCHAT_OPTION_EXCLUDE, '')) as $rule) {
            if (ctype_digit($rule)) {
                $title = Extension_Settings_Rest::plain_title((int) $rule);
                if ('' !== $title) {
                    $titles[$rule] = $title;
                }
            }
        }

        return $titles;
    }

    /**
     * What the privacy page adds from other parts of the plugin — the update
     * check of the copy from our own channel hooks in here.
     *
     * @return string Allowed HTML only.
     */
    private function privacy_extra(): string
    {
        ob_start();
        /**
         * Further paragraphs for the privacy section. Whatever talks to a
         * server from this plugin says so here — the update check of the
         * copy from our own channel does.
         */
        do_action('silentchat/settings/privacy');

        return wp_kses_post((string) ob_get_clean());
    }

    /**
     * The settings page: a mount point for the React screen. Everything on it
     * is rendered by ui/react-app; data comes from the routes in
     * Extension_Settings_Rest, which check the capability themselves.
     *
     * @return void
     */
    public function render(): void
    {
        if (!current_user_can('manage_options')) {
            return;
        }

        $built = file_exists(SILENTCHAT_DIR . self::DIST . self::HANDLE . '.js');
        ?>
        <div class="wrap silentchat-wrap">
            <h1 class="screen-reader-text"><?php esc_html_e('SilentChat', 'silentchat'); ?></h1>
            <?php if ($built) : ?>
                <div id="silentchat-root"></div>
                <noscript><p><?php esc_html_e('This screen needs JavaScript.', 'silentchat'); ?></p></noscript>
            <?php else : ?>
                <div class="notice notice-error"><p><?php esc_html_e('The settings screen is missing its files. Please reinstall the plugin.', 'silentchat'); ?></p></div>
            <?php endif; ?>
        </div>
        <?php
    }
}
