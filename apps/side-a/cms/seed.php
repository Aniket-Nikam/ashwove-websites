<?php
require '/var/www/html/wp-load.php';
if (DB_NAME !== 'side_a' || home_url() !== 'http://127.0.0.1:8106') throw new RuntimeException('Refusing to seed an unverified target');
$path = '/tmp/sa-records.json';
$records = json_decode(file_get_contents($path), true, 32, JSON_THROW_ON_ERROR);
foreach ($records as $record) {
    if (get_page_by_path($record['slug'], OBJECT, 'sa_record')) continue;
    $id = wp_insert_post(['post_type' => 'sa_record', 'post_status' => 'publish', 'post_title' => $record['title'], 'post_name' => $record['slug'], 'post_content' => $record['description']], true);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
    foreach (sa_record_fields() as $key => $label) update_post_meta($id, '_sa_' . $key, $record[$key] ?? '');
}
update_option('blogname', 'SIDE A editorial');
update_option('blog_public', '0');
echo wp_json_encode(['records' => count(get_posts(['post_type' => 'sa_record', 'numberposts' => -1])), 'users' => count_users()['total_users'], 'localOnly' => true]);
