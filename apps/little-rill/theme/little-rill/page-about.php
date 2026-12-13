<?php get_header(); ?>
<main id="main" class="rill-inner story-book about-book">
<?php while (have_posts()) : the_post(); ?>
<div class="inner-breadcrumb"><a href="<?php echo esc_url(home_url('/')); ?>">Little Rill</a> / About</div>
<header class="story-title"><p class="inner-kicker">A little about us</p><h1><?php the_title(); ?></h1><p>A fictional garden school, imagined with care.</p></header>
<div class="editable-story"><?php the_content(); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
