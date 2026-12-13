<?php
require '/var/www/html/wp-load.php';
if (!defined('LITTLE_RILL_PRIVATE_DEMO') || DB_NAME !== 'little_rill') throw new RuntimeException('Private Little Rill target required');
$originals = json_decode(file_get_contents('/tmp/lr-default-baseline.json'), true);
if (!is_array($originals) || !isset($originals['content'])) throw new RuntimeException('Verified default-content baseline required');
$changed = [];
foreach ($originals['content'] as $record) {
    if (!in_array($record['id'], [1,2], true)) continue;
    $post = get_post($record['id']);
    if (!$post) continue;
    $plain = wp_strip_all_tags($post->post_content);
    $is_default = ($post->post_title === 'Hello world!' && str_contains($plain, 'Welcome to WordPress')) || ($post->post_title === 'Sample Page' && str_contains($plain, 'This is an example page'));
    if ($is_default && hash('sha256', $post->post_content) === $record['content_sha256'] && $post->post_status === 'publish') { wp_trash_post($post->ID); $changed[] = $post->ID; }
}
$copy = [
 'little-explorers' => ['A gentle start. Familiar routines, hands-on play and time to find a place in the group.', 'Making friends · Trying materials · Finding words'],
 'growing-together' => ['More questions, longer projects and growing independence, with plenty of room to keep playing.', 'Sharing ideas · Making connections · Having a go']
];
foreach (little_rill_programmes() as $post) if (isset($copy[$post->post_name])) foreach (['home_intro','home_detail'] as $i=>$key) if (!get_post_meta($post->ID, '_lr_'.$key, true)) update_post_meta($post->ID, '_lr_'.$key, $copy[$post->post_name][$i]);
echo wp_json_encode(['confirmedDefaultsTrashedReversibly'=>$changed, 'homeBodyUntouched'=>true, 'programmeSource'=>'lr_programme']);
