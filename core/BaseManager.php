<?php

/**
 * @package SilentChat
 * @since   1.0.0
 */

namespace Forge12\SilentChat\Core;

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Abstract base manager: finds component files on disk and loads them.
 *
 * @package SilentChat
 * @since   1.0.0
 */
abstract class BaseManager extends BaseController
{
    /** @var array<string, Component> */
    private $components = [];

    /**
     * Return the directories to scan for component files.
     *
     * @return string[] List of directory paths.
     * @since 1.0.0
     */
    abstract protected function get_directory(): array;

    /**
     * Return the namespace prefix used to resolve component class names.
     *
     * @return string The namespace prefix.
     * @since 1.0.0
     */
    abstract protected function get_namespace_prefix(): string;

    /**
     * Return the regex patterns used to match component file names.
     *
     * @return string[] List of regex pattern strings.
     * @since 1.0.0
     */
    abstract protected function get_file_regex(): array;

    /**
     * Create a new instance of a component class.
     *
     * @param string $class The fully qualified class name.
     * @return BaseObject|null The new object.
     * @since 1.0.0
     */
    abstract public function factory(string $class): ?BaseObject;

    /**
     * Load all components from the configured directories.
     *
     * @return void
     * @since 1.0.0
     */
    protected function on_init(): void
    {
        foreach ($this->get_directory() as $directory) {
            $this->load_components_from_directory($directory);
        }
    }

    /**
     * Whether a component is registered and its class exists.
     *
     * @param string $name The fully qualified component class name.
     * @return bool
     * @since 1.0.0
     */
    public function has_component(string $name): bool
    {
        return isset($this->components[$name]) && class_exists($name);
    }

    /**
     * Retrieve all registered components.
     *
     * @return array<string, Component>
     * @since 1.0.0
     */
    public function get_components(): array
    {
        return $this->components;
    }

    /**
     * Register a component and load its file, once.
     *
     * @param Component $component The component to register.
     * @return void
     * @since 1.0.0
     */
    private function add_component(Component $component): void
    {
        if (!isset($this->components[$component->get_name()])) {
            require_once $component->get_path();
            $this->components[$component->get_name()] = $component;
        }
    }

    /**
     * Walk a directory tree and register every file matching the patterns.
     *
     * @param string $directory Directory to scan.
     * @return void
     * @since 1.0.0
     */
    private function load_components_from_directory(string $directory): void
    {
        if (!is_dir($directory)) {
            $this->Controller->error(sprintf('Directory not found %s', $directory));
            return;
        }

        $entries = scandir($directory);

        if (false === $entries) {
            $this->Controller->error(sprintf('Could not open directory %s', $directory));
            return;
        }

        foreach ($entries as $entry) {
            if ('.' === $entry || '..' === $entry) {
                continue;
            }

            $path = $directory . '/' . $entry;

            if (is_dir($path)) {
                $this->load_components_from_directory($path);
                continue;
            }

            foreach ($this->get_file_regex() as $regex) {
                if (preg_match($regex, $entry, $matches) && isset($matches[1])) {
                    $this->add_component(new Component($this->get_namespace_prefix() . $matches[1], $path));
                }
            }
        }
    }
}
