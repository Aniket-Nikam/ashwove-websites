<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>@view-transition{navigation:auto}</style>
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
    <a class="wordmark" href="<?php echo esc_url(home_url('/')); ?>" aria-label="Little Rill Kindergarten home"<?php echo is_front_page() ? ' aria-current="page"' : ''; ?>><span class="wordmark-name">little rill<span class="wordmark-flower" aria-hidden="true">*</span></span><span class="wordmark-caption">Kindergarten</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" hidden>Menu <span aria-hidden="true">+</span></button>
    <nav id="primary-navigation" class="primary-navigation" aria-label="Main navigation">
        <div class="mobile-menu-intro"><p>Explore Little Rill</p><span>Where shall we wander?</span></div>
        <ul class="nav-links"><?php foreach (little_rill_routes() as $route => $label) : if (in_array($route, ['/plan-a-visit/', '/privacy/'], true)) continue; ?><li<?php echo $route === '/' ? ' class="mobile-home"' : ''; ?>><?php little_rill_route_link($route, $label); ?></li><?php endforeach; ?></ul>
        <?php little_rill_route_link('/plan-a-visit/', 'Plan a Visit', 'button mobile-visit'); ?>
    </nav>
    <?php little_rill_route_link('/plan-a-visit/', 'Plan a Visit', 'button header-visit'); ?>
</header>
