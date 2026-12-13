<?php
/** Plugin Name: SIDE A editorial content (local concept) */
defined('ABSPATH') || exit;
add_action('init', static function () {
    register_post_type('sa_record', ['labels' => ['name' => 'SIDE A records', 'singular_name' => 'Record'], 'public' => false, 'show_ui' => true, 'show_in_rest' => true, 'supports' => ['title', 'editor', 'revisions'], 'menu_icon' => 'dashicons-album']);
});
function sa_record_fields() { return ['artist' => 'Artist / performer', 'album' => 'Release / project', 'genre' => 'Genre (Piano, Rock, EDM, Pop)', 'year' => 'Release year', 'source' => 'Official HTTPS source URL', 'rights' => 'Playback and rights note', 'listening' => 'A listening suggestion']; }
add_action('add_meta_boxes', static function () {
    add_meta_box('sa-record-metadata', 'Liner notes', static function ($post) {
        wp_nonce_field('sa_record_save', 'sa_record_nonce');
        foreach (sa_record_fields() as $key => $label) echo '<p><label><strong>' . esc_html($label) . '</strong><br><input style="width:100%" type="text" name="sa_' . esc_attr($key) . '" value="' . esc_attr(get_post_meta($post->ID, '_sa_' . $key, true)) . '"></label></p>';
        echo '<p>The title, description and these fields feed the catalogue API. Administrative credentials are never sent to the frontend.</p>';
    }, 'sa_record', 'normal', 'high');
});
add_action('save_post_sa_record', static function ($id) {
    if (!isset($_POST['sa_record_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sa_record_nonce'])), 'sa_record_save') || !current_user_can('edit_post', $id) || wp_is_post_revision($id)) return;
    foreach (sa_record_fields() as $key => $label) if (isset($_POST['sa_' . $key]) && is_string($_POST['sa_' . $key])) update_post_meta($id, '_sa_' . $key, in_array($key, ['cover', 'source'], true) ? esc_url_raw(wp_unslash($_POST['sa_' . $key])) : sanitize_text_field(wp_unslash($_POST['sa_' . $key])));
});
add_action('rest_api_init', static function () {
    register_rest_route('ashwove/v1', '/records', ['methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => static function () {
        $records = [];
        foreach (get_posts(['post_type' => 'sa_record', 'post_status' => 'publish', 'numberposts' => 40, 'orderby' => 'menu_order ID', 'order' => 'ASC']) as $post) {
            $record = ['slug' => $post->post_name, 'title' => $post->post_title, 'description' => wp_strip_all_tags($post->post_content), 'modified' => $post->post_modified_gmt];
            foreach (sa_record_fields() as $key => $label) $record[$key] = get_post_meta($post->ID, '_sa_' . $key, true);
            $records[] = $record;
        }
        return rest_ensure_response(['records' => $records, 'schemaVersion' => 1, 'concept' => true]);
    }]);
});
add_filter('wp_robots', static fn($robots) => ['noindex' => true, 'nofollow' => true]);
add_action('template_redirect', static function () { wp_safe_redirect(admin_url('edit.php?post_type=sa_record')); exit; });
// Isolated editorial instance: no real outbound mail, cron or external API requests.
add_filter('pre_wp_mail', '__return_false', 100);
add_filter('pre_http_request', static fn() => new WP_Error('side_a_local_only', 'External HTTP is disabled in the local editorial demo.'), 100);
