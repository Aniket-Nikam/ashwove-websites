<?php get_header(); ?>
<main id="main" class="rill-inner story-book spaces-book">
<?php while (have_posts()) : the_post(); ?>
<div class="inner-breadcrumb"><a href="<?php echo esc_url(home_url('/')); ?>">Little Rill</a> / Learning spaces</div>
<header class="story-title"><p class="inner-kicker">Room for a little wonder</p><h1><?php the_title(); ?></h1><p>Three imagined places. So many ways to play.</p></header>
<div class="editable-story"><?php the_content(); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
