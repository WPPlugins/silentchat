<?php

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat\Controller;

if (!defined('ABSPATH')) {
    exit;
}

use Forge12\SilentChat\Core\BaseController;

require_once __DIR__ . '/Extension_Frontend_Embed.php';
require_once __DIR__ . '/Extension_Frontend_Shortcode.php';

/**
 * What reaches the visitor: the widget script and the chat link shortcode.
 *
 * @since 1.0.0
 */
class ControllerFrontend extends BaseController
{
    /**
     * @return void
     */
    protected function on_init(): void
    {
        $this->add_extension('embed', new Extension_Frontend_Embed($this));
        $this->add_extension('shortcode', new Extension_Frontend_Shortcode($this));

        do_action('silentchat/frontend/init', $this);
    }
}
