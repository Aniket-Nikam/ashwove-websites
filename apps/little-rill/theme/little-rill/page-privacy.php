<?php get_header(); ?>
<main id="main" class="rill-inner privacy-book">
<?php while (have_posts()) : the_post(); ?>
<div class="inner-breadcrumb"><a href="<?php echo esc_url(home_url('/')); ?>">Little Rill</a> / Privacy &amp; demo</div>
<header class="story-title"><p class="inner-kicker">Clear from the beginning</p><h1><?php the_title(); ?></h1></header>
<div class="privacy-copy"><?php the_content(); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
