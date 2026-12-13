<?php get_header(); ?>
<main id="main" class="rill-inner story-book spaces-book">
<?php while (have_posts()) : the_post(); ?>
<header class="story-title"><h1><?php the_title(); ?></h1></header>
<?php $chapter = little_rill_page_chapters(['A little closer to nature.' => 'The garden', 'What could this become?' => 'The making studio', 'A place to pause and wonder.' => 'The quiet corner']); ?>
<nav class="room-tabs" aria-label="Explore the spaces">
<?php foreach (array_slice($chapter['links'], 0, -1) as $room) : ?>
<a href="#<?php echo esc_attr($room['id']); ?>"><?php echo esc_html($room['label']); ?></a>
<?php endforeach; ?>
</nav>
<div class="editable-story"><?php echo preg_replace('/(<p\b[^>]*>)0[1-3]\s*·\s*/u', '$1', $chapter['html']); ?></div>
<?php endwhile; ?></main><?php get_footer(); ?>
