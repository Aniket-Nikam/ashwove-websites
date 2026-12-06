<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
    <a class="wordmark" href="<?php echo esc_url(home_url('/')); ?>" aria-label="Little Rill Kindergarten home"><span class="wordmark-name">little rill<span class="wordmark-flower" aria-hidden="true">*</span></span><span class="wordmark-caption">Kindergarten</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" hidden>Menu <span aria-hidden="true">+</span></button>
    <nav id="primary-navigation" class="primary-navigation" aria-label="Main navigation">
        <div class="mobile-menu-intro"><p>Explore Little Rill</p><span>Where shall we wander?</span></div>
        <?php wp_nav_menu(['theme_location' => 'primary', 'container' => false, 'menu_class' => 'nav-links', 'fallback_cb' => false, 'depth' => 1]); ?>
        <a class="button mobile-visit" href="<?php echo little_rill_home_link('plan-a-visit'); ?>">Plan a visit</a>
    </nav>
    <a class="button header-visit" href="<?php echo little_rill_home_link('plan-a-visit'); ?>">Plan a visit</a>
</header>
