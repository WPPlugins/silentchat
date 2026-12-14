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
 * Embeds the widget script with the data-* attributes it reads
 * (widget/src/embed.ts in the SilentChat repository).
 *
 * @since 1.0.0
 */
class Extension_Frontend_Embed extends BaseControllerComponent
{
    const HANDLE = 'silentchat';

    /**
     * Register hooks.
     *
     * @return void
     */
    public function on_init(): void
    {
        add_action('wp_enqueue_scripts', [$this, 'enqueue']);
        add_filter('script_loader_tag', [$this, 'add_attributes'], 10, 2);
    }

    /**
     * Does this request get the chat? A valid key, a visitor the chat is not
     * hidden for, and a page the rules allow.
     *
     * @return bool
     */
    private function should_load(): bool
    {
        if ('' === WidgetKey::get() || Settings::hidden_for_current_user()) {
            return false;
        }

        $rules = Exclusions::parse((string) get_option(SILENTCHAT_OPTION_EXCLUDE, ''));

        // An empty list restricts nothing in either mode: "only on these pages"
        // with no pages would otherwise switch the chat off everywhere.
        if (empty($rules)) {
            return true;
        }

        $matches = Exclusions::is_excluded($rules, (int) get_queried_object_id(), $this->request_path());

        return Settings::MODE_SHOW === Settings::exclude_mode() ? $matches : !$matches;
    }

    /**
     * The data-* attributes the widget reads.
     *
     * @return array<string,string>
     */
    private function attributes(): array
    {
        $attrs = [
            'data-widget-key' => WidgetKey::get(),
            'data-api-url'    => esc_url_raw(SILENTCHAT_API_URL),
            'data-ws-url'     => esc_url_raw(SILENTCHAT_WS_URL, ['wss']),
        ];

        if (Settings::LOAD_CLICK === Settings::load_mode()) {
            // Click-to-open: the widget contacts our server only when a
            // visitor clicks a [data-silentchat-open] element or a link to
            // #silentchat-open.
            $attrs['data-mode'] = 'trigger';
        }

        return $attrs;
    }

    /**
     * Adds the widget script — but only with a valid key and where the rules
     * allow it. Without a key nothing is loaded at all.
     *
     * "After the first interaction" does not enqueue the script: a tiny loader
     * in the footer adds it when the visitor scrolls, clicks, touches or types.
     * Until then the browser does not even fetch the file.
     *
     * @return void
     */
    public function enqueue(): void
    {
        if (!$this->should_load()) {
            return;
        }

        if (Settings::LOAD_INTERACTION === Settings::load_mode()) {
            add_action('wp_footer', [$this, 'print_loader'], 20);

            return;
        }

        wp_enqueue_script(
            self::HANDLE,
            SILENTCHAT_SCRIPT_URL,
            [],
            SILENTCHAT_VERSION, // Plugin version: the CDN serves the current widget regardless of the query string.
            [
                'strategy'  => 'async',
                'in_footer' => true,
            ]
        );
    }

    /**
     * Footer loader for "after the first interaction".
     *
     * @return void
     */
    public function print_loader(): void
    {
        $config = wp_json_encode([
            'src'   => SILENTCHAT_SCRIPT_URL,
            'attrs' => $this->attributes(),
        ]);

        $js = '(function(c){var d=document,done=0,ev=["scroll","pointerdown","keydown","touchstart"];'
            . 'function go(){if(done){return}done=1;ev.forEach(function(e){removeEventListener(e,go)});'
            . 'var s=d.createElement("script");s.src=c.src;s.async=true;'
            . 'Object.keys(c.attrs).forEach(function(k){s.setAttribute(k,c.attrs[k])});d.body.appendChild(s)}'
            . 'ev.forEach(function(e){addEventListener(e,go,{passive:true})})})(' . $config . ');';

        wp_print_inline_script_tag($js, ['id' => 'silentchat-loader']);
    }

    /**
     * Adds the data-* attributes the widget reads.
     *
     * @param string $tag    Script tag HTML.
     * @param string $handle Script handle.
     * @return string
     */
    public function add_attributes($tag, $handle): string
    {
        $tag = (string) $tag;

        if (self::HANDLE !== $handle || '' === WidgetKey::get()) {
            return $tag;
        }

        $attrs = '';
        foreach ($this->attributes() as $name => $value) {
            $attrs .= ' ' . $name . '="' . esc_attr($value) . '"';
        }

        return (string) preg_replace('/<script\b/', '<script' . $attrs, $tag, 1);
    }

    /**
     * Path of the current request, without query string.
     *
     * @return string
     */
    private function request_path(): string
    {
        $uri  = isset($_SERVER['REQUEST_URI']) ? sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'])) : '/';
        $path = wp_parse_url($uri, PHP_URL_PATH);

        return is_string($path) && '' !== $path ? $path : '/';
    }
}
