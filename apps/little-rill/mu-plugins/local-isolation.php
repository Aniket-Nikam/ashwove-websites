<?php
/** Plugin Name: Little Rill Private Concept Environment */
defined('ABSPATH') || exit;
define('LITTLE_RILL_PRIVATE_DEMO', true);
add_filter('pre_http_request', static function () {
    return new WP_Error('local_only', 'External WordPress requests are disabled in this local concept.');
});
add_filter('pre_wp_mail', static function ($result, $message) {
    if ($message['to'] !== 'visits@example.invalid') {
        return false;
    }
    $directory = '/var/lib/little-rill-receipts';
    if (!is_dir($directory)) {
        wp_mkdir_p($directory);
    }
    $receipt = ['synthetic' => true, 'subject' => $message['subject'], 'message' => $message['message']];
    return false !== file_put_contents($directory . '/visit-' . bin2hex(random_bytes(8)) . '.json', wp_json_encode($receipt));
}, 10, 2);
add_filter('wp_robots', static function ($robots) {
    $robots['noindex'] = true;
    $robots['nofollow'] = true;
    return $robots;
});
add_filter('should_load_remote_block_patterns', '__return_false');
