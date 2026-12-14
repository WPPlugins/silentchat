<?php

/**
 * @package SilentChat
 * @since   1.3.0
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
 * REST routes of the settings screen (namespace silentchat/v1).
 *
 * The logic and the rights stay in PHP: every route checks manage_options in
 * its permission_callback, and every value goes through the same sanitizers
 * that options.php uses (Extension_Settings_Page). The React screen only shows
 * what these routes return.
 *
 *   GET  /silentchat/v1/settings   current values
 *   POST /silentchat/v1/settings   save any subset of them
 *   GET  /silentchat/v1/status     summary for the overview page
 *   GET  /silentchat/v1/pages      published pages and posts by title
 *
 * @since 1.3.0
 */
class Extension_Settings_Rest extends BaseControllerComponent
{
    const NAMESPACE_V1 = 'silentchat/v1';

    // As many hits as the 1.2 screen showed from /wp/v2/search.
    const SEARCH_LIMIT = 8;

    /**
     * Field in the request/response => option it is stored in.
     *
     * The legacy option silentchat_click_to_open is not exposed: it is only
     * read as the fallback of `load` (Settings::load_mode()) and stays as it is.
     */
    const FIELDS = [
        'widget_key'   => SILENTCHAT_OPTION_KEY,
        'load'         => SILENTCHAT_OPTION_LOAD,
        'exclude'      => SILENTCHAT_OPTION_EXCLUDE, // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Feldname der Einstellung (Seiten-Ausschlussliste), kein get_posts()-Argument.
        'exclude_mode' => SILENTCHAT_OPTION_EXCLUDE_MODE,
        'hide_for'     => SILENTCHAT_OPTION_HIDE_FOR,
    ];

    /**
     * Register hooks.
     *
     * @return void
     */
    public function on_init(): void
    {
        add_action('rest_api_init', [$this, 'register_routes']);
    }

    /**
     * @return void
     */
    public function register_routes(): void
    {
        register_rest_route(self::NAMESPACE_V1, '/settings', [
            [
                'methods'             => \WP_REST_Server::READABLE,
                'callback'            => [$this, 'get_settings'],
                'permission_callback' => [$this, 'can_manage'],
            ],
            [
                'methods'             => \WP_REST_Server::CREATABLE,
                'callback'            => [$this, 'save_settings'],
                'permission_callback' => [$this, 'can_manage'],
                'args'                => [
                    'widget_key'   => ['type' => 'string'],
                    'load'         => ['type' => 'string', 'enum' => [Settings::LOAD_IMMEDIATE, Settings::LOAD_INTERACTION, Settings::LOAD_CLICK]],
                    'exclude'      => ['type' => 'string'], // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Feldname der Einstellung (Seiten-Ausschlussliste), kein get_posts()-Argument.
                    'exclude_mode' => ['type' => 'string', 'enum' => [Settings::MODE_HIDE, Settings::MODE_SHOW]],
                    'hide_for'     => ['type' => 'string', 'enum' => [Settings::HIDE_NONE, Settings::HIDE_EDITORS, Settings::HIDE_LOGGEDIN]],
                ],
            ],
        ]);

        register_rest_route(self::NAMESPACE_V1, '/status', [
            'methods'             => \WP_REST_Server::READABLE,
            'callback'            => [$this, 'get_status'],
            'permission_callback' => [$this, 'can_manage'],
        ]);

        register_rest_route(self::NAMESPACE_V1, '/pages', [
            'methods'             => \WP_REST_Server::READABLE,
            'callback'            => [$this, 'search_pages'],
            'permission_callback' => [$this, 'can_manage'],
            'args'                => [
                'search' => [
                    'type'              => 'string',
                    'required'          => true,
                    'sanitize_callback' => 'sanitize_text_field',
                ],
            ],
        ]);
    }

    /**
     * Published pages and posts by title, for the page list of the
     * visibility screen. Our own route instead of /wp/v2/search: the screen
     * talks to one namespace only, whose address comes from rest_url(), and
     * the capability check is the same as for the settings themselves.
     *
     * @param \WP_REST_Request $request Request.
     * @return \WP_REST_Response
     */
    public function search_pages($request): \WP_REST_Response
    {
        $term = trim((string) $request->get_param('search'));

        if (strlen($term) < 2) {
            return new \WP_REST_Response([], 200);
        }

        $types = array_values(array_diff(get_post_types(['public' => true]), ['attachment']));

        $query = new \WP_Query([
            's'                      => $term,
            'post_type'              => $types,
            'post_status'            => 'publish',
            'posts_per_page'         => self::SEARCH_LIMIT,
            'no_found_rows'          => true,
            'ignore_sticky_posts'    => true,
            'update_post_meta_cache' => false,
            'update_post_term_cache' => false,
        ]);

        $found = [];
        foreach ($query->posts as $post) {
            if (!$post instanceof \WP_Post) {
                continue;
            }
            $type = get_post_type_object($post->post_type);
            $found[] = [
                'id'         => (int) $post->ID,
                'title'      => self::plain_title($post->ID),
                'type_label' => $type ? (string) $type->labels->singular_name : $post->post_type,
            ];
        }

        return new \WP_REST_Response($found, 200);
    }

    /**
     * The title as plain text. get_the_title() returns HTML (entities such as
     * &#8211; from wptexturize); the screen shows text, never HTML.
     *
     * @param int $post_id Post ID.
     * @return string
     */
    public static function plain_title(int $post_id): string
    {
        return html_entity_decode(wp_strip_all_tags(get_the_title($post_id)), ENT_QUOTES, get_bloginfo('charset'));
    }

    /**
     * Only administrators who may change options. The REST API checks the
     * wp_rest nonce of the cookie session before this runs.
     *
     * @return bool
     */
    public function can_manage(): bool
    {
        return current_user_can('manage_options');
    }

    /**
     * @return \WP_REST_Response
     */
    public function get_settings(): \WP_REST_Response
    {
        return new \WP_REST_Response($this->current_settings(), 200);
    }

    /**
     * Saves the fields that were sent; fields that were not sent stay as
     * they are.
     *
     * A widget key that is not empty and not valid saves nothing at all and
     * answers 400 — the same rule as options.php, where a typo never replaces
     * a working key, but without the screen having to guess what happened.
     *
     * @param \WP_REST_Request $request Request.
     * @return \WP_REST_Response|\WP_Error
     */
    public function save_settings($request)
    {
        $page = $this->settings_page();
        if (null === $page) {
            return new \WP_Error('silentchat_unavailable', __('The settings could not be saved.', 'silentchat'), ['status' => 500]);
        }

        $params = (array) $request->get_json_params();
        if ([] === $params) {
            $params = (array) $request->get_body_params();
        }

        if (array_key_exists('widget_key', $params)) {
            $key = trim(sanitize_text_field((string) $params['widget_key']));
            if ('' !== $key && !WidgetKey::is_valid($key)) {
                return new \WP_Error(
                    'silentchat_invalid_key',
                    __('That does not look like a SilentChat widget key. It starts with "pk_" — copy it from your SilentChat dashboard under Your website → Chat window → your chat window → Install.', 'silentchat'),
                    ['status' => 400]
                );
            }
        }

        $sanitizers = [
            'widget_key'   => 'sanitize_key',
            'load'         => 'sanitize_load',
            'exclude'      => 'sanitize_exclude', // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Feldname der Einstellung (Seiten-Ausschlussliste), kein get_posts()-Argument.
            'exclude_mode' => 'sanitize_exclude_mode',
            'hide_for'     => 'sanitize_hide_for',
        ];

        foreach (self::FIELDS as $field => $option) {
            if (!array_key_exists($field, $params)) {
                continue;
            }
            // update_option() runs the registered sanitize callback once more;
            // all of them return their own output unchanged.
            update_option($option, $page->{$sanitizers[$field]}($params[$field]));
        }

        return new \WP_REST_Response($this->current_settings(), 200);
    }

    /**
     * What the overview shows: is the chat set up, how and where does it load.
     *
     * @return \WP_REST_Response
     */
    public function get_status(): \WP_REST_Response
    {
        global $wp_version;

        $rules = Exclusions::parse((string) get_option(SILENTCHAT_OPTION_EXCLUDE, ''));

        return new \WP_REST_Response([
            // Only "is there one", never the key itself: the overview needs no more.
            'has_widget_key' => '' !== WidgetKey::get(),
            'load'           => Settings::load_mode(),
            'exclude_mode'   => Settings::exclude_mode(),
            'hide_for'       => Settings::hide_for(),
            'rule_count'     => count($rules),
            'plugin_version' => SILENTCHAT_VERSION,
            'wp_version'     => (string) $wp_version,
        ], 200);
    }

    /**
     * The values as the frontend uses them (legacy checkbox included).
     *
     * @return array<string,string>
     */
    private function current_settings(): array
    {
        return [
            'widget_key'   => (string) get_option(SILENTCHAT_OPTION_KEY, ''),
            'load'         => Settings::load_mode(),
            'exclude'      => implode("\n", Exclusions::parse((string) get_option(SILENTCHAT_OPTION_EXCLUDE, ''))), // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Feldname der Einstellung (Seiten-Ausschlussliste), kein get_posts()-Argument.
            'exclude_mode' => Settings::exclude_mode(),
            'hide_for'     => Settings::hide_for(),
        ];
    }

    /**
     * The page extension holds the sanitizers, so both ways of saving share them.
     *
     * @return Extension_Settings_Page|null
     */
    private function settings_page(): ?Extension_Settings_Page
    {
        $page = $this->get_controller()->get_extension('page');

        return $page instanceof Extension_Settings_Page ? $page : null;
    }
}
