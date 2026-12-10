<?php
// Explicit selective migration against the backed-up private lab. Never reseed Home.
require '/var/www/html/wp-load.php';
if (!defined('LITTLE_RILL_PRIVATE_DEMO') || DB_NAME !== 'little_rill') throw new RuntimeException('Private Little Rill lab required');
$p = static fn($text) => '<!-- wp:paragraph --><p>'.$text.'</p><!-- /wp:paragraph -->';
$h = static fn($text) => '<!-- wp:heading --><h2 class="wp-block-heading">'.$text.'</h2><!-- /wp:heading -->';
$art = get_template_directory_uri().'/assets/images/';
$fig = static fn($image,$alt,$caption) => '<!-- wp:image {"sizeSlug":"full"} --><figure class="wp-block-image size-full"><img src="'.esc_url($art.$image.'.webp').'" alt="'.esc_attr($alt).'"/><figcaption class="wp-element-caption">'.$caption.'</figcaption></figure><!-- /wp:image -->';
$group = static fn($class,$content) => '<!-- wp:group {"className":"'.$class.'","layout":{"type":"default"}} --><div class="wp-block-group '.$class.'">'.$content.'</div><!-- /wp:group -->';
$link = static fn($slug,$label) => '<!-- wp:paragraph --><p><a class="text-link" href="'.esc_url(home_url('/'.$slug.'/')).'">'.$label.' ↗</a></p><!-- /wp:paragraph -->';
$about = $group('story-spread', $fig('stories','An illustrated grown-up and children sharing a picture book beneath a garden canopy.','Belonging begins with a shared moment.').$group('story-copy',$h('Small hands. Big possibilities.').$p('Little Rill imagines a play-based day for ages 3–5. Time to build something, take it apart and try again. Time to listen, wonder and find a place in the group.').$p('The garden is our starting point: a leaf to notice, a seedling to care for and a story waiting to be told.')))
.$group('story-note',$h('A gentle rhythm, with room to follow a question.').$p('Familiar moments help children feel at home. Within that rhythm, we imagine choices: make with a friend, look closely outdoors or settle into a quieter corner.').$p('These are ideas for a fictional school, not claims about a real team, curriculum or accredited service.'))
.$group('story-spread',$fig('builders','Children building a small block house together on a woven garden mat.','Ideas grow when there is room to try.').$group('story-copy',$h('Together is a lovely way to learn.').$p('Sharing tools. Finding words for a feeling. Making space for someone else’s idea. We imagine adults listening closely and helping children take their next little step.').$p('Families would be part of that conversation, bringing the routines and interests that make their child themselves.').$link('learning-spaces','Wander through the spaces').$link('plan-a-visit','Explore a sample visit')));
$spaces='';
foreach ([['outdoor-discovery','01 · The garden','A little closer to nature.','Two children noticing seedlings and a snail in a lush garden.','Pour, plant and notice.','Seedlings, leaves and water invite patient looking and hands-on discovery. In this imagined outdoor space, children might compare a leaf, measure a little water or watch a snail find its way.','Outdoor materials would always need age-appropriate supervision. This illustration is a story, not a safety specification.'],['making','02 · The making studio','What could this become?','Children sharing tools and building colourful structures in a sunlit studio.','Try an idea. Change your mind.','Blocks, paper and familiar tools invite children to build together. There is room to return to an unfinished idea, ask for help and discover that there is more than one way to make something.','We imagine accessible materials and shared tables, with quieter choices alongside group projects.'],['discovery-corner','03 · The quiet corner','A place to pause and wonder.','An illustrated inviting garden learning nook with books and materials.','Listen, look, begin again.','A book, a familiar object and a comfortable place to pause can change the pace of a busy day. This imagined corner offers space for a story, a conversation or a little time alone nearby.','Spaces and programmes are fictional. No real facilities, staffing ratios or availability are represented.']] as $s) {
 $spaces.=$group('story-spread',$fig($s[0],$s[3],$s[4]).$group('story-copy',$p($s[1]).$h($s[2]).$p($s[5]).$p($s[6])));
}
$spaces.=$group('story-note',$h('Which little beginning feels right?').$p('Explore the two imagined programmes or try the visit planner. No personal information is needed.').$link('programmes','Meet the programmes').$link('plan-a-visit','Plan a sample visit'));
$privacy=$h('A fictional school, clearly labelled.').$p('Little Rill is a self-initiated Ashwove Studio portfolio demonstration. It is not a real kindergarten. All programmes, learning spaces and admissions information are imagined. No enrolments, school visits or payments are accepted. Illustrations are artwork, not photographs of real pupils or premises.')
.$h('What the visit form does.').$p('The form accepts only preset programme and time-of-day choices. Please do not enter information about a child or family. There are no name, email, telephone or free-text fields. A successful request creates a synthetic demonstration record; it does not book a visit or email a school.')
.$h('What is stored in this local demonstration.').$p('The private demo stores the preset choices in a synthetic receipt. Short-lived request identifiers prevent duplicates. Rate protection uses a keyed hash rather than storing a raw IP address in the form records. The server may maintain ordinary access logs. Existing local demonstration records are retained for testing; no public retention period is promised.')
.$h('Cookies and external services.').$p('WordPress administration uses its normal sign-in cookies for authorized editors. Fonts and illustrations are served locally. No advertising, analytics or third-party booking service is intentionally included in this demonstration. Browser or hosting behaviour outside the application is not covered by that statement.')
.$h('Before any public release.').$p('A public version needs an approved hosting-specific privacy notice, contact channel, log and receipt retention schedule, deletion procedure and security review. This local notice is not a claim of legal compliance for a real school. Real children’s records, enrolment systems and actual email processing are outside this project.')
.$link('plan-a-visit','Return to the sample planner');
$ids=[];
foreach (['about'=>['A childhood full of little wonders.',$about],'learning-spaces'=>['Places for every kind of curious.',$spaces],'privacy'=>['Privacy & demo disclosure',$privacy]] as $slug=>$data) {
 $existing=get_page_by_path($slug); if ($existing) { $ids[$slug]=$existing->ID; continue; }
 $ids[$slug]=wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_name'=>$slug,'post_title'=>$data[0],'post_content'=>$data[1],'post_excerpt'=>wp_trim_words(wp_strip_all_tags($data[1]),28),'meta_input'=>['_lr_completion'=>'2026-12-10']],true);
 if (is_wp_error($ids[$slug])) throw new RuntimeException($ids[$slug]->get_error_message());
}
$visit=get_page_by_path('plan-a-visit');
if ($visit && !get_post_meta($visit->ID,'_lr_admissions_added',true)) {
 $extra=$h('Imagining a gentle start.').$p('This is how an admissions conversation could work at Little Rill. There are no real places available and no application is being processed.')
 .'<!-- wp:list {"ordered":true} --><ol class="wp-block-list"><!-- wp:list-item --><li>Explore Little explorers (ages 3–4) and Growing together (ages 4–5). Ages guide the imagined programmes; they do not confirm eligibility.</li><!-- /wp:list-item --><!-- wp:list-item --><li>Picture a visit with your questions about routines, interests, access needs and settling in. The sample planner below uses preset choices only.</li><!-- /wp:list-item --><!-- wp:list-item --><li>In a real school, a team would discuss suitability, availability, fees and a gradual start directly with the family before any enrolment decision.</li><!-- /wp:list-item --></ol><!-- /wp:list -->'
 .$p('No fees, term dates, staffing or place availability are offered here. Please do not send children’s records.').$link('privacy','Read the demo disclosure');
 wp_update_post(['ID'=>$visit->ID,'post_content'=>$visit->post_content."\n<!--more-->\n".$extra]);update_post_meta($visit->ID,'_lr_admissions_added','2026-12-10');
}
// Keep the original menu and IDs; redirect only the existing approach entry, add one spaces entry.
$locations=get_nav_menu_locations();$menu=$locations['primary']??0;
if($menu) {
 $has_spaces=false;foreach(wp_get_nav_menu_items($menu)?:[] as $item){
  if(str_contains($item->url,'/learning-spaces/'))$has_spaces=true;
  if($item->title==='Our approach')wp_update_nav_menu_item($menu,$item->ID,['menu-item-title'=>'Our approach','menu-item-url'=>home_url('/about/'),'menu-item-position'=>$item->menu_order,'menu-item-type'=>'custom','menu-item-status'=>'publish']);
 }
 if(!$has_spaces)wp_update_nav_menu_item($menu,0,['menu-item-title'=>'Learning spaces','menu-item-url'=>home_url('/learning-spaces/'),'menu-item-position'=>5,'menu-item-type'=>'custom','menu-item-status'=>'publish']);
}
echo wp_json_encode(['addedOrExistingPages'=>$ids,'visit'=>$visit->ID,'noHomeReseed'=>true]);
