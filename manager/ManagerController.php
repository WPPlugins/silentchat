<?php

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat\Manager;

if (!defined('ABSPATH')) {
    exit;
}

use Forge12\SilentChat\Core\BaseController;
use Forge12\SilentChat\Core\BaseManager;
use Forge12\SilentChat\Core\BaseObject;

/**
 * Finds controller/<domain>/Controller*.php and creates the controllers.
 *
 * @since 1.0.0
 */
class ManagerController extends BaseManager
{
    /**
     * @return string[] Directories to scan for controller files.
     */
    protected function get_directory(): array
    {
        return [dirname(__DIR__) . '/controller'];
    }

    /**
     * @return string Namespace prefix of the controller classes.
     */
    protected function get_namespace_prefix(): string
    {
        return 'Forge12\SilentChat\Controller\Controller';
    }

    /**
     * @return string[] File name patterns of controller files.
     */
    protected function get_file_regex(): array
    {
        return ['!^Controller([a-zA-Z_0-9]+)\.php$!'];
    }

    /**
     * Create a controller by class name.
     *
     * @param string $class The fully qualified class name.
     * @return BaseController|null The controller instance.
     * @throws \RuntimeException If the class does not exist.
     */
    public function factory(string $class): ?BaseObject
    {
        if (class_exists($class)) {
            return new $class($this->Controller);
        }

        throw new \RuntimeException(sprintf('Class %s does not exist.', esc_attr($class)));
    }
}
