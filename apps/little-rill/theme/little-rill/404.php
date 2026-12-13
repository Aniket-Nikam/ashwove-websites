<?php get_header(); ?>
<main id="main" class="not-found">
<img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/paper-boat.webp'); ?>" alt="" width="512" height="512">
<h1>This path is still growing.</h1>
<p>We couldn’t find that page. Follow the stream back to the garden or explore a programme.</p>
<nav aria-label="Find another path"><a class="button" href="<?php echo esc_url(home_url('/')); ?>">Little Rill home</a><a href="<?php echo esc_url(home_url('/programmes/')); ?>">Explore programmes</a><a href="<?php echo esc_url(home_url('/plan-a-visit/')); ?>">Plan a sample visit</a></nav>
</main><?php get_footer(); ?>
