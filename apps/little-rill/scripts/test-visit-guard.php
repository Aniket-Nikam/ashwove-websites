<?php
// Isolated synthetic guard fixtures: no mail or real HTTP, real local WordPress option locks.
require '/var/www/html/wp-load.php';
if (!defined('LITTLE_RILL_PRIVATE_DEMO')) throw new RuntimeException('Private fixture environment required');
$keys = [];
$rates = [];
function lr_guard_assert($condition, $message) { if (!$condition) throw new RuntimeException($message); }
try {
    $_POST = ['programme' => 'Help me choose', 'visit_preference' => 'A morning visit'];
    $_SERVER['REMOTE_ADDR'] = '192.0.2.27:' . wp_generate_uuid4(); // Reserved documentation address plus fixture namespace.
    $rates[] = '_lr_rate_' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] . ':' . floor(time() / 600), wp_salt('nonce'));
    for ($i = 0; $i < 8; $i++) {
        $_POST['request_id'] = wp_generate_uuid4();
        $key = little_rill_request_guard();
        lr_guard_assert(is_string($key), 'Expected eight accepted unique guard fixtures');
        $keys[] = $key;
    }
    $_POST['request_id'] = wp_generate_uuid4();
    $limited = little_rill_request_guard();
    lr_guard_assert(is_array($limited) && $limited['status'] === 429, 'Ninth unique fixture should be rate limited');
    $_SERVER['REMOTE_ADDR'] = '192.0.2.28:' . wp_generate_uuid4();
    $rates[] = '_lr_rate_' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] . ':' . floor(time() / 600), wp_salt('nonce'));
    $_POST['request_id'] = wp_generate_uuid4();
    $expired = '_lr_request_' . hash_hmac('sha256', $_POST['request_id'], wp_salt('nonce'));
    add_option($expired, ['expires' => time() - 2], '', false);
    $keys[] = $expired;
    lr_guard_assert(little_rill_request_guard() === $expired, 'Expired lock must permit a new attempt');
    echo "PASS: eight bounded requests, ninth 429, expired lock reacquired. Synthetic guard fixtures only; no receipt/delivery claim.\n";
} finally {
    foreach (array_merge($keys, $rates) as $key) delete_option($key);
}
