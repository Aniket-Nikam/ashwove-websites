<?php
// Run explicitly once against the backed-up existing lab. Never reseed Home.
require '/var/www/html/wp-load.php';
if (!defined('LITTLE_RILL_PRIVATE_DEMO')) throw new RuntimeException('Private demo required');
function lr_add_owned($slug, $title, $content, $type = 'page', $meta = []) {
    $existing = get_page_by_path($slug, OBJECT, $type);
    if ($existing) return $existing->ID; // Never overwrite editor changes on rerun.
    $id = wp_insert_post(['post_type' => $type, 'post_status' => 'publish', 'post_name' => $slug, 'post_title' => $title, 'post_content' => $content, 'meta_input' => array_merge(['_lr_representative' => '2026-12-07'], $meta)], true);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
    return $id;
}
$paragraph = static fn($text) => '<!-- wp:paragraph --><p>' . $text . '</p><!-- /wp:paragraph -->';
$art = get_template_directory_uri() . '/assets/images/';
$programme = lr_add_owned('programmes', 'Little steps. Lovely possibilities.', $paragraph('Two imagined programmes. One shared belief: children grow through play, belonging and time to follow their curiosity.') . $paragraph('Ages are a starting point. Their interests, confidence and everyday rhythms matter too.'));
$visit = lr_add_owned('plan-a-visit', 'Come in. Find your feet.', $paragraph('A garden to wander. A making table to gather around. A little time to picture your child here.') . $paragraph('Explore the sample visit planner, see how a request works, and bring your questions along.'));
foreach ([$programme => 'Explore two play-based Little Rill programmes for ages 3–5, with garden discovery, making, stories and a gentle start.', $visit => 'Try Little Rill’s synthetic school-visit planner. Choose a programme and time of day without personal information or a real booking.'] as $id => $excerpt) { if (!get_post_field('post_excerpt', $id)) wp_update_post(['ID' => $id, 'post_excerpt' => $excerpt]); }
lr_add_owned('little-explorers', 'Little explorers', $paragraph('A gentle start, with familiar faces and room to find their feet. Children try materials, make friends and discover the comfort of doing little things for themselves.') . $paragraph('We imagine a small question becoming a whole morning: how much water does a seedling need? What might a leaf become?'), 'lr_programme', ['_lr_age' => 'Ages 3–4', '_lr_form_label' => 'Little explorers (ages 3–4)', '_lr_image' => $art . 'outdoor-discovery.webp', '_lr_focus' => 'Confidence in the everyday', '_lr_moments' => "Pouring, planting and noticing\nSharing a story with a familiar grown-up\nFinding words for little feelings"]);
lr_add_owned('growing-together', 'Growing together', $paragraph('More questions. Longer projects. A little more independence, with plenty of room to keep playing. Children share plans, change their minds and find out what they can make together.') . $paragraph('A block tower becomes a village. A story invites another ending. There is time to revisit an idea and feel proud of the trying.'), 'lr_programme', ['_lr_age' => 'Ages 4–5', '_lr_form_label' => 'Growing together (ages 4–5)', '_lr_image' => $art . 'making.webp', '_lr_focus' => 'Ideas that grow together', '_lr_moments' => "Planning and making with friends\nFollowing a question a little further\nTaking care of tools, spaces and each other"]);
$locations = get_nav_menu_locations();
if (!empty($locations['primary'])) foreach (wp_get_nav_menu_items($locations['primary']) ?: [] as $item) if ($item->title === 'Programmes' && str_contains($item->url, '#programmes')) wp_update_nav_menu_item($locations['primary'], $item->ID, ['menu-item-title' => $item->title, 'menu-item-url' => home_url('/programmes/'), 'menu-item-position' => $item->menu_order, 'menu-item-status' => 'publish', 'menu-item-type' => 'custom']);
echo wp_json_encode(['pages' => [$programme, $visit], 'programmes' => array_map(static fn($post) => $post->ID, little_rill_programmes()), 'homeUntouched' => true]);
