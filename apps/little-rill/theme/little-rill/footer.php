<?php little_rill_chapter_trail(); ?>
<footer class="site-footer">
    <div class="footer-top">
        <a class="wordmark" href="<?php echo esc_url(home_url('/')); ?>"><span class="wordmark-name">little rill<span class="wordmark-flower" aria-hidden="true">*</span></span><span class="wordmark-caption">Kindergarten</span></a>
        <p>A little room for big discoveries.</p>
        <a class="text-link" href="#main">Back to the beginning</a>
    </div>
    <nav class="footer-paths" aria-label="Explore Little Rill"><?php foreach (['about'=>'About', 'programmes'=>'Programmes', 'learning-spaces'=>'Learning spaces', 'plan-a-visit'=>'Plan a visit', 'privacy'=>'Privacy & demo'] as $slug=>$label) : ?><a href="<?php echo esc_url(home_url('/'.$slug.'/')); ?>"><?php echo esc_html($label); ?></a><?php endforeach; ?></nav>
    <div class="footer-bottom"><p>An Ashwove Studio concept. Little Rill is a fictional kindergarten.</p><p>Original illustrations. Imagined with care.</p></div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
