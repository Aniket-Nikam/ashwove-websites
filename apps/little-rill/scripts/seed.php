<?php
// Creates only this Compose project's first homepage. Existing content is preserved.
$install = ($argv[1] ?? '') === 'install';
if ($install) {
    define('WP_INSTALLING', true);
}
$_SERVER['HTTP_HOST'] = '127.0.0.1:8097';
$_SERVER['REQUEST_URI'] = '/';
$_SERVER['REQUEST_METHOD'] = 'GET';
require '/var/www/html/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/upgrade.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
if (!is_blog_installed()) {
    wp_install('Little Rill Kindergarten', 'little_rill_admin', 'admin@example.invalid', false, '', trim(file_get_contents('/run/secrets/admin_password')));
}
wp_set_current_user(get_user_by('login', 'little_rill_admin')->ID);
switch_theme('little-rill');
update_option('blog_public', 0);
update_option('show_avatars', 0);
update_option('default_comment_status', 'closed');
update_option('default_ping_status', 'closed');
update_option('timezone_string', 'Asia/Kolkata');
update_option('blogdescription', 'An original Ashwove Studio kindergarten concept');
update_option('permalink_structure', '/%postname%/');

$media = [];
foreach (['garden-desktop', 'garden-mobile', 'making', 'stories', 'garden-spread', 'outdoor-discovery'] as $name) {
    $option = 'little_rill_media_' . $name;
    $id = (int) get_option($option);
    if (!$id) {
        $file = get_template_directory() . '/assets/images/' . $name . '.webp';
        if (!is_file($file)) {
            throw new Exception('Missing approved art asset: ' . $name);
        }
        $upload = wp_upload_bits($name . '.webp', null, file_get_contents($file));
        if ($upload['error']) {
            throw new Exception($upload['error']);
        }
        $id = wp_insert_attachment(['post_title' => ucwords(str_replace('-', ' ', $name)) . ' | Original Little Rill illustration', 'post_mime_type' => 'image/webp', 'post_status' => 'inherit'], $upload['file']);
        wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $upload['file']));
        update_post_meta($id, '_wp_attachment_image_alt', 'Original paper-cut illustration of the imagined Little Rill learning environment');
        update_option($option, $id);
    }
    $media[$name] = $id;
}
update_option('little_rill_mobile_art', $media['garden-mobile']);

$home = get_page_by_path('home');
if (!$home || ($argv[1] ?? '') === 'refresh-design') {
    ob_start();
    include get_template_directory() . '/patterns/home.php';
    $content = ob_get_clean();
    foreach ($media as $name => $id) {
        $content = str_replace(get_template_directory_uri() . '/assets/images/' . $name . '.webp', wp_get_attachment_url($id), $content);
    }
    $post = ['post_title' => 'Home', 'post_name' => 'home', 'post_type' => 'page', 'post_status' => 'publish', 'post_content' => wp_slash($content)];
    if ($home) {
        $post['ID'] = $home->ID;
    }
    $homeId = wp_insert_post($post, true);
    if (is_wp_error($homeId)) {
        throw new Exception($homeId->get_error_message());
    }
} else {
    $homeId = $home->ID;
}
update_option('show_on_front', 'page');
update_option('page_on_front', $homeId);

if (!get_option('little_rill_nav_seeded')) {
    $menuId = wp_create_nav_menu('Little Rill primary');
    foreach (['Our approach' => 'our-approach', 'A school day' => 'school-day', 'Programmes' => 'programmes', 'For parents' => 'for-parents'] as $title => $anchor) {
        wp_update_nav_menu_item($menuId, 0, ['menu-item-title' => $title, 'menu-item-url' => home_url('/#' . $anchor), 'menu-item-type' => 'custom', 'menu-item-status' => 'publish']);
    }
    set_theme_mod('nav_menu_locations', ['primary' => $menuId]);
    update_option('little_rill_nav_seeded', true);
}
flush_rewrite_rules();
echo wp_json_encode(['installed' => true, 'home_id' => $homeId, 'media_ids' => $media, 'theme' => get_stylesheet(), 'editable_core_blocks' => count(parse_blocks(get_post_field('post_content', $homeId)))], JSON_PRETTY_PRINT);
