<?php
/**
 * Title: Little Rill complete homepage
 * Slug: little-rill/home
 * Categories: featured
 * Inserter: true
 */
$assets = get_template_directory_uri() . '/assets/images/';
?>
<!-- wp:group {"tagName":"section","className":"hero","anchor":"welcome"} -->
<section class="wp-block-group hero" id="welcome">
    <!-- wp:group {"className":"hero-copy"} -->
    <div class="wp-block-group hero-copy">
        <!-- wp:paragraph {"className":"hero-intro"} --><p class="hero-intro">A happy place for ages 3–5</p><!-- /wp:paragraph -->
        <!-- wp:heading {"level":1} --><h1 class="wp-block-heading">A kindergarten<br>  for curious hands.</h1><!-- /wp:heading -->
        <!-- wp:paragraph {"className":"hero-description"} --><p class="hero-description">A play-based day of making, stories and outdoor discovery, with time to grow together.</p><!-- /wp:paragraph -->
        <!-- wp:buttons -->
        <div class="wp-block-buttons"><!-- wp:button --><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#plan-a-visit">Plan a visit</a></div><!-- /wp:button --></div>
        <!-- /wp:buttons -->
        <!-- wp:paragraph {"className":"hero-secondary"} --><p class="hero-secondary"><a href="#school-day">Step into our day</a></p><!-- /wp:paragraph -->
    </div>
    <!-- /wp:group -->
    <!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"hero-art"} -->
    <figure class="wp-block-image size-full hero-art"><img src="<?php echo esc_url($assets . 'garden-spread.webp'); ?>" alt="An imagined paper-cut garden where children float a handmade boat, tend flowers and discover a stream beside a coral learning pavilion."></figure>
    <!-- /wp:image -->
</section>
<!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"philosophy section-wrap","anchor":"our-approach"} -->
<section class="wp-block-group philosophy section-wrap" id="our-approach">
    <!-- wp:paragraph {"className":"section-kicker"} --><p class="section-kicker">A little about Little Rill</p><!-- /wp:paragraph -->
    <!-- wp:heading --><h2 class="wp-block-heading">Childhood is a time to <em>wonder.</em></h2><!-- /wp:heading -->
    <!-- wp:paragraph {"className":"philosophy-lead"} --><p class="philosophy-lead">To follow a beetle. To build something that falls over. To ask “why?” and then ask it again.</p><!-- /wp:paragraph -->
    <!-- wp:paragraph --><p>Our imagined days leave room for all of it. We bring making, movement, stories and time outdoors together, so children can explore in their own way and learn alongside one another.</p><!-- /wp:paragraph -->
</section>
<!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"school-day section-wrap","anchor":"school-day"} -->
<section class="wp-block-group school-day section-wrap" id="school-day">
    <!-- wp:group {"className":"day-heading"} -->
    <div class="wp-block-group day-heading">
        <!-- wp:paragraph {"className":"section-kicker"} --><p class="section-kicker">Follow your curiosity</p><!-- /wp:paragraph -->
        <!-- wp:heading --><h2 class="wp-block-heading">A day full of<br> little discoveries.</h2><!-- /wp:heading -->
        <!-- wp:paragraph --><p>Choose a moment and have a look around.</p><!-- /wp:paragraph -->
    </div><!-- /wp:group -->
    <!-- wp:group {"className":"day-experience"} -->
    <div class="wp-block-group day-experience">
        <!-- wp:group {"className":"day-scene","anchor":"outdoors"} -->
        <div class="wp-block-group day-scene" id="outdoors">
            <!-- wp:image {"sizeSlug":"full","linkDestination":"none"} --><figure class="wp-block-image size-full"><img src="<?php echo esc_url($assets . 'outdoor-discovery.webp'); ?>" alt="Children measure and pour water beside seedlings and look closely at a snail on a leaf."></figure><!-- /wp:image -->
            <!-- wp:group {"className":"scene-copy"} --><div class="wp-block-group scene-copy">
                <!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Out into the garden</h3><!-- /wp:heading -->
                <!-- wp:paragraph --><p>Water a seedling, watch a boat drift, or look closely at a leaf. Outdoors, a small question can become a whole morning of discovery.</p><!-- /wp:paragraph -->
                <!-- wp:group {"className":"scene-notes"} --><div class="wp-block-group scene-notes"><!-- wp:paragraph --><p>Pouring &amp; measuring</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Noticing small things</p><!-- /wp:paragraph --></div><!-- /wp:group -->
            </div><!-- /wp:group -->
        </div><!-- /wp:group -->
        <!-- wp:group {"className":"day-scene","anchor":"making"} -->
        <div class="wp-block-group day-scene" id="making">
            <!-- wp:image {"sizeSlug":"full","linkDestination":"none"} --><figure class="wp-block-image size-full"><img src="<?php echo esc_url($assets . 'making.webp'); ?>" alt="Children make cardboard constructions and paper creatures together around a low wooden table."></figure><!-- /wp:image -->
            <!-- wp:group {"className":"scene-copy"} --><div class="wp-block-group scene-copy">
                <!-- wp:heading {"level":3} --><h3 class="wp-block-heading">What could this become?</h3><!-- /wp:heading -->
                <!-- wp:paragraph --><p>A box becomes a house. A scrap becomes a wing. Children try materials, share ideas and discover that there is more than one way to make something.</p><!-- /wp:paragraph -->
                <!-- wp:group {"className":"scene-notes"} --><div class="wp-block-group scene-notes"><!-- wp:paragraph --><p>Sharing tools</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Trying an idea</p><!-- /wp:paragraph --></div><!-- /wp:group -->
            </div><!-- /wp:group -->
        </div><!-- /wp:group -->
        <!-- wp:group {"className":"day-scene","anchor":"stories"} -->
        <div class="wp-block-group day-scene" id="stories">
            <!-- wp:image {"sizeSlug":"full","linkDestination":"none"} --><figure class="wp-block-image size-full"><img src="<?php echo esc_url($assets . 'stories.webp'); ?>" alt="A small group gathers with an adult around a picture book under a leafy reading canopy."></figure><!-- /wp:image -->
            <!-- wp:group {"className":"scene-copy"} --><div class="wp-block-group scene-copy">
                <!-- wp:heading {"level":3} --><h3 class="wp-block-heading">One more story, please</h3><!-- /wp:heading -->
                <!-- wp:paragraph --><p>We find a cosy spot, open a book and travel somewhere new. Familiar stories give children space to listen, join in and tell a tale of their own.</p><!-- /wp:paragraph -->
                <!-- wp:group {"className":"scene-notes"} --><div class="wp-block-group scene-notes"><!-- wp:paragraph --><p>Listening together</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Telling a tale</p><!-- /wp:paragraph --></div><!-- /wp:group -->
            </div><!-- /wp:group -->
        </div><!-- /wp:group -->
    </div><!-- /wp:group -->
</section>
<!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"programmes section-wrap","anchor":"programmes"} -->
<section class="wp-block-group programmes section-wrap" id="programmes">
    <!-- wp:group {"className":"programme-heading"} --><div class="wp-block-group programme-heading">
        <!-- wp:paragraph {"className":"section-kicker"} --><p class="section-kicker">Growing at their own pace</p><!-- /wp:paragraph -->
        <!-- wp:heading --><h2 class="wp-block-heading">Little steps.<br> Lovely possibilities.</h2><!-- /wp:heading -->
        <!-- wp:paragraph --><p>Two imagined programmes, with play at the heart of both.</p><!-- /wp:paragraph -->
    </div><!-- /wp:group -->
    <!-- wp:group {"className":"programme-list"} --><div class="wp-block-group programme-list">
        <!-- wp:group {"className":"programme"} --><div class="wp-block-group programme">
            <!-- wp:paragraph {"className":"programme-age"} --><p class="programme-age">Ages 3–4</p><!-- /wp:paragraph -->
            <!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Little explorers</h3><!-- /wp:heading -->
            <!-- wp:paragraph --><p>A gentle start. Familiar routines, hands-on play and time to find a place in the group.</p><!-- /wp:paragraph -->
            <!-- wp:paragraph {"className":"programme-detail"} --><p class="programme-detail">Making friends · Trying materials · Finding words</p><!-- /wp:paragraph -->
            <!-- wp:paragraph {"className":"programme-choose choose-explorers"} --><p class="programme-choose choose-explorers"><a href="#plan-a-visit">Plan a visit for ages 3–4</a></p><!-- /wp:paragraph -->
        </div><!-- /wp:group -->
        <!-- wp:group {"className":"programme"} --><div class="wp-block-group programme">
            <!-- wp:paragraph {"className":"programme-age"} --><p class="programme-age">Ages 4–5</p><!-- /wp:paragraph -->
            <!-- wp:heading {"level":3} --><h3 class="wp-block-heading">Growing together</h3><!-- /wp:heading -->
            <!-- wp:paragraph --><p>More questions, longer projects and growing independence, with plenty of room to keep playing.</p><!-- /wp:paragraph -->
            <!-- wp:paragraph {"className":"programme-detail"} --><p class="programme-detail">Sharing ideas · Making connections · Having a go</p><!-- /wp:paragraph -->
            <!-- wp:paragraph {"className":"programme-choose choose-together"} --><p class="programme-choose choose-together"><a href="#plan-a-visit">Plan a visit for ages 4–5</a></p><!-- /wp:paragraph -->
        </div><!-- /wp:group -->
    </div><!-- /wp:group -->
</section><!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"learning-spaces","anchor":"learning-spaces"} -->
<section class="wp-block-group learning-spaces" id="learning-spaces">
    <!-- wp:group {"className":"spaces-copy section-wrap"} --><div class="wp-block-group spaces-copy section-wrap">
        <!-- wp:heading --><h2 class="wp-block-heading">A place for every<br> kind of curious.</h2><!-- /wp:heading -->
        <!-- wp:paragraph --><p>Busy tables for making. A garden for noticing. Quiet corners for slowing down. Our illustrated spaces invite children to choose how they play.</p><!-- /wp:paragraph -->
        <!-- wp:paragraph --><p><a href="#school-day">Explore the school day</a></p><!-- /wp:paragraph -->
    </div><!-- /wp:group -->
    <!-- wp:image {"sizeSlug":"full","linkDestination":"none","className":"spaces-art"} --><figure class="wp-block-image size-full spaces-art"><img src="<?php echo esc_url($assets . 'stories.webp'); ?>" alt="An imagined reading space with a woven mat, small book shelf, fabric canopy and leafy garden."></figure><!-- /wp:image -->
</section><!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"parent-info section-wrap","anchor":"for-parents"} -->
<section class="wp-block-group parent-info section-wrap" id="for-parents">
    <!-- wp:group {"className":"parent-heading"} --><div class="wp-block-group parent-heading">
        <!-- wp:paragraph {"className":"section-kicker"} --><p class="section-kicker">For the grown-ups</p><!-- /wp:paragraph -->
        <!-- wp:heading --><h2 class="wp-block-heading">A little reassurance<br> goes a long way.</h2><!-- /wp:heading -->
        <!-- wp:paragraph --><p>The small, practical things matter too. Here is how we imagine the first steps.</p><!-- /wp:paragraph -->
    </div><!-- /wp:group -->
    <!-- wp:group {"className":"questions"} --><div class="wp-block-group questions">
        <!-- wp:details --><details class="wp-block-details"><summary>How would settling in work?</summary><!-- wp:paragraph --><p>We would begin with a conversation about your child’s routines and interests, then plan short visits together before gradually extending their time.</p><!-- /wp:paragraph --></details><!-- /wp:details -->
        <!-- wp:details --><details class="wp-block-details"><summary>What would children need to bring?</summary><!-- wp:paragraph --><p>Comfortable clothes for messy play, spare clothes and a weather-appropriate outdoor layer. The school would share a full list before the first day.</p><!-- /wp:paragraph --></details><!-- /wp:details -->
        <!-- wp:details --><details class="wp-block-details"><summary>Can I visit before choosing a programme?</summary><!-- wp:paragraph --><p>That is the idea. A visit gives you time to see the spaces, talk through the day and ask what matters to your family. Try the sample visit planner below.</p><!-- /wp:paragraph --></details><!-- /wp:details -->
        <!-- wp:details --><details class="wp-block-details"><summary>Is Little Rill a real kindergarten?</summary><!-- wp:paragraph --><p>Little Rill is an Ashwove Studio portfolio concept. The programmes, school day and learning spaces are imagined. This website does not offer real enrolment or school visits.</p><!-- /wp:paragraph --></details><!-- /wp:details -->
    </div><!-- /wp:group -->
</section><!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"visit section-wrap","anchor":"plan-a-visit"} -->
<section class="wp-block-group visit section-wrap" id="plan-a-visit">
    <!-- wp:group {"className":"visit-copy"} --><div class="wp-block-group visit-copy">
        <!-- wp:paragraph {"className":"section-kicker"} --><p class="section-kicker">Come and say hello</p><!-- /wp:paragraph -->
        <!-- wp:heading --><h2 class="wp-block-heading">Every beginning<br> starts with a visit.</h2><!-- /wp:heading -->
        <!-- wp:paragraph --><p>Picture a walk around the garden, a look inside the learning spaces and time for your questions.</p><!-- /wp:paragraph -->
        <!-- wp:list {"className":"visit-steps","ordered":true} --><ol class="wp-block-list visit-steps"><!-- wp:list-item --><li>Choose the programme you would like to explore.</li><!-- /wp:list-item --><!-- wp:list-item --><li>Tell us which part of the day suits you.</li><!-- /wp:list-item --><!-- wp:list-item --><li>See how the sample request is confirmed.</li><!-- /wp:list-item --></ol><!-- /wp:list -->
    </div><!-- /wp:group -->
    <!-- wp:shortcode -->[little_rill_visit]<!-- /wp:shortcode -->
</section><!-- /wp:group -->
