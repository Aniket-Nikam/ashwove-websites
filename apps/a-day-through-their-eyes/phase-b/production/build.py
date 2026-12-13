"""Original exterior/character production candidate. No purchased or stock meshes.
Run with Blender --background --python build.py. Canonical source, not a quality claim.
"""
import bpy, bmesh, math, random, json, time
import numpy as np
from pathlib import Path
from mathutils import Vector
R=Path(__file__).parent; OUT=R.parent/'public'/'assets'; OUT.mkdir(parents=True,exist_ok=True)
random.seed(19); C=json.loads((R/'canonical.json').read_text()); bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene; static=[]; parts=[]
def linear(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def colour(h):return tuple(linear(int(h[i:i+2],16)/255) for i in (1,3,5))
def texture(name,hexcode,kind):
 n=512; y,x=np.mgrid[0:n,0:n]/n; rng=np.random.default_rng(113)
 noise=rng.normal(0,1,(n,n)); shade=np.ones((n,n))
 if kind=='wood': shade+=.10*np.sin(y*120+np.sin(x*9)*2)+.045*np.sin(y*490+np.sin(x*30))+.025*noise
 elif kind=='cloth':shade+=.04*noise+.045*np.sin(x*420)*np.sin(y*420)+.025*np.sin(y*920+x*17)
 else:shade+=.055*noise+.04*np.sin(x*25+y*19)
 rgb=np.array(colour(hexcode)); pixels=np.ones((n,n,4),dtype=np.float32);pixels[:,:,:3]=np.clip(shade[:,:,None]*rgb,0,1)
 image=bpy.data.images.new(name,n,n);image.pixels.foreach_set(pixels.ravel());image.filepath_raw=str(OUT/(name+'.png'));image.file_format='PNG';image.save();image.pack();return image
def material(name,hexcode,kind='matte',rough=.85):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*colour(hexcode),1);p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*colour(hexcode),1);p.inputs['Roughness'].default_value=rough
 if kind!='plain':
  image=texture(name,hexcode,kind);node=m.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;m.node_tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
  bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.012 if kind=='wood' else .004;m.node_tree.links.new(node.outputs['Color'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],p.inputs['Normal'])
 return m
wood=material('Birch-grain','#C9A77B','wood');edge=material('Fresh-endgrain','#E0C39B','wood');darkwood=material('Weathered-wood','#92734F','wood');roof=material('Terracotta-paint','#A35E42');roof2=material('Worn-roof-tile','#B97650');moss=material('Felt-olive','#6D754A','cloth');mossdark=material('Felt-shadow','#49553A','cloth');grass=material('Moss-base','#85805B');soil=material('Clay-earth','#8E795E');stone=material('Path-stone','#B4A18A');ochre=material('Ochre-wool','#B7832E','cloth');capmat=material('Olive-cap','#626C4A','cloth');scarf=material('Oatmeal-knit','#C7B394','cloth');packmat=material('Terracotta-cloth','#965E43','cloth');boots=material('Brown-boots','#49382A','cloth');skin=material('Warm-clay-skin','#9F6B41');hair=material('Dark-felt-hair','#342B22','cloth');ink=material('Eyes-and-metal','#211E1A','plain',.5);petal=material('Dried-ochre-flowers','#C2974E');leafmat=material('Sage-leaves','#687554','cloth');glass=material('Quiet-window-glass','#84928B','plain',.28);glass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.16
def finish(obj,mat,name,bone=None):
 obj.name=name;obj.data.materials.append(mat)
 for poly in obj.data.polygons:poly.use_smooth=True
 if bone:parts.append((obj,bone))
 else:static.append(obj)
 return obj
def cube(name,loc,scale,mat,bevel=.025,bone=None):
 m=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
 for v in bm.verts:v.co.x*=scale[0];v.co.y*=scale[1];v.co.z*=scale[2]
 if bevel:
  bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(scale)*.45),segments=3,affect='EDGES')
 bm.to_mesh(m);bm.free();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.location=loc
 uv=m.uv_layers.new(name='Craft UV')
 for poly in m.polygons:
  axis=max(range(3),key=lambda a:abs(poly.normal[a]));axes=[a for a in range(3) if a!=axis]
  for li in poly.loop_indices:
   co=m.vertices[m.loops[li].vertex_index].co;uv.data[li].uv=(co[axes[0]]/max(scale[axes[0]],.001)+.5,co[axes[1]]/max(scale[axes[1]],.001)+.5)
 return finish(o,mat,name,bone)
def ellipsoid(name,loc,scale,mat,bone=None,detail=24):
 vs=[];fs=[];rings=12
 for k in range(rings+1):
  p=math.pi*k/rings
  for j in range(detail):a=j/detail*math.tau;vs.append((scale[0]*math.sin(p)*math.cos(a),scale[1]*math.sin(p)*math.sin(a),scale[2]*math.cos(p)))
 for k in range(rings):
  for j in range(detail):a=k*detail+j;b=k*detail+(j+1)%detail;fs.append((a,b,b+detail,a+detail))
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.location=loc;uv=m.uv_layers.new(name='Craft UV')
 for poly in m.polygons:
  for li in poly.loop_indices:
   vi=m.loops[li].vertex_index;uv.data[li].uv=(vi%detail/detail,vi//detail/rings)
 return finish(o,mat,name,bone)
def line(name,points,radius,mat,bone=None):
 curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.bevel_depth=radius;curve.bevel_resolution=2;curve.resolution_u=12;s=curve.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for p,co in zip(s.bezier_points,points):p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,curve);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);return finish(o,mat,name,bone)
def mesh(name,vs,faces,mat,bone=None):
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],faces);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);finish(o,mat,name,bone);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(island_margin=.03);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False);return o
def loft(name,rings,mat,bone=None,N=32):
 vs=[]
 for z,rx,ry,cy in rings:
  for j in range(N):
   a=j/N*math.tau;vs.append((rx*math.cos(a),cy+ry*math.sin(a),z))
 fs=[]
 for k in range(len(rings)-1):
  for j in range(N):a=k*N+j;b=k*N+(j+1)%N;fs.append((a,b,b+N,a+N))
 fs+=[tuple(reversed(range(N))),tuple(range((len(rings)-1)*N,len(rings)*N))];return mesh(name,vs,fs,mat,bone)

# One fixed architectural shell; actual interior remains outside Phase B.
cube('Layered birch maquette plinth',(0,-2.1,-.27),(19.5,24,.5),wood,.26)
cube('Soft soil surface',(0,-2.1,-.04),(19.2,23.7,.12),soil,.2)
cube('School shell',(0,3.2,1.6),(10.8,6.4,3.2),wood,.05)
for z in np.arange(.14,3.2,.22):
 for side in [-1,1]:cube('Individual facade board',(side*3.25,-.06,float(z)),(4.05,.13,.205),wood,.018)
# roof follows X ridge, Y slopes; retain plausible physical thickness and tiles.
for sign in [-1,1]:
 y0=3.2; y1=3.2+sign*3.68; z0=4.8; z1=3.08
 mesh('Roof substrate',[(-5.88,y0,z0),(5.88,y0,z0),(5.88,y1,z1),(-5.88,y1,z1)],[(0,1,2,3)],darkwood)
 for row in range(9):
  t=(row+.5)/9;y=3.2+sign*t*3.68;z=4.8-t*1.72+.04
  for col in range(27):
   x=-5.7+col*.435+(row%2)*.12
   tile=cube('Overlapping matte roof shingle',(x,y,z),(.448,.46,.065),roof if random.random()<.65 else roof2,.025);tile.rotation_euler[0]=sign*math.atan2(-1.72,3.68)
for x in [-5.6,5.6]:line('Bevelled roof fascia',[(x,-.47,3.06),(x,3.2,4.81),(x,6.87,3.06)],.095,edge)
line('Ridge cap',[(-5.85,3.2,4.85),(0,3.2,4.85),(5.85,3.2,4.85)],.11,roof2)
for x in [2.6,3.0]:cube('Clay chimney',(x,4.1,4.9),(.34,.4,1.0),roof2,.04)
# A layered plywood arch, assembled from offset strips, not a changing portal.
cube('Door backing',(0,-.15,1.10),(1.30,.18,2.2),darkwood,.06)
for i in range(7):cube('Door vertical plank',(-.54+i*.18,-.26,1.1),(.172,.10,2.14),wood,.022)
for side in [-1,1]:cube('Portal jamb',(side*1.28,-.19,1.25),(.23,.35,2.5),edge,.025)
for strip in range(5):
 r=1.28+strip*.025;pts=[(math.cos(a)*r,-.32+strip*.055,2.5+math.sin(a)*1.28) for a in np.linspace(0,math.pi,25)];line('Bent plywood arch',pts,.035,edge)
# Top facade hides shell behind circular glass while keeping one round window.
ellipsoid('Round upper glass',(0,-.27,2.95),(.47,.035,.47),glass)
line('Round window frame',[(math.cos(a)*.52,-.33,2.95+math.sin(a)*.52) for a in np.linspace(0,math.tau,40)],.055,wood)
line('Round window horizontal',[(-.48,-.35,2.95),(.48,-.35,2.95)],.023,edge);line('Round window vertical',[(0,-.35,2.47),(0,-.35,3.43)],.023,edge)
ellipsoid('Handworn door knob',(.45,-.38,1.0),(.07,.05,.07),ink)
for x,w,h,sill in [(3.25,2.8,1.8,.75),(-3.6,1.15,1.5,1.0)]:
 cube('Recessed window glass',(x,-.145,sill+h/2),(w,.04,h),glass,.005)
 for dx in [-w/2,w/2]:cube('Painted window stile',(x+dx,-.2,sill+h/2),(.085,.16,h+.1),leafmat,.018)
 for z in [sill,sill+h/2,sill+h]:cube('Painted window rail',(x,-.22,z),(w+.1,.17,.07),leafmat,.014)
 if w>2:
  for dx in [-w/6,w/6]:cube('Window mullion',(x+dx,-.23,sill+h/2),(.055,.13,h),edge,.01)
 cube('Wooden sill',(x,-.27,sill-.06),(w+.23,.42,.12),darkwood,.025)

# Distance-continuous path through original pavers.
for y in np.arange(-11.3,-.6,.38):
 x=-.6*math.sin((-float(y)-1)/10*math.pi)
 for j in [-1,0,1]:
  p=cube('Hand-set clay paver',(x+j*.48+random.uniform(-.035,.035),float(y)+random.uniform(-.035,.035),.018),(.45,.35,.08),stone,.09);p.rotation_euler[2]=random.uniform(-.13,.13)
for x in [-.95,.95]:
 for y in np.arange(-11,-.8,.35):ellipsoid('Path edge stone',(x-.4*math.sin((-float(y)-1)/10*math.pi),float(y),.04),(.16,.12,.10),stone,detail=12)
# Fence boards and the hinged, open arrival gate.
for side in [-1,1]:
 for j in range(12):
  x=side*(1+j*.5);cube('Rounded fence paling',(x,-10.5,.42),(.30,.10,.82),wood,.10)
 for z in [.25,.65]:cube('Fence rail',(side*3.65,-10.4,z),(5.5,.10,.10),darkwood,.02)
 cube('Gatepost',(side*.9,-10.5,.49),(.25,.24,.99),edge,.08)
for i in range(5):cube('Open gate paling',(-.9,-10.5+i*.30,.43),(.13,.28,.85),wood,.10)
for z in [.24,.67]:cube('Open gate rail',(-.86,-9.89,z),(.14,1.45,.09),darkwood,.02)

def branch(a,b,r,mat):return line('Handmade branching timber',[a,tuple((Vector(a)+Vector(b))*.5),b],r,mat)
def tree(x,y,height):
 branch((x,y,0),(x+.12,y+.05,height*.72),.13,darkwood)
 for j in range(7):
  angle=j*2.399;dx=math.cos(angle)*height*.23;dy=math.sin(angle)*height*.23;z=height*(.56+.05*(j%3));branch((x,y,height*.44),(x+dx,y+dy,z),.045,darkwood)
  ellipsoid('Crafted felt canopy',(x+dx,y+dy,z+.35),(height*.23,height*.19,height*.21),moss if j%3 else mossdark,detail=16)
for x,y,h in [(-6.5,-3.5,4.3),(7.0,-1.0,5.1),(-6.3,5.2,3.8),(6.7,6.4,4.4)]:tree(x,y,h)
for i in range(155):
 x=random.uniform(-8.6,8.6);y=random.uniform(-11.3,7.9)
 if (-5.8<x<5.8 and y>-.5) or abs(x)<1.15:continue
 s=random.uniform(.13,.58);ellipsoid('Hand-torn felt moss',(x,y,s*.25),(s,s*.8,s*.5),moss if i%3 else mossdark,detail=12)
for i in range(100):
 x=random.choice([-1,1])*random.uniform(1.25,5.4);y=random.uniform(-9.7,-.8);z=random.uniform(.18,.5)
 branch((x,y,0),(x+.04,y,z),.009,leafmat)
 for j in range(5):
  a=j*math.tau/5;ellipsoid('Matte little flower',(x+.045*math.cos(a),y+.045*math.sin(a),z),(.04,.025,.027),petal,detail=8)

# Pip: sculpted silhouette, clothing construction and original armature.
arm=bpy.data.armatures.new('Pip original armature');rig=bpy.data.objects.new('Pip',arm);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
bones={'root':((0,0,0),(0,0,.15),None),'hips':((0,0,.36),(0,0,.50),'root'),'body':((0,0,.48),(0,0,.66),'hips'),'head':((0,0,.66),(0,0,.92),'body')}
for side,x in [('L',-.105),('R',.105)]:
 bones['thigh'+side]=((x,0,.38),(x,0,.23),'hips');bones['shin'+side]=((x,0,.23),(x,0,.09),'thigh'+side);bones['foot'+side]=((x,0,.09),(x,.10,.055),'shin'+side)
 ax=-.19 if side=='L' else .19;bones['arm'+side]=((ax,0,.60),(ax*1.12,0,.44),'body');bones['forearm'+side]=((ax*1.12,0,.44),(ax*1.13,0,.33),'arm'+side)
for name,(a,b,parent) in bones.items():e=arm.edit_bones.new(name);e.head=a;e.tail=b
for name,(_,_,parent) in bones.items():
 if parent:arm.edit_bones[name].parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
coat=loft('Tailored coat',[(.32,.19,.11,0),(.36,.2,.12,0),(.48,.17,.10,0),(.58,.155,.09,0),(.64,.12,.075,0)],ochre,'body')
head=ellipsoid('Sculpted clay face',(0,.012,.77),(.145,.118,.15),skin,'head',32)
for v in head.data.vertices:
 z=v.co.z
 if z<-.04:v.co.x*=.90
 if -.06<z<.03 and v.co.y>.03:v.co.y+=.008*math.cos(z*25)
for x in [-.052,.052]:
 ellipsoid('Small expressive inset eye',(x,.125,.79),(.012,.008,.016),ink,'head',16)
 line('Felt eyebrow',[(x-.016,.124,.826),(x,.131,.832),(x+.015,.124,.827)],.004,hair,'head')
ellipsoid('Soft clay nose',(0,.137,.762),(.020,.019,.018),skin,'head',16)
line('Understated smile',[(-.028,.121,.721),(0,.129,.716),(.028,.121,.724)],.0025,ink,'head')
for x in [-.143,.143]:ellipsoid('Soft ear',(x,.0,.765),(.025,.018,.037),skin,'head',16)
for j in range(13):
 a=j*math.tau/13;ellipsoid('Short felt hair curl',(.132*math.cos(a),.105*math.sin(a),.848+random.uniform(-.01,.015)),(.028,.026,.04),hair,'head',12)
loft('Soft cap crown',[(.851,.15,.12,0),(.89,.16,.128,0),(.94,.11,.09,-.008),(.975,.025,.02,-.01)],capmat,'head')
for j in range(6):
 a=j*math.tau/6;line('Cap panel seam',[(.15*math.cos(a),.12*math.sin(a),.856),(.13*math.cos(a),.105*math.sin(a),.918),(0,-.01,.976)],.0022,scarf,'head')
ellipsoid('Soft cap brim',(0,.102,.862),(.15,.09,.016),capmat,'head',24)
line('Oatmeal scarf collar',[(-.12,-.06,.65),(-.13,.06,.65),(0,.098,.64),(.13,.06,.65),(.12,-.06,.65)],.035,scarf,'body')
cube('Scarf hanging tail',(-.06,.112,.56),(.065,.035,.19),scarf,.018,'body')
for z in [.46,.55]:
 ellipsoid('Two wooden coat buttons',(.02,.111,z),(.022,.009,.022),wood,'body',16)
 for dx in [-.006,.006]:ellipsoid('Button stitch',(.02+dx,.121,z),(.002,.002,.004),ink,'body',8)
line('Coat front seam',[(0,.122,.34),(0,.108,.49),(0,.09,.60)],.003,scarf,'body')
for x in [-.13,.13]:cube('Coat patch pocket',(x,.103,.405),(.075,.018,.068),ochre,.012,'body')
cube('Rounded fabric backpack',(0,-.145,.52),(.23,.11,.25),packmat,.055,'body');cube('Backpack flap',(0,-.209,.60),(.24,.02,.10),packmat,.035,'body')
for x in [-.10,.10]:line('Oatmeal backpack strap',[(x,-.16,.61),(x,-.04,.67),(x,.068,.58),(x,-.11,.43)],.011,scarf,'body')
ellipsoid('Backpack flap button',(0,-.225,.572),(.014,.007,.014),wood,'body',12)
for side,x in [('L',-.105),('R',.105)]:
 for name,z0,z1,rx in [('thigh',.23,.38,.065),('shin',.09,.24,.055)]:
  o=loft('Wool trousers '+name,[(z0,rx*.9,rx*.85,0),(z1,rx,rx*.9,0)],darkwood,name+side);o.location.x=x
 for name,z0,z1,ax,rx in [('arm',.44,.60,x/abs(x)*.19,.06),('forearm',.34,.45,x/abs(x)*.215,.052)]:
  o=loft('Tailored sleeve '+name,[(z0,rx,rx*.85,0),(z1,rx*.95,rx*.85,0)],ochre,name+side);o.location.x=ax
 ellipsoid('Clay mitten hand',(x/abs(x)*.217,.005,.323),(.038,.033,.046),skin,'forearm'+side,16)
 cube('Rounded boot',(x,.029,.075),(.14,.23,.125),boots,.052,'foot'+side);cube('Distinct boot sole',(x,.034,.024),(.145,.235,.035),darkwood,.014,'foot'+side)
for obj,bone in parts:
 group=obj.vertex_groups.new(name=bone);group.add(list(range(len(obj.data.vertices))),1,'REPLACE');mod=obj.modifiers.new('Pip skeletal deformation','ARMATURE');mod.object=rig;obj.parent=rig

# One repeatable idle and distance-addressable planted gait, exported for scrutiny.
rig.animation_data_create();rig.animation_data.action=bpy.data.actions.new('PipWalk')
for frame in range(1,34):
 phase=(frame-1)/32*math.tau
 for side,offset in [('L',0),('R',math.pi)]:
  t=phase+offset;swing=math.sin(t)
  rig.pose.bones['thigh'+side].rotation_mode='XYZ';rig.pose.bones['thigh'+side].rotation_euler.x=.34*swing
  rig.pose.bones['shin'+side].rotation_mode='XYZ';rig.pose.bones['shin'+side].rotation_euler.x=max(0,-swing)*.55
  rig.pose.bones['foot'+side].rotation_mode='XYZ';rig.pose.bones['foot'+side].rotation_euler.x=-.18*swing-max(0,-swing)*.22
  rig.pose.bones['arm'+side].rotation_mode='XYZ';rig.pose.bones['arm'+side].rotation_euler.x=-.24*swing
 for name in ['thighL','thighR','shinL','shinR','footL','footR','armL','armR']:rig.pose.bones[name].keyframe_insert('rotation_euler',frame=frame)
rig.pose.bones['body'].location.z=0
scene.frame_start=1;scene.frame_end=33;scene.frame_set(1)

# Batch static geometry by material, preserving richly constructed source surfaces.
bpy.ops.wm.save_as_mainfile(filepath=str(R/'prebatch-source.blend'))
print('DAY_EYES_MODELLING_COMPLETE',flush=True)
for obj in bpy.context.selected_objects:obj.select_set(False)
for mat in list(bpy.data.materials):
 group=[o for o in static if o.type=='MESH' and len(o.data.materials) and o.data.materials[0]==mat]
 if not group:continue
 static=[o for o in static if o not in group]
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();group[0].name='Environment / '+mat.name;group[0].select_set(False)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
scene.cycles.device='GPU';scene.world=bpy.data.worlds.new('Morning sky');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(*colour('#B9C5CF'),1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
bpy.ops.object.light_add(type='AREA',location=(-8,-8,12));bpy.context.object.name='Morning broad softbox';bpy.context.object.data.energy=1700;bpy.context.object.data.size=7;bpy.context.object.data.color=(1,.78,.53)
bpy.ops.object.light_add(type='SUN',location=(-8,-7,10));bpy.context.object.rotation_euler=(math.radians(28),math.radians(-25),math.radians(-30));bpy.context.object.data.energy=2.0;bpy.context.object.data.angle=.18;bpy.context.object.data.color=(1,.84,.66)
bpy.ops.object.camera_add(location=(12,-18,9));cam=bpy.context.object;cam.name='Exterior cinematic camera';scene.camera=cam;cam.data.lens=42
rig.location=(0,-9.6,.04)
def aim(pos,target):cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
aim((12,-18,9),(0,-2,1.1));scene.render.resolution_x=1440;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=str(R/'exterior-source.blend'))
scene.render.filepath=str(OUT/'production-establish.png');t=time.time();bpy.ops.render.render(write_still=True)
aim((2,-12,3),(0,-3,1));scene.render.filepath=str(OUT/'production-notice.png');bpy.ops.render.render(write_still=True)
aim((1.1,-7.6,1.2),(0,-9.6,.57));cam.data.lens=65;scene.render.resolution_x=900;scene.render.resolution_y=1100;scene.render.filepath=str(OUT/'production-pip.png');bpy.ops.render.render(write_still=True)
# Export no lighting/camera; browser owns a measured progressive lighting setup.
rig.location=(0,0,0);cam.data.lens=42;scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(OUT/'exterior.glb'),export_format='GLB',export_animations=True,export_force_sampling=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_cameras=False,export_lights=False)
(R/'build-result.json').write_text(json.dumps({'renderSecondsTotal':time.time()-t,'objects':len(bpy.data.objects),'glbBytes':(OUT/'exterior.glb').stat().st_size,'note':'Production candidate; requires visual and foot-contact review before acceptance'},indent=2))
