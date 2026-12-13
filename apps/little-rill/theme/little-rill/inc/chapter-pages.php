<?php
defined('ABSPATH') || exit;

add_action('wp_enqueue_scripts', static function () {
    if (!is_page(['about', 'learning-spaces', 'programmes', 'plan-a-visit', 'privacy'])) return;
    wp_enqueue_style('little-rill-chapters', get_template_directory_uri() . '/assets/chapter-pages.css', ['little-rill-journey', 'little-rill-inner'], filemtime(get_template_directory() . '/assets/chapter-pages.css'));
}, 60);

/** Add stable, local navigation to rendered core blocks without changing stored content. */
function little_rill_page_chapters($labels = []) {
    $html = apply_filters('the_content', get_the_content());
    preg_match_all('/<h2\b[^>]*>(.*?)<\/h2>/is', $html, $headings);
    $tags = new WP_HTML_Tag_Processor($html);
    $index = 0;
    $links = [];
    while ($tags->next_tag('h2')) {
        $title = html_entity_decode(wp_strip_all_tags($headings[1][$index] ?? ''), ENT_QUOTES, 'UTF-8');
        $index++;
        $id = $tags->get_attribute('id') ?: 'chapter-' . $index;
        $tags->set_attribute('id', $id);
        // Native fragment navigation can also place keyboard focus at the destination.
        $tags->set_attribute('tabindex', '-1');
        $links[] = ['id' => $id, 'label' => $labels[$title] ?? $title];
    }
    return ['html' => $tags->get_updated_html(), 'links' => $links];
}

// Keep the editor's illustrated rooms intact. Add one optional family activity.
add_filter('render_block_core/group', static function ($html, $block) {
    if (!is_page('learning-spaces') || !in_array('story-copy', explode(' ', $block['attrs']['className'] ?? ''), true)) return $html;
    $prompts = [
        'The garden' => ['Can you spot the snail?', 'Trace its path with a finger. What might it find under a leaf after the garden has been watered?'],
        'The making studio' => ['How tall could you build?', 'Find the wide blocks and the narrow ones. Which would you put at the bottom of your tower?'],
        'The quiet corner' => ['Where would your story begin?', 'Choose one object from the shelf. Imagine who left it here and what they might come back for.'],
    ];
    foreach ($prompts as $room => [$question, $idea]) {
        if (!str_contains($html, $room)) continue;
        $note = '<details class="garden-prompt"><summary>' . esc_html($question) . '</summary><p>' . esc_html($idea) . '</p></details>';
        return preg_replace('/<\/div>\s*$/', $note . '</div>', $html);
    }
    return $html;
}, 20, 2);
