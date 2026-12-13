<?php
defined('ABSPATH') || exit;

add_action('init', static function () {
    register_post_type('lr_programme', [
        'labels' => ['name' => 'Programmes', 'singular_name' => 'Programme', 'add_new_item' => 'Add programme'],
        'public' => false, 'show_ui' => true, 'show_in_rest' => true,
        'menu_icon' => 'dashicons-buddicons-learn-more', 'supports' => ['title', 'editor', 'revisions'],
    ]);
});
add_action('add_meta_boxes', static function () {
    add_meta_box('lr-programme-details', 'Programme details', static function ($post) {
        wp_nonce_field('lr_programme_details', 'lr_details_nonce');
        foreach (['age' => 'Age range', 'home_intro' => 'Homepage introduction', 'home_detail' => 'Homepage learning details', 'form_label' => 'Visit-form choice (keep unique)', 'image' => 'Illustration URL', 'focus' => 'Learning focus', 'moments' => 'Three everyday moments (one per line)'] as $key => $label) {
            echo '<p><label for="lr-' . esc_attr($key) . '"><strong>' . esc_html($label) . '</strong></label><br>';
            echo '<textarea style="width:100%" rows="' . ($key === 'moments' ? '3' : '1') . '" id="lr-' . esc_attr($key) . '" name="lr_' . esc_attr($key) . '">' . esc_textarea(get_post_meta($post->ID, '_lr_' . $key, true)) . '</textarea></p>';
        }
        echo '<p>Text and learning moments are editable here. Use an existing Media Library illustration URL. Changes also update the visit form choices.</p>';
    }, 'lr_programme', 'normal', 'high');
});
add_action('save_post_lr_programme', static function ($id) {
    if (!isset($_POST['lr_details_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['lr_details_nonce'])), 'lr_programme_details') || !current_user_can('edit_post', $id) || wp_is_post_revision($id)) return;
    foreach (['age', 'home_intro', 'home_detail', 'form_label', 'image', 'focus', 'moments'] as $key) {
        if (!isset($_POST['lr_' . $key]) || !is_string($_POST['lr_' . $key])) continue;
        $value = wp_unslash($_POST['lr_' . $key]);
        update_post_meta($id, '_lr_' . $key, $key === 'image' ? esc_url_raw($value) : sanitize_textarea_field($value));
    }
});

add_filter('render_block_core/group', static function ($html, $block) {
    if (!str_contains(' ' . ($block['attrs']['className'] ?? '') . ' ', ' programme-list ')) return $html;
    $programmes = little_rill_programmes();
    if (!$programmes) return '<div class="wp-block-group programme-list"><p>We’re updating our imagined programmes. Please explore the sample visit planner while we make room for what comes next.</p></div>';
    ob_start(); ?><div class="wp-block-group programme-list"><?php foreach ($programmes as $item) : ?>
    <article class="programme" data-programme-id="<?php echo (int) $item->ID; ?>"><p class="programme-age"><?php echo esc_html(get_post_meta($item->ID, '_lr_age', true)); ?></p><h3><?php echo esc_html($item->post_title); ?></h3><p><?php echo esc_html(get_post_meta($item->ID, '_lr_home_intro', true) ?: wp_trim_words(wp_strip_all_tags($item->post_content), 25)); ?></p><p class="programme-detail"><?php echo esc_html(get_post_meta($item->ID, '_lr_home_detail', true)); ?></p><p class="programme-choose"><a href="<?php echo esc_url(add_query_arg('programme', get_post_meta($item->ID, '_lr_form_label', true), home_url('/plan-a-visit/'))); ?>">Plan a visit for <?php echo esc_html(strtolower(get_post_meta($item->ID, '_lr_age', true))); ?></a></p></article>
    <?php endforeach; ?></div><?php return ob_get_clean();
}, 20, 2);

add_action('wp_enqueue_scripts', static function () {
    wp_enqueue_style('little-rill-readiness', get_template_directory_uri() . '/assets/readiness.css', ['little-rill-story', 'little-rill-scrollbar'], filemtime(get_template_directory() . '/assets/readiness.css'));
}, 30);
add_filter('get_site_icon_url', static fn($url) => get_template_directory_uri() . '/assets/site-icon.svg');
function little_rill_programmes() {
    return get_posts(['post_type' => 'lr_programme', 'post_status' => 'publish', 'numberposts' => 12, 'orderby' => 'menu_order ID', 'order' => 'ASC']);
}
function little_rill_programme_choices() {
    $choices = [];
    foreach (little_rill_programmes() as $programme) {
        $label = get_post_meta($programme->ID, '_lr_form_label', true);
        if ($label) $choices[] = $label;
    }
    return array_values(array_unique(array_merge($choices ?: ['Little explorers (ages 3–4)', 'Growing together (ages 4–5)'], ['Help me choose'])));
}

// Atomic option insertion supplies a request lock without an additional database service.
// Store hashed keys only. A bounded cleanup on real submissions replaces cron in this isolated lab.
function little_rill_request_guard() {
    global $wpdb;
    $token = little_rill_post_value('request_id');
    if (!preg_match('/^[a-f0-9-]{36}$/i', $token) || little_rill_post_value('website')) return ['ok' => false, 'status' => 422, 'message' => 'Please reload the sample form and try again.'];
    $key = '_lr_request_' . hash_hmac('sha256', $token, wp_salt('nonce'));
    $signature = hash('sha256', little_rill_post_value('programme') . '|' . little_rill_post_value('visit_preference'));
    $existing = get_option($key);
    if (is_array($existing) && ($existing['expires'] ?? 0) > time()) {
        if (($existing['signature'] ?? '') !== $signature) return ['ok' => false, 'status' => 409, 'message' => 'This sample has already been used. Choose “Try another sample request” to begin again.'];
        return $existing['result'] ?? ['ok' => false, 'status' => 409, 'message' => 'This sample request is still being processed. Please try again in a moment.'];
    }
    if ($existing) delete_option($key);
    $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name LIKE %s AND CAST(SUBSTRING_INDEX(option_value, ':', 1) AS UNSIGNED) < %d", $wpdb->esc_like('_lr_rate_') . '%', time() - 1200));
    // Purge expired request records in bounded batches; option values are internal serialized arrays.
    $old = $wpdb->get_results($wpdb->prepare("SELECT option_name, option_value FROM {$wpdb->options} WHERE option_name LIKE %s LIMIT 200", $wpdb->esc_like('_lr_request_') . '%'));
    foreach ($old as $row) { $record = maybe_unserialize($row->option_value); if (is_array($record) && ($record['expires'] ?? 0) < time()) delete_option($row->option_name); }
    if (!add_option($key, ['expires' => time() + 600, 'signature' => $signature], '', false)) return ['ok' => false, 'status' => 409, 'message' => 'This sample request is still being processed. Please try again in a moment.'];
    $bucket = '_lr_rate_' . hash_hmac('sha256', ($_SERVER['REMOTE_ADDR'] ?? 'local') . ':' . floor(time() / 600), wp_salt('nonce'));
    add_option($bucket, time() . ':0', '', false);
    $updated = $wpdb->query($wpdb->prepare("UPDATE {$wpdb->options} SET option_value = CONCAT(SUBSTRING_INDEX(option_value, ':', 1), ':', CAST(SUBSTRING_INDEX(option_value, ':', -1) AS UNSIGNED) + 1) WHERE option_name = %s AND CAST(SUBSTRING_INDEX(option_value, ':', -1) AS UNSIGNED) < 8", $bucket));
    if (!$updated) { delete_option($key); return ['ok' => false, 'status' => 429, 'message' => 'A few too many sample requests. Please wait ten minutes before trying again.']; }
    return $key;
}

add_action('wp_enqueue_scripts', static function () {
    if (!is_page(['programmes', 'plan-a-visit', 'about', 'learning-spaces', 'privacy'])) return;
    wp_enqueue_style('little-rill-inner', get_template_directory_uri() . '/assets/inner-pages.css', ['little-rill-story'], filemtime(get_template_directory() . '/assets/inner-pages.css'));
    wp_enqueue_script('little-rill-inner', get_template_directory_uri() . '/assets/inner-pages.js', ['little-rill'], filemtime(get_template_directory() . '/assets/inner-pages.js'), true);
});

add_action('wp_enqueue_scripts', static function () { wp_enqueue_style('little-rill-completion', get_template_directory_uri().'/assets/completion.css', ['little-rill-readiness'], filemtime(get_template_directory().'/assets/completion.css')); }, 40);
add_action('template_redirect', static function () { if (is_404() && trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/') === 'admissions') { wp_safe_redirect(home_url('/plan-a-visit/'), 301); exit; } });

add_action('wp_enqueue_scripts', static function () {
    wp_enqueue_style('little-rill-journey', get_template_directory_uri().'/assets/journey.css', ['little-rill-completion'], filemtime(get_template_directory().'/assets/journey.css'));
    wp_enqueue_script('little-rill-journey', get_template_directory_uri().'/assets/journey.js', [], filemtime(get_template_directory().'/assets/journey.js'), ['strategy'=>'defer','in_footer'=>true]);
}, 50);

function little_rill_chapter_trail() {
    $chapters = [
        ['about', 'Our approach', 'Begin with our approach'],
        ['learning-spaces', 'Learning spaces', 'Explore the learning spaces'],
        ['programmes', 'Programmes', 'Find a programme'],
        ['plan-a-visit', 'A sample visit', 'Plan a sample visit'],
    ];
    $index = -1;
    foreach ($chapters as $i=>$chapter) if (is_page($chapter[0])) $index=$i;
    if (!is_front_page() && $index<0) return;
    $next = $index<3 ? $chapters[$index+1] : $chapters[0];
    ?><nav class="chapter-trail" aria-label="Continue exploring Little Rill">
        <div class="trail-copy"><p class="trail-position"><?php echo $index<0 ? 'YOUR LITTLE LOOK AROUND' : esc_html('0'.($index+1).' / 04 · '.$chapters[$index][1]); ?></p><strong><?php echo $index===3 ? 'A little beginning, at your pace.' : 'One little step at a time.'; ?></strong></div>
        <?php if($index>0): ?><a class="trail-back" href="<?php echo esc_url(home_url('/'.$chapters[$index-1][0].'/')); ?>">← <?php echo esc_html($chapters[$index-1][1]); ?></a><?php endif; ?>
        <a class="button" href="<?php echo esc_url(home_url('/'.$next[0].'/')); ?>"><?php echo esc_html($index===3 ? 'Revisit our approach' : $next[2]); ?> <span aria-hidden="true">→</span></a>
    </nav><?php
}

// Retain CMS labels/IDs and other choices; put spaces before choosing a programme.
add_filter('wp_nav_menu_objects', static function ($items, $args) {
    if (($args->theme_location ?? '') !== 'primary') return $items;
    $space = null;
    foreach ($items as $key=>$item) if (str_contains($item->url, '/learning-spaces/')) { $space=$item; unset($items[$key]); break; }
    if (!$space) return $items;
    $items=array_values($items);
    foreach ($items as $key=>$item) if (str_contains($item->url, '/programmes/')) { array_splice($items,$key,0,[$space]); return $items; }
    $items[]=$space;
    return $items;
},10,2);
