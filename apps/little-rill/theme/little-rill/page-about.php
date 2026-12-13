<?php get_header(); ?>
<main id="main" class="rill-inner story-book about-book">
<?php while (have_posts()) : the_post(); ?>
<header class="story-title illustrated-title"><div><h1><?php the_title(); ?></h1><p>A garden kindergarten for children aged 3 to 5.</p></div><div class="chapter-sprig" aria-hidden="true"><img src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/paper-sprig.webp'); ?>" alt="" width="512" height="512"><img class="chapter-bird" src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/paper-bird.webp'); ?>" alt="" width="512" height="512"></div></header>
<div class="editable-story"><?php the_content(); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
