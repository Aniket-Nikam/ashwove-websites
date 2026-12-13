<?php get_header(); ?>
<main id="main" class="rill-inner privacy-book">
<?php while (have_posts()) : the_post(); ?>
<header class="story-title"><h1><?php the_title(); ?></h1></header>
<div class="privacy-copy"><?php the_content(); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
