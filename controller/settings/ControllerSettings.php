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

require_once __DIR__ . '/Extension_Settings_Page.php';
require_once __DIR__ . '/Extension_Settings_Rest.php';

/**
 * Settings → SilentChat.
 *
 * @since 1.0.0
 */
class ControllerSettings extends BaseController
{
    /**
     * @return void
     */
    protected function on_init(): void
    {
        $this->add_extension('page', new Extension_Settings_Page($this));
        $this->add_extension('rest', new Extension_Settings_Rest($this));

        do_action('silentchat/settings/init', $this);
    }
}
