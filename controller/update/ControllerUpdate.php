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

/**
 * Everything a copy from our own channel needs that wordpress.org would
 * otherwise provide: updates and translations.
 *
 * Both extensions are optional on purpose, the same way ControllerLicense
 * handles the updater in Forge12 Security. A plugin in the wordpress.org
 * directory is updated and translated by the directory (guideline 8), and
 * Plugin Check reads file contents rather than registrations — so
 * `build.sh --wporg` leaves both files out of the package and this controller
 * simply finds nothing to load.
 *
 * @since 1.0.0
 */
class ControllerUpdate extends BaseController
{
    /**
     * @return void
     */
    protected function on_init(): void
    {
        $translations = __DIR__ . '/Extension_Update_Translations.php';
        if (file_exists($translations)) {
            require_once $translations;
            $this->add_extension('translations', new Extension_Update_Translations($this));
        }

        $checker = __DIR__ . '/Extension_Update_Checker.php';
        if (file_exists($checker)) {
            require_once $checker;
            $this->add_extension('checker', new Extension_Update_Checker($this));
        }

        do_action('silentchat/update/init', $this);
    }
}
