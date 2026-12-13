<?php get_header(); $art = get_template_directory_uri() . '/assets/images/'; ?>
<main id="main" class="rill-inner programme-book">
<?php while (have_posts()) : the_post(); ?>
    <div class="inner-breadcrumb"><a href="<?php echo esc_url(home_url('/')); ?>">Little Rill</a><span aria-hidden="true"> / </span> Programmes</div>
    <section class="programme-opening">
        <div><p class="inner-kicker">Growing at their own pace</p><h1><?php the_title(); ?></h1><div class="inner-intro"><?php the_content(); ?></div><a class="button" href="#choose-programme">Find their little beginning <span aria-hidden="true">↓</span></a></div>
        <div class="botanical-page" aria-hidden="true"><span class="garden-letter">Room to grow</span><img src="<?php echo esc_url($art . 'paper-sprig.webp'); ?>" alt="" width="512" height="512"><img class="inner-bird" src="<?php echo esc_url($art . 'paper-bird.webp'); ?>" alt="" width="512" height="512"></div>
    </section>
    <div class="programme-chapters" id="choose-programme">
    <?php foreach (little_rill_programmes() as $i => $programme) : $meta = static fn($key) => get_post_meta($programme->ID, '_lr_' . $key, true); ?>
        <article class="programme-chapter <?php echo $i % 2 ? 'chapter-blue' : 'chapter-green'; ?>" id="<?php echo esc_attr($programme->post_name); ?>">
            <figure class="chapter-illustration"><img src="<?php echo esc_url($meta('image')); ?>" alt="<?php echo $i % 2 ? 'Children sharing ideas and building a colourful block tower in the garden studio.' : 'Two children water a seedling and notice a small snail together in the garden.'; ?>" width="1536" height="1024" loading="lazy"><figcaption>An imagined day at Little Rill</figcaption></figure>
            <div class="chapter-copy"><span class="chapter-age"><?php echo esc_html($meta('age')); ?></span><h2><?php echo esc_html($programme->post_title); ?></h2><div class="chapter-description"><?php echo apply_filters('the_content', $programme->post_content); ?></div><h3><?php echo esc_html($meta('focus')); ?></h3><ul class="learning-moments"><?php foreach (explode("\n", $meta('moments')) as $moment) : if (!trim($moment)) continue; ?><li><span aria-hidden="true">✳</span><?php echo esc_html($moment); ?></li><?php endforeach; ?></ul><a class="button" href="<?php echo esc_url(add_query_arg('programme', $meta('form_label'), home_url('/plan-a-visit/'))); ?>">Picture a visit <span aria-hidden="true">↗</span></a></div>
        </article>
    <?php endforeach; ?>
    </div>
    <section class="programme-closing"><img src="<?php echo esc_url($art . 'paper-boat.webp'); ?>" alt="" width="512" height="512" loading="lazy"><div><h2>No need to have it all figured out.</h2><p>Every child arrives with their own rhythm. A look around is a lovely place to start.</p><a class="text-link" href="<?php echo esc_url(home_url('/plan-a-visit/?programme=Help%20me%20choose')); ?>">Help me choose a programme <span aria-hidden="true">↗</span></a></div></section>
<?php endwhile; ?>
</main>
<?php get_footer(); ?>
