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

/**
 * [silentchat_link text="Start chat"] — a link that opens the chat.
 *
 * Works in both modes. In click-to-open mode it is the way visitors reach the
 * chat at all.
 *
 * @since 1.0.0
 */
class Extension_Frontend_Shortcode extends BaseControllerComponent
{
    /**
     * Register hooks.
     *
     * @return void
     */
    public function on_init(): void
    {
        add_shortcode('silentchat_link', [$this, 'render']);
    }

    /**
     * @param array|string $atts Shortcode attributes.
     * @return string
     */
    public function render($atts): string
    {
        $atts = shortcode_atts(
            [
                'text'  => __('Start chat', 'silentchat'),
                'class' => '',
            ],
            $atts,
            'silentchat_link'
        );

        return sprintf(
            '<a href="#silentchat-open" data-silentchat-open class="%s">%s</a>',
            esc_attr(trim('silentchat-link ' . sanitize_html_class($atts['class']))),
            esc_html($atts['text'])
        );
    }
}
