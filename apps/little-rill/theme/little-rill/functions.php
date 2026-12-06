<?php
defined('ABSPATH') || exit;

add_action('after_setup_theme', static function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('align-wide');
    add_theme_support('editor-styles');
    add_editor_style(['assets/site.css', 'assets/taste-refinement.css', 'assets/interaction-fixes.css', 'assets/garden-theatre.css']);
    register_nav_menus(['primary' => 'Primary navigation']);
});

add_action('wp_enqueue_scripts', static function () {
    $directory = get_template_directory();
    wp_enqueue_style('little-rill', get_template_directory_uri() . '/assets/site.css', [], filemtime($directory . '/assets/site.css'));
    wp_enqueue_style('little-rill-refinement', get_template_directory_uri() . '/assets/taste-refinement.css', ['little-rill'], filemtime($directory . '/assets/taste-refinement.css'));
    wp_enqueue_style('little-rill-interactions', get_template_directory_uri() . '/assets/interaction-fixes.css', ['little-rill-refinement'], filemtime($directory . '/assets/interaction-fixes.css'));
    wp_enqueue_style('little-rill-garden', get_template_directory_uri() . '/assets/garden-theatre.css', ['little-rill-interactions'], filemtime($directory . '/assets/garden-theatre.css'));
    wp_enqueue_script('little-rill', get_template_directory_uri() . '/assets/site.js', [], filemtime($directory . '/assets/site.js'), ['strategy' => 'defer', 'in_footer' => true]);
    wp_enqueue_style('little-rill-story', get_template_directory_uri() . '/assets/garden-story.css', ['little-rill-garden'], filemtime($directory . '/assets/garden-story.css'));
    wp_enqueue_style('little-rill-scrollbar', get_template_directory_uri() . '/assets/giraffe-scrollbar.css', ['little-rill-garden'], filemtime($directory . '/assets/giraffe-scrollbar.css'));
    wp_enqueue_script('little-rill-scrollbar', get_template_directory_uri() . '/assets/giraffe-scrollbar.js', ['little-rill'], filemtime($directory . '/assets/giraffe-scrollbar.js'), ['strategy' => 'defer', 'in_footer' => true]);
    wp_enqueue_script('little-rill-garden', get_template_directory_uri() . '/assets/garden-scene.js', ['little-rill'], filemtime($directory . '/assets/garden-scene.js'), ['strategy' => 'defer', 'in_footer' => true]);
});

add_action('wp_head', static function () {
    echo '<meta name="description" content="Step into Little Rill, an illustrated Ashwove Studio kindergarten concept for ages 3 to 5. Explore a school day and try planning a visit.">';
    echo '<meta name="theme-color" content="#fffdf6">';
});

add_action('customize_register', static function ($customizer) {
    $customizer->add_section('little_rill_art', ['title' => 'Little Rill artwork']);
    $customizer->add_setting('little_rill_mobile_art', ['type' => 'option', 'sanitize_callback' => 'absint', 'capability' => 'edit_theme_options']);
    $customizer->add_control(new WP_Customize_Media_Control($customizer, 'little_rill_mobile_art', ['label' => 'Phone garden composition', 'section' => 'little_rill_art', 'mime_type' => 'image']));
});

function little_rill_home_link($anchor) {
    return esc_url(home_url('/#' . $anchor));
}

add_filter('render_block_core/group', static function ($html, $block) {
    if (str_contains($block['attrs']['className'] ?? '', 'spaces-copy')) {
        $html = preg_replace('/(<div\b[^>]*>)/', '$1<span class="learning-letters" aria-hidden="true">Aa Bb Cc</span>', $html, 1);
    }
    if (str_contains($block['attrs']['className'] ?? '', 'parent-heading')) {
        $sky = '<svg class="parent-skies" viewBox="0 0 300 105" aria-hidden="true" focusable="false"><g class="sky-moon"><path d="M90 12C62 13 47 37 54 60C61 86 90 96 112 81C87 82 69 66 70 46C70 32 78 20 90 12Z" fill="#f4d476" stroke="#bd8445" stroke-width="1.5"/><path d="M63 49q3 4 6 0m8 14q-7 6-12-1" fill="none" stroke="#173e32" stroke-width="2.5" stroke-linecap="round"/><circle cx="61" cy="61" r="3" fill="#e99078"/></g><g class="sky-star"><path d="m153 12 10 22 25 3-18 17 4 25-21-12-22 12 5-25-18-17 25-3Z" fill="#f5d887" stroke="#bd8445" stroke-width="1.5"/><path d="M144 45v3m17-3v3m-18 8q10 11 19 0" stroke="#173e32" stroke-width="2.5" stroke-linecap="round" fill="none"/><circle cx="139" cy="54" r="3" fill="#e99078"/><circle cx="166" cy="54" r="3" fill="#e99078"/></g><g class="sky-star sky-small"><path d="m233 39 7 14 16 2-12 11 3 16-14-8-15 8 3-16-12-11 17-2Z" fill="#e9a28b" stroke="#b16d4f" stroke-width="1.5"/><path d="M228 60v2m10-2v2m-10 6q6 6 11 0" stroke="#173e32" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>';
        $html = preg_replace('/(<p(?:\s[^>]*)?>[^<]*<\/p>)(\s*<\/div>)$/s', '<div class="parent-reassurance">' . $sky . '$1</div>$2', $html, 1);
    }
    return $html;
}, 10, 2);

function little_rill_garden_theatre() {
    $base = get_template_directory_uri() . '/assets/images/';
    $parts = ['canopy' => 'puppet-canopy', 'play-bank' => 'garden-play-bank', 'boat' => 'paper-boat', 'poppies' => 'puppet-poppies', 'sprig' => 'paper-sprig', 'bird-one' => 'paper-bird', 'bird-two' => 'paper-bird'];
    $html = '<div class="paper-theatre" aria-hidden="true"><img class="theatre-background" src="' . esc_url($base . 'garden-stage.webp') . '" alt="" width="1536" height="1024" decoding="async">';
    foreach ($parts as $part => $asset) {
        $html .= '<div class="theatre-actor actor-' . esc_attr($part) . '" data-puppet="' . esc_attr($part) . '"><img src="' . esc_url($base . $asset . '.webp') . '" alt="" decoding="async" draggable="false">';
        if ($part === 'play-bank') $html .= '<svg class="pouring-water" viewBox="0 0 1683 935" preserveAspectRatio="none"><path class="water-streams" d="M1178 534 Q1110 558 1098 647 M1181 544 Q1134 578 1139 670 M1186 553 Q1154 586 1160 639"/><path class="water-jets" d="M1178 534 l-17 9 M1181 544 l-15 11 M1186 553 l-12 12"/></svg>';
        $html .= '</div>';
    }
    return $html . '</div><noscript><style>.hero-art .paper-theatre{opacity:1}.hero-art>picture,.hero-art>.garden-life{opacity:0}</style></noscript>';
}

add_filter('render_block_core/image', static function ($html, $block) {
    if (str_contains($block['attrs']['className'] ?? '', 'hero-art')) {
        $html = preg_replace('/\balt="[^"]*"/', 'alt="An imagined paper-cut garden: children build a block house together on a woven mat, while a friend waters seedlings beside the stream."', $html, 1);
        $mobile = wp_get_attachment_url((int) get_option('little_rill_mobile_art'));
        if ($mobile) {
            $html = preg_replace('/(<img\b[^>]*>)/', '<picture><source media="(max-width: 650px)" srcset="' . esc_url($mobile) . '">$1</picture>', $html, 1);
        }
        $html = str_replace('<img ', '<img width="1536" height="1024" fetchpriority="high" loading="eager" ', $html);
        $layers = '';
        foreach (['paper-bird', 'paper-sprig', 'paper-boat'] as $asset) {
            if (is_file(get_template_directory() . '/assets/images/' . $asset . '.webp')) {
                $url = get_template_directory_uri() . '/assets/images/' . $asset . '.webp';
                $layers .= '<img class="' . esc_attr($asset) . '" src="' . esc_url($url) . '" alt="" width="512" height="512" decoding="async">';
            }
        }
        if ($layers) {
            $html = str_replace('</figure>', '<div class="garden-life" aria-hidden="true">' . $layers . '</div></figure>', $html);
        }
        if (str_contains($html, 'garden-spread') && (!$mobile || str_contains($mobile, 'garden-mobile'))) {
            $html = str_replace('</figure>', little_rill_garden_theatre() . '</figure>', $html);
        }
    } else {
        $html = str_replace('<img ', '<img width="1536" height="1024" loading="lazy" decoding="async" ', $html);
    }
    return $html;
}, 10, 2);

function little_rill_post_value($key) {
    return isset($_POST[$key]) && is_string($_POST[$key])
        ? sanitize_text_field(wp_unslash($_POST[$key]))
        : '';
}

function little_rill_visit_result() {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !isset($_POST['little_rill_visit'])) {
        return null;
    }
    if (!wp_verify_nonce(little_rill_post_value('_wpnonce'), 'little_rill_visit')) {
        return ['ok' => false, 'status' => 403, 'message' => 'This form has expired. Reload the page and try again.'];
    }
    $programme = little_rill_post_value('programme');
    $preference = little_rill_post_value('visit_preference');
    $programmes = ['Little explorers (ages 3–4)', 'Growing together (ages 4–5)', 'Help me choose'];
    $preferences = ['A morning visit', 'An afternoon visit'];
    $fields = [];
    if (!in_array($programme, $programmes, true)) $fields['programme'] = 'Choose a programme, or select “Help me choose”.';
    if (!in_array($preference, $preferences, true)) $fields['visit_preference'] = 'Choose a morning or afternoon visit.';
    if ($fields) {
        return ['ok' => false, 'status' => 422, 'fields' => $fields, 'message' => 'Choose a programme and a time of day to try the visit request.'];
    }
    $sent = true;
    if (defined('LITTLE_RILL_PRIVATE_DEMO')) {
        $sent = wp_mail('visits@example.invalid', 'Little Rill synthetic visit request', 'Sample parent. Programme: ' . $programme . '. Preference: ' . $preference . '. Synthetic concept demonstration.');
    }
    return $sent
        ? ['ok' => true, 'message' => 'Your sample visit is planned. In a real enquiry, the school would reply to arrange a date.']
        : ['ok' => false, 'status' => 503, 'message' => 'The sample request could not be completed. Please try again.'];
}

function little_rill_ajax_visit() {
    $result = little_rill_visit_result();
    if (!$result) $result = ['ok' => false, 'status' => 400, 'message' => 'Please use the visit form to make a sample request.'];
    wp_send_json($result, $result['ok'] ? 200 : ($result['status'] ?? 422));
}
add_action('wp_ajax_little_rill_visit', 'little_rill_ajax_visit');
add_action('wp_ajax_nopriv_little_rill_visit', 'little_rill_ajax_visit');

add_shortcode('little_rill_visit', static function () {
    $result = little_rill_visit_result();
    $errors = $result['fields'] ?? [];
    ob_start();
    ?>
    <form id="visit-form" class="visit-form" method="post" action="<?php echo little_rill_home_link('visit-form'); ?>" data-visit-endpoint="<?php echo esc_url(admin_url('admin-ajax.php')); ?>">
        <p class="form-note" id="demo-note">Try a sample visit request. This concept uses sample details and sends no email.</p>
        <?php if (!$result || !$result['ok']) : ?>
            <div class="form-fields">
                <label for="programme">I’m interested in</label>
                <select name="programme" id="programme" required aria-describedby="demo-note<?php echo isset($errors['programme']) ? ' programme-error' : ''; ?>"<?php echo isset($errors['programme']) ? ' aria-invalid="true"' : ''; ?>>
                    <option value="">Choose a programme</option>
                    <?php foreach (['Little explorers (ages 3–4)', 'Growing together (ages 4–5)', 'Help me choose'] as $option) : ?>
                        <option value="<?php echo esc_attr($option); ?>" <?php selected(little_rill_post_value('programme'), $option); ?>><?php echo esc_html($option); ?></option>
                    <?php endforeach; ?>
                </select>
                <p class="field-error" id="programme-error" <?php echo isset($errors['programme']) ? '' : 'hidden'; ?>>Choose a programme, or select “Help me choose”.</p>
                <fieldset>
                    <legend>A good time to look around</legend>
                    <?php foreach (['A morning visit', 'An afternoon visit'] as $index => $option) : ?>
                        <label class="radio-choice"><input type="radio" name="visit_preference" value="<?php echo esc_attr($option); ?>" required <?php checked(little_rill_post_value('visit_preference'), $option); ?>><span><?php echo esc_html($option); ?></span></label>
                    <?php endforeach; ?>
                </fieldset>
                <p class="field-error" id="visit-time-error" <?php echo isset($errors['visit_preference']) ? '' : 'hidden'; ?>>Choose a morning or afternoon visit.</p>
            </div>
            <div class="visit-preview" hidden aria-label="Your sample visit">
                <p class="visit-preview-label">A little look around</p>
                <p class="visit-preview-programme">Choose a programme</p>
                <p class="visit-preview-time">Choose a time of day</p>
                <p class="visit-preview-note">Sample visit · no booking is made</p>
            </div>
            <?php wp_nonce_field('little_rill_visit'); ?>
            <button class="button" type="submit" name="little_rill_visit" value="1">Try a visit request</button>
        <?php else : ?>
            <a class="text-link" href="<?php echo little_rill_home_link('visit-form'); ?>">Try another sample request</a>
        <?php endif; ?>
        <div class="form-result <?php echo $result && $result['ok'] ? 'success' : 'error'; ?>" id="visit-result" role="status" tabindex="-1" <?php echo $result ? '' : 'hidden'; ?>><?php echo $result ? esc_html($result['message']) : ''; ?></div>
    </form>
    <?php
    return ob_get_clean();
});
