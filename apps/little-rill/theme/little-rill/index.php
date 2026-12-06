<?php get_header(); ?>
<main id="main">
    <?php while (have_posts()) : the_post(); ?>
        <?php if (!is_front_page()) : ?><h1 class="page-title"><?php the_title(); ?></h1><?php endif; ?>
        <?php the_content(); ?>
    <?php endwhile; ?>
</main>
<?php get_footer(); ?>
