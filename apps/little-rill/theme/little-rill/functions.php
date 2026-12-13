<?php
defined('ABSPATH') || exit;

add_action('after_setup_theme', static function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('align-wide');
    add_theme_support('editor-styles');
    add_editor_style('assets/editor.css');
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

    // Hold native transition snapshots until the main markup has parsed.
    echo '<link rel="expect" href="#rill-end" blocking="render">';
    if (is_front_page()) {
        foreach (['garden-stage', 'garden-play-bank-dry', 'puppet-canopy', 'paper-bird', 'paper-sprig', 'puppet-poppies'] as $asset) {
            echo '<link rel="preload" as="image" fetchpriority="high" href="' . esc_url(get_template_directory_uri() . '/assets/images/' . $asset . '.webp') . '">';
        }
    }
    foreach (['stream.svg', 'paper-boat.webp'] as $art) {
        echo '<link rel="preload" as="image" href="' . esc_url(get_template_directory_uri() . '/assets/images/' . $art) . '">';
    }
    $description = is_singular() && has_excerpt() ? get_the_excerpt() : 'Step into Little Rill, an illustrated Ashwove Studio kindergarten concept for ages 3 to 5. Explore a school day and try planning a visit.';
    echo '<meta name="description" content="' . esc_attr(wp_strip_all_tags($description)) . '">';
    echo '<meta name="theme-color" content="#fffdf6">';
});

add_action('customize_register', static function ($customizer) {
    $customizer->add_section('little_rill_art', ['title' => 'Little Rill artwork']);
    $customizer->add_setting('little_rill_mobile_art', ['type' => 'option', 'sanitize_callback' => 'absint', 'capability' => 'edit_theme_options']);
    $customizer->add_control(new WP_Customize_Media_Control($customizer, 'little_rill_mobile_art', ['label' => 'Phone garden composition', 'section' => 'little_rill_art', 'mime_type' => 'image']));
});

// Discover the opening School Day picture from native content. Preload it in the
// head; JS warms/decodes the adjacent two without filling the early request queue.
add_action('wp_head', static function () {
    if (!is_front_page()) return;
    $seen = [];
    $walk = static function ($blocks) use (&$walk, &$seen) {
        foreach ($blocks as $block) {
            if (in_array('day-scene', explode(' ', $block['attrs']['className'] ?? ''), true)) {
                $tags = new WP_HTML_Tag_Processor(serialize_block($block));
                if ($tags->next_tag('img')) {
                    $source = $tags->get_attribute('src');
                    if ($source && !in_array($source, $seen, true) && count($seen) < 1) {
                        $priority = $seen ? 'low' : 'high';
                        $seen[] = $source;
                        echo '<link rel="preload" as="image" href="' . esc_url($source) . '" fetchpriority="' . $priority . '"';
                        foreach (['srcset' => 'imagesrcset', 'sizes' => 'imagesizes'] as $attribute => $preload) {
                            if ($tags->get_attribute($attribute)) echo ' ' . $preload . '="' . esc_attr($tags->get_attribute($attribute)) . '"';
                        }
                        echo '>';
                    }
                }
            } else {
                $walk($block['innerBlocks'] ?? []);
            }
        }
    };
    $walk(parse_blocks(get_post_field('post_content', get_queried_object_id())));
}, 2);

function little_rill_home_link($anchor) {
    return esc_url(home_url('/#' . $anchor));
}

add_filter('render_block_core/group', static function ($html, $block) {
    $classes = explode(' ', $block['attrs']['className'] ?? '');
    if (in_array('philosophy', $classes, true) || in_array('programme-heading', $classes, true)) {
        $school = in_array('philosophy', $classes, true);
        $link = sprintf('<a class="button button--paper" href="%s">%s</a>', esc_url(home_url($school ? '/about/' : '/programmes/')), $school ? 'Our school' : 'Compare programmes');
        $html = preg_replace('/(<\/(?:div|section)>\s*)$/', $link . '$1', $html);
    }
    if (in_array('school-day', explode(' ', $block['attrs']['className'] ?? ''), true)) {
        $html = str_replace('Choose a moment and have a look around.', 'We water seedlings in the garden, build together at the making table and settle in for a story. Choose a page to see how we play.', $html);
        // Before deferred JS runs, show readable opening copy rather than an
        // undecoded picture frame. Native content is retained for no-JS readers.
        $tags = new WP_HTML_Tag_Processor($html);
        if ($tags->next_tag('section')) $tags->add_class('day-awaiting-picture');
        $html = $tags->get_updated_html();
        $html = preg_replace('/(<div\b[^>]*class="[^"]*\bday-experience\b[^"]*"[^>]*>)/', '<p class="day-status" role="status" aria-live="polite">Opening our day…</p>$1', $html, 1);
        $html = str_replace('</section>', '<noscript><style>.school-day.day-awaiting-picture .day-experience{display:grid}.school-day .day-scene{grid-area:auto}.school-day .day-status{display:none}</style></noscript></section>', $html);
    }
    if (str_contains($block['attrs']['className'] ?? '', 'spaces-copy')) {
        $html = str_replace('href="#school-day">Explore the school day', 'class="button button--paper" href="' . esc_url(home_url('/learning-spaces/')) . '">Explore learning spaces', $html);
        $html = preg_replace('/(<div\b[^>]*>)/', '$1<span class="learning-letters" aria-hidden="true">Aa Bb Cc</span>', $html, 1);
    }
    return $html;
}, 10, 2);

function little_rill_garden_theatre() {
    $base = get_template_directory_uri() . '/assets/images/';
    $parts = ['canopy' => 'puppet-canopy', 'play-bank' => 'garden-play-bank-dry', 'boat' => 'paper-boat', 'poppies' => 'puppet-poppies', 'sprig' => 'paper-sprig', 'bird-one' => 'paper-bird'];
    $html = '<div class="paper-theatre" data-playing="false" role="img" aria-label="Children build a block house on a woven mat while a friend waters seedlings beside the stream."><img class="theatre-background" src="' . esc_url($base . 'garden-stage.webp') . '" alt="" width="1536" height="1024" decoding="sync" fetchpriority="high" loading="eager">';
    foreach ($parts as $part => $asset) {
        $html .= '<div class="theatre-actor actor-' . esc_attr($part) . '" data-puppet="' . esc_attr($part) . '"><img src="' . esc_url($base . $asset . '.webp') . '" alt="" loading="eager" fetchpriority="high" decoding="sync" draggable="false">';
        $html .= '</div>';
    }
    return $html . '</div>';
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
            // Do not send the old poster or duplicate props alongside the stage.
            $html = preg_replace('~(<figure\b[^>]*>).*?</figure>~s', '$1' . little_rill_garden_theatre() . '</figure>', $html, 1);
        }
    } else {
        // Prioritize the first story illustration; retain lazy loading for later spreads.
        // Set attributes once instead of injecting duplicate width/loading attributes.
        static $story_image = 0;
        $tags = new WP_HTML_Tag_Processor($html);
        while ($tags->next_tag('img')) {
            $story_image++;
            if (!$tags->get_attribute('width')) $tags->set_attribute('width', '1536');
            if (!$tags->get_attribute('height')) $tags->set_attribute('height', '1024');
            $tags->set_attribute('decoding', 'async');
            if (!is_front_page() && ($story_image === 1 || str_contains((string) $tags->get_attribute('src'), 'builders.webp'))) {
                $tags->set_attribute('loading', 'eager');
                $tags->set_attribute('fetchpriority', 'high');
            } elseif (!$tags->get_attribute('loading')) {
                $tags->set_attribute('loading', 'lazy');
            }
        }
        $html = $tags->get_updated_html();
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
    $programmes = little_rill_programme_choices();
    $preferences = ['A morning visit', 'An afternoon visit'];
    $fields = [];
    if (!in_array($programme, $programmes, true)) $fields['programme'] = 'Choose a programme, or select “Help me choose”.';
    if (!in_array($preference, $preferences, true)) $fields['visit_preference'] = 'Choose a morning or afternoon visit.';
    if ($fields) {
        return ['ok' => false, 'status' => 422, 'fields' => $fields, 'message' => 'Choose a programme and a time of day to try the visit request.'];
    }
    $guard = little_rill_request_guard();
    if (is_array($guard)) return $guard;
    $sent = false;
    if (defined('LITTLE_RILL_PRIVATE_DEMO') && LITTLE_RILL_PRIVATE_DEMO === true) {
        // Direct private receipt adapter: no mail provider or global mail filter required.
        $directory = defined('LITTLE_RILL_DEMO_RECEIPT_DIR') ? LITTLE_RILL_DEMO_RECEIPT_DIR : '/var/lib/little-rill-receipts';
        $resolved = realpath($directory);
        $webroot = realpath(ABSPATH);
        if ($resolved && $webroot && !str_starts_with($resolved . DIRECTORY_SEPARATOR, $webroot . DIRECTORY_SEPARATOR) && is_writable($resolved)) {
            $receipt = wp_json_encode(['synthetic' => true, 'programme' => $programme, 'preference' => $preference, 'booking' => false]);
            $sent = file_put_contents($resolved . '/demo-' . wp_generate_uuid4() . '.json', $receipt, LOCK_EX) !== false;
        }
    }
    $result = $sent
        ? ['ok' => true, 'message' => 'Your sample request is complete. No real visit is booked and no email has been sent.']
        : ['ok' => false, 'status' => 503, 'message' => 'The sample request could not be completed. Please try again.'];
    if ($sent) update_option($guard, ['expires' => time() + 600, 'signature' => hash('sha256', $programme . '|' . $preference), 'result' => $result], false);
    else delete_option($guard);
    return $result;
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
    $form_url = is_page('plan-a-visit') ? home_url('/plan-a-visit/#visit-form') : little_rill_home_link('visit-form');
    $chosen_programme = little_rill_post_value('programme');
    if (!$chosen_programme && isset($_GET['programme']) && is_string($_GET['programme'])) $chosen_programme = sanitize_text_field(wp_unslash($_GET['programme']));
    ob_start();
    ?>
    <form id="visit-form" class="visit-form" method="post" action="<?php echo esc_url($form_url); ?>" data-visit-endpoint="<?php echo esc_url(admin_url('admin-ajax.php')); ?>">
        <p class="form-note" id="demo-note">Try a sample visit request. This concept uses sample details and sends no email.</p>
        <?php if (!$result || !$result['ok']) : ?>
            <div class="form-fields">
                <label for="programme">I’m interested in</label>
                <select name="programme" id="programme" required aria-describedby="demo-note<?php echo isset($errors['programme']) ? ' programme-error' : ''; ?>"<?php echo isset($errors['programme']) ? ' aria-invalid="true"' : ''; ?>>
                    <option value="">Choose a programme</option>
                    <?php foreach (little_rill_programme_choices() as $option) : ?>
                        <option value="<?php echo esc_attr($option); ?>" <?php selected($chosen_programme, $option); ?>><?php echo esc_html($option); ?></option>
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
            <div class="visit-preview" aria-live="polite" hidden aria-label="Your sample visit">
                <p class="visit-preview-label">Your sample visit</p>
                <p class="visit-preview-programme">Choose a programme</p>
                <p class="visit-preview-time">Choose a time of day</p>
                <p class="visit-preview-note">Sample visit · no booking is made</p>
            </div>
            <?php wp_nonce_field('little_rill_visit'); ?>
            <input type="hidden" name="request_id" value="<?php echo esc_attr(wp_generate_uuid4()); ?>">
            <input type="text" name="website" value="" tabindex="-1" autocomplete="off" hidden aria-hidden="true">
            <button class="button" type="submit" name="little_rill_visit" value="1">Try a visit request</button>
        <?php else : ?>
            <a class="text-link" href="<?php echo esc_url($form_url); ?>">Try another sample request</a>
        <?php endif; ?>
        <div class="form-result <?php echo $result && $result['ok'] ? 'success' : 'error'; ?>" id="visit-result" role="status" tabindex="-1" <?php echo $result ? '' : 'hidden'; ?>><?php echo $result ? esc_html($result['message']) : ''; ?></div>
    </form>
    <?php
    return ob_get_clean();
});

require_once get_template_directory() . '/inc/programmes.php';
require_once get_template_directory() . '/inc/chapter-pages.php';
require_once get_template_directory() . '/inc/navigation.php';

// Portfolio-only restriction: authenticated block editing retains its REST access.
add_filter('rest_pre_dispatch', static function ($result, $server, $request) {
    if (defined('LITTLE_RILL_PRIVATE_DEMO') && LITTLE_RILL_PRIVATE_DEMO === true
        && !is_user_logged_in() && preg_match('#^/wp/v2/users(?:/|$)#', $request->get_route())) {
        return new WP_Error('demo_private_users', 'User information is not part of this demonstration.', ['status' => 403]);
    }
    return $result;
}, 10, 3);
