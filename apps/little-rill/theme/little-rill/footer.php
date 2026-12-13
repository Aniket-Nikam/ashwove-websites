<footer id="rill-end" class="site-footer">
    <div class="footer-stream" aria-hidden="true">
        <?php $bank = get_template_directory_uri() . '/assets/images/'; ?>
        <img class="bank-blooms" src="<?php echo esc_url($bank . 'puppet-poppies.webp'); ?>" alt="" width="512" height="360">
        <img class="bank-sprig" src="<?php echo esc_url($bank . 'paper-sprig.webp'); ?>" alt="" width="512" height="512">
        <img class="closing-boat" src="<?php echo esc_url(get_template_directory_uri() . '/assets/images/paper-boat.webp'); ?>" width="512" height="512" alt=""></div>
    <div class="footer-top">
        <a class="wordmark" href="<?php echo esc_url(home_url('/')); ?>"><span class="wordmark-name">little rill<span class="wordmark-flower" aria-hidden="true">*</span></span><span class="wordmark-caption">Kindergarten</span></a>
        <p>A little room for big discoveries.</p>
        <a class="footer-return" href="#main">Back to top</a>
    </div>
    <nav class="footer-navigation" aria-label="Explore Little Rill"><?php foreach (little_rill_routes() as $route => $label) little_rill_route_link($route, $label); ?></nav>
    <div class="footer-bottom"><p>An Ashwove Studio concept. Little Rill is a fictional kindergarten.</p></div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
