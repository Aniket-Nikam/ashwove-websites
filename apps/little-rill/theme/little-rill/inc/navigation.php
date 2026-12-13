<?php
defined('ABSPATH') || exit;

/** One canonical order for shared chrome. Existing CMS menu records remain intact. */
function little_rill_routes() {
    return [
        '/' => 'Home',
        '/about/' => 'Our School',
        '/programmes/' => 'Programmes',
        '/learning-spaces/' => 'Learning Spaces',
        '/plan-a-visit/' => 'Plan a Visit',
        '/privacy/' => 'Privacy and Demo Disclosure',
    ];
}

function little_rill_current_route($route) {
    return $route === '/' ? is_front_page() : is_page(trim($route, '/'));
}

function little_rill_route_link($route, $label, $class = '') {
    printf('<a href="%s"%s%s>%s</a>', esc_url(home_url($route)), $class ? ' class="' . esc_attr($class) . '"' : '', little_rill_current_route($route) ? ' aria-current="page"' : '', esc_html($label));
}

// Shared prose link treatment removes decorative arrow soup, without changing stored blocks.
add_filter('the_content', static function ($html) {
    return preg_replace_callback('/(<a\b[^>]*>)(.*?)(<\/a>)/is', static function ($match) {
        return $match[1] . preg_replace('/[↗↘→↓↑←]/u', '', $match[2]) . $match[3];
    }, $html);
}, 30);
