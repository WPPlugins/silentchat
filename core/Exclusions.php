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
 * Pages the widget stays off: post IDs and path patterns.
 *
 * Side-effect free, shared by the settings page (normalising the input) and
 * the embed (deciding per request).
 *
 * @package SilentChat
 * @since   1.0.0
 */
class Exclusions
{
    /**
     * Normalises the exclusion list: one rule per line, either a post ID or a
     * path pattern starting with "/" (a "*" matches any characters).
     *
     * @param string $raw Textarea input.
     * @return string[] Clean rules.
     * @since 1.0.0
     */
    public static function parse(string $raw): array
    {
        $rules = [];

        foreach (preg_split('/\r\n|\r|\n/', $raw) as $line) {
            $line = trim($line);

            if ('' === $line) {
                continue;
            }

            if (ctype_digit($line)) {
                $rules[] = (string) absint($line);
                continue;
            }

            if ('/' === $line[0]) {
                // Paths only: no scheme, host, query or whitespace.
                $line = preg_replace('/[?#].*$/', '', $line);
                $line = preg_replace('/[^A-Za-z0-9\/\-_.~*%]/', '', $line);

                if ('' !== $line) {
                    $rules[] = $line;
                }
            }
        }

        return array_values(array_unique($rules));
    }

    /**
     * Does a request path match a rule with "*" wildcards?
     *
     * @param string $path Request path, e.g. "/checkout/step-2".
     * @param string $rule Rule, e.g. "/checkout/*".
     * @return bool
     * @since 1.0.0
     */
    public static function path_matches(string $path, string $rule): bool
    {
        $regex = '#^' . str_replace('\*', '.*', preg_quote($rule, '#')) . '$#';

        // "/shop/" and "/shop" are the same page for a visitor.
        return 1 === preg_match($regex, $path)
            || 1 === preg_match($regex, untrailingslashit($path))
            || 1 === preg_match($regex, trailingslashit($path));
    }

    /**
     * Should the widget stay off the current request?
     *
     * @param string[] $rules     Parsed exclusion rules.
     * @param int      $object_id Queried post ID (0 if none).
     * @param string   $path      Request path.
     * @return bool
     * @since 1.0.0
     */
    public static function is_excluded(array $rules, int $object_id, string $path): bool
    {
        foreach ($rules as $rule) {
            $rule = (string) $rule;

            if (ctype_digit($rule)) {
                if ($object_id > 0 && (int) $rule === $object_id) {
                    return true;
                }
                continue;
            }

            if (self::path_matches($path, $rule)) {
                return true;
            }
        }

        return false;
    }
}
