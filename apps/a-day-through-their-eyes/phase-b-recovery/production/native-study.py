"""Bounded native art-production study. Reads the checkpoint, writes only recovery.
Rebuilds Pip's authored surfaces/garments, adds varied planting and uses Cycles.
This is actual geometry/shading, never an AI still substituted for a 3D render.
"""
import bpy, math, random, json, time
from pathlib import Path
from mathutils import Vector, Quaternion
R=Path(__file__).parent;O=R.parent/'public/experiments';O.mkdir(parents=True,exist_ok=True)
# Resolve relative to Project/evidence rather than another checkout's caches.
SOURCE=Path(__file__).parents[3]/'day-eyes-phase-b/app/production/exterior-final.blend'
bpy.ops.wm.open_mainfile(filepath=str(SOURCE));random.seed(107)
scene=bpy.context.scene;rig=bpy.data.objects['Pip'];rig.location=(0,0,0);scene.frame_set(1)
for o in list(bpy.data.objects):
 if o.type=='MESH' and o.parent==rig:bpy.data.objects.remove(o,do_unlink=True)

def rgb(hex):
 v=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
 return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in v)
def mat(name,hex,kind='felt'):
 m=bpy.data.materials.new('Recovery '+name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');c=rgb(hex);p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=.9
 if kind=='plain':return m
 coord=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=650 if kind=='felt' else 350;noise.inputs['Detail'].default_value=3;l.new(coord.outputs['Object'],noise.inputs['Vector'])
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.0013 if kind=='felt' else .0006;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal'])
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.12;ramp.color_ramp.elements[0].color=(*[v*.65 for v in c],1);ramp.color_ramp.elements[1].position=.88;ramp.color_ramp.elements[1].color=(*[min(1,v*1.2) for v in c],1);l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color'])
 if kind=='felt':p.inputs['Sheen Weight'].default_value=.18;p.inputs['Sheen Roughness'].default_value=.8;p.inputs['Sheen Tint'].default_value=(*c,1)
 return m
coat=mat('ochre wool','#A47B30');cap=mat('olive wool','#65643E');skin=mat('warm clay','#AF7B4C','clay');hair=mat('dark curls','#3E3023');scarf=mat('oatmeal yarn','#B6A486');pack=mat('terracotta canvas','#8F5941');boots=mat('worn brown leather','#503D2B','clay');trouser=mat('brown wool','#8D785C');sole=mat('boot sole','#3C3026','clay');thread=mat('seam thread','#B6945E');wood=mat('button wood','#957447','clay');black=mat('inset eyes','#211B16','plain');black.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.23

def bind(o,bone,weights=None):
 o.parent=rig
 if weights:
  groups={name:o.vertex_groups.new(name=name) for name in weights}
  for i,v in enumerate(o.data.vertices):
   for name,weight in weights.items():
    w=weight(v.co)
    if w>0:groups[name].add([i],w,'REPLACE')
 else:
  g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE')
 a=o.modifiers.new('Original Pip rig','ARMATURE');a.object=rig
 return o
def mesh(name,vs,faces,material,bone=None,weights=None):
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],faces);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);m.materials.append(material)
 for p in m.polygons:p.use_smooth=True
 if bone:bind(o,bone,weights)
 return o
def ellipsoid(name,centre,radius,material,bone=None,shape=None):
 N,K=(64,40) if name=='Pip clay sculpt' else (32,20)
 if name in ['Small irregular daisy petal','Flower centre','Seedhead']:N,K=12,8
 if name in ['Tiny clay freckle','Button hole']:N,K=8,6
 vs=[];faces=[]
 for i in range(K+1):
  p=math.pi*i/K
  for j in range(N):
   a=j/N*math.tau;co=Vector((radius[0]*math.sin(p)*math.cos(a),radius[1]*math.sin(p)*math.sin(a),radius[2]*math.cos(p)))
   if shape:co=shape(co)
   vs.append(tuple(Vector(centre)+co))
 for i in range(K):
  for j in range(N):a=i*N+j;b=i*N+(j+1)%N;faces.append((a,b,b+N,a+N))
 return mesh(name,vs,faces,material,bone)
def loft(name,rings,material,bone=None,x=0,fold=.0,weights=None):
 N=64;vs=[];faces=[]
 for z,rx,ry,cy in rings:
  for j in range(N):
   a=j/N*math.tau;wrinkle=fold*(math.sin(a*9+z*18)+.3*math.sin(a*17-z*31));vs.append((x+(rx+wrinkle)*math.cos(a),cy+(ry+wrinkle*.6)*math.sin(a),z+fold*.2*math.sin(a*11)))
 for k in range(len(rings)-1):
  for j in range(N):a=k*N+j;b=k*N+(j+1)%N;faces.append((a,b,b+N,a+N))
 faces += [tuple(reversed(range(N))),tuple(range((len(rings)-1)*N,len(rings)*N))]
 return mesh(name,vs,faces,material,bone,weights)
def curve(name,pts,radius,material,bone=None,weights=None):
 for selected in bpy.context.selected_objects:selected.select_set(False)
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=radius;c.bevel_resolution=2;c.resolution_u=12;s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for p,co in zip(s.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(material)
 if bone:
  bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.select_set(False);bind(o,bone,weights)
 return o
def ring(name,cx,cy,z,rx,ry,radius,material,bone):return curve(name,[(cx+rx*math.cos(i/64*math.tau),cy+ry*math.sin(i/64*math.tau),z) for i in range(65)],radius,material,bone)

# One sculpted head surface, with cheek/jaw, brow sockets and blended nose.
def headshape(co):
 x,y,z=co
 co.x*=1-.16*max(0,(-z-.025)/.12)
 if y>0:
  co.y += .010*sum(math.exp(-((x-s*.087)/.036)**2-((z+.022)/.04)**2) for s in [-1,1])
  co.y += .026*math.exp(-(x/.023)**2-((z+.003)/.024)**2)
  co.y -= .007*sum(math.exp(-((x-s*.057)/.025)**2-((z-.035)/.028)**2) for s in [-1,1])
 return co
head=ellipsoid('Pip clay sculpt',(0,.012,.752),(.16,.125,.157),skin,'head',headshape)
for s in [-1,1]:
 ellipsoid('Inset expressive eye',(s*.057,.129,.79),(.0095,.007,.012),black,'head')
 ellipsoid('Inner ear',(s*.154,.012,.752),(.023,.013,.031),skin,'head')
 curve('Raised felt eyebrow',[(s*.057+(t-.5)*.036,.128,.829+.006*math.sin(t*math.pi)+s*(t-.5)*.004) for t in [i/16 for i in range(17)]],.0032,hair,'head')
curve('Gentle inset mouth',[(x,.133,.703+.006*(x/.028)**2) for x in [-.028+i*.056/20 for i in range(21)]],.0015,sole,'head')
for i in range(24):
 x=random.uniform(-.11,.11);z=random.uniform(.721,.807)
 if abs(x)<.038:continue
 y=.012+.125*math.sqrt(max(.01,1-(x/.16)**2-((z-.752)/.157)**2))
 ellipsoid('Tiny clay freckle',(x,y+.0002,z),(.0006,.0003,.0006),boots,'head')
# Individual short irregular spirals replace the row of polished hair balls.
for i in range(280):
 a=random.random()*math.tau;z=random.uniform(.808,.869);rr=math.sqrt(max(0,1-((z-.752)/.16)**2));x=.16*rr*math.cos(a);y=.012+.13*rr*math.sin(a);r=random.uniform(.003,.007)
 curve('Felt curl',[(x+r*math.cos(t),y+r*math.sin(t),z+t*.0012) for t in [j/18*math.tau*1.3 for j in range(19)]],.0011,hair,'head')
crown=loft('Panelled newsboy cap',[(.85,.165,.128,0),(.865,.18,.145,-.01),(.89,.177,.144,-.018),(.92,.147,.125,-.027),(.947,.10,.09,-.028),(.964,.022,.02,-.025)],cap,'head',fold=.0014)
ellipsoid('Cloth cap brim',(0,.108,.853),(.158,.092,.012),cap,'head',lambda v:Vector((v.x,v.y,v.z+.006*(v.x/.16)**2)))
for j in range(6):
 a=j*math.tau/6;curve('Cap panel stitch',[(rx*math.cos(a),cy+ry*math.sin(a),z) for z,rx,ry,cy in [(.858,.167,.13,0),(.89,.178,.145,-.018),(.92,.149,.128,-.027),(.949,.10,.091,-.028),(.964,.02,.02,-.025)]],.0007,thread,'head')

# Flaring coat, folded cuffs, constructed lapels and rolled welt pockets.
rings=[]
for i in range(31):
 z=.30+i*.34/30;t=i/30;rx=.207-.061*t+.007*math.sin(t*math.pi);ry=.116-.037*t;rings.append((z,rx,ry,0))
garment=loft('Tailored wool coat',rings,coat,'body',fold=.0028)
for s in [-1,1]:
 curve('Soft collar lapel',[(s*.02,.098,.64),(s*.075,.106,.605),(s*.121,.086,.63)],.013,coat,'body')
 # Pockets are shallow volumes with a separate open welt and edge stitching.
 pocket=ellipsoid('Tailored patch pocket',(s*.129,.109,.39),(.043,.014,.038),coat,'body')
 curve('Pocket folded opening',[(s*.129+t*.044,.122,.419-.003*(t*t)) for t in [-1,-.5,0,.5,1]],.004,coat,'body')
 for j in range(20):
  a=math.pi+j/19*math.pi;x=s*.129+.035*math.cos(a);z=.395+.031*math.sin(a);curve('Pocket hand stitch',[(x,.124,z),(x+.001,.125,z+.002)],.0005,thread,'body')
for z in [.46,.554]:
 ellipsoid('Wooden button',(.016,.117,z),(.022,.006,.022),wood,'body')
 for dx in [-.005,.005]:
  for dz in [-.005,.005]:ellipsoid('Button hole',(.016+dx,.123,z+dz),(.0019,.001,.0019),sole,'body')
 for dx in [-.005,.005]:curve('Button cross stitch',[(.016+dx,.124,z-.004),(.016-dx,.124,z+.004)],.00065,scarf,'body')
curve('Coat front lap seam',[(.001,.123,.31),(.001,.115,.43),(.001,.105,.55),(.001,.088,.62)],.0023,coat,'body')
for i in range(70):
 a=i/69*math.tau;curve('Hem blanket stitch',[(.205*math.cos(a),.117*math.sin(a),.309),(.205*math.cos(a+.015),.117*math.sin(a+.015),.312)],.0006,thread,'body')

legMeshes=[]
for side,x in [('L',-.105),('R',.105)]:
 def wupper(v):return max(0,min(1,(v.z-.18)/.08))
 weights={'thigh'+side:wupper,'shin'+side:lambda v:1-wupper(v)}
 pants=loft('Folded wool trouser',[(.095,.057,.055,0),(.11,.061,.057,0),(.13,.065,.059,0),(.145,.059,.054,0),(.17,.065,.057,0),(.21,.066,.06,0),(.25,.069,.061,0),(.30,.073,.066,0),(.38,.074,.068,0)],trouser,'thigh'+side,x,.002,weights);legMeshes.append(pants)
 ax=-.205 if side=='L' else .205
 weights={'arm'+side:lambda v:max(0,min(1,(v.z-.41)/.09)),'forearm'+side:lambda v:1-max(0,min(1,(v.z-.41)/.09))}
 loft('Tailored soft sleeve',[(.32,.052,.05,0),(.34,.056,.051,0),(.36,.057,.051,0),(.41,.059,.053,0),(.46,.06,.053,0),(.52,.062,.054,0),(.58,.057,.05,0),(.62,.035,.033,0)],coat,'arm'+side,ax,.002,weights)
 ring('Folded sleeve cuff',ax,0,.345,.057,.052,.008,coat,'forearm'+side)
 ellipsoid('Articulated palm',(ax,.005,.307),(.029,.022,.035),skin,'forearm'+side)
 for j in range(4):ellipsoid('Small clay finger',(ax-.018+j*.011,.012,.279+abs(j-1.5)*.003),(.006,.008,.022),skin,'forearm'+side)
 ellipsoid('Curved clay thumb',(ax+(-.032 if side=='L' else .032),.017,.309),(.012,.012,.025),skin,'forearm'+side)
 loft('Stitched rounded boot',[(.013,.063,.112,.04),(.023,.070,.12,.04),(.044,.071,.118,.045),(.068,.064,.103,.038),(.09,.054,.083,.02),(.12,.046,.053,0),(.143,.045,.05,0)],boots,'foot'+side,x,.0008)
 loft('Separate boot welt',[(.007,.064,.115,.04),(.015,.073,.122,.04),(.025,.072,.12,.04)],sole,'foot'+side,x)
 for i in range(44):
  a=i/44*math.tau;curve('Boot welt stitch',[(x+.071*math.cos(a),.04+.121*math.sin(a),.024),(x+.071*math.cos(a+.045),.04+.121*math.sin(a+.045),.024)],.0006,thread,'foot'+side)
 for j in range(4):curve('Cotton boot lace',[(x-.027,.055+j*.012,.109-j*.012),(x+.027,.067+j*.012,.101-j*.012)],.0013,thread,'foot'+side)

# Actual knit loops rather than a smooth torus with printed dots.
for row in range(4):
 for col in range(62):
  a=col/62*math.tau;pts=[]
  for j in range(13):
   t=j/12*math.tau;aa=a+.045*math.sin(t);pts.append((.143*math.cos(aa),.116*math.sin(aa),.636+row*.014+.009*math.cos(t)))
  curve('Collar interlocking yarn',pts,.0021,scarf,'body')
for row in range(17):
 for col in range(5):
  z=.445+row*.011;x=-.09+col*.010;curve('Scarf tail knit',[(x+.004*math.sin(j/12*math.tau),.122+.001*math.cos(j/12*math.tau),z+.007*math.cos(j/12*math.tau)) for j in range(13)],.0019,scarf,'body')
for j in range(9):curve('Scarf fringe',[(-.095+j*.006,.123,.452),(-.097+j*.006,.124,.429-random.random()*.01)],.0016,scarf,'body')
back=loft('Padded terracotta pack',[(.386,.079,.038,-.145),(.41,.116,.061,-.153),(.55,.123,.064,-.153),(.617,.10,.052,-.148),(.63,.04,.025,-.145)],pack,'body',fold=.0012)
ellipsoid('Envelope pack flap',(0,-.218,.578),(.119,.012,.072),pack,'body')
for i in range(35):
 a=math.pi+i/34*math.pi;curve('Pack flap stitch',[(.106*math.cos(a),-.231,.585+.064*math.sin(a)),(.106*math.cos(a+.018),-.232,.585+.064*math.sin(a+.018))],.0007,thread,'body')
ellipsoid('Pack flap button',(0,-.234,.54),(.015,.005,.015),wood,'body')
for s in [-1,1]:curve('Padded shoulder strap',[(s*.095,-.19,.60),(s*.11,-.06,.66),(s*.12,.067,.585),(s*.14,.083,.47),(s*.113,-.13,.40)],.012,scarf,'body')
curve('Pack carrying loop',[(-.04,-.17,.626),(-.04,-.17,.664),(0,-.17,.675),(.04,-.17,.664),(.04,-.17,.626)],.006,pack,'body')

def fibres(o,count,material,bone):
 o.data.calc_loop_triangles();tris=list(o.data.loop_triangles);triweights=[max(t.area,1e-12) for t in tris];curves=bpy.data.curves.new('Real wool fibre silhouettes','CURVE');curves.dimensions='3D';curves.bevel_depth=.00016;curves.bevel_resolution=0
 for tri in random.choices(tris,weights=triweights,k=count):
  a,b,c=[o.data.vertices[i].co.copy() for i in tri.vertices];u=random.random();v=random.random()
  if u+v>1:u=1-u;v=1-v
  p=a+(b-a)*u+(c-a)*v;n=tri.normal.normalized();t=n.cross(Vector((.2,.4,.7))).normalized();length=random.uniform(.002,.005);s=curves.splines.new('POLY');s.points.add(2)
  for q,co in zip(s.points,[p,p+n*length*.6+t*length*.2,p+n*length+t*length*.6]):q.co=(*co,1)
 obj=bpy.data.objects.new('Wool edge fibres',curves);bpy.context.collection.objects.link(obj);curves.materials.append(material)
 for selected in bpy.context.selected_objects:selected.select_set(False)
 obj.select_set(True);bpy.context.view_layer.objects.active=obj;bpy.ops.object.convert(target='MESH');obj=bpy.context.object;obj.select_set(False);bind(obj,bone)
fibres(garment,15000,coat,'body');fibres(crown,9000,cap,'head');fibres(back,3500,pack,'body')

# Existing garden primitives are replaced by clusters of actual irregular leaves,
# branching seedheads and patches with density gradients beside the path.
for o in list(bpy.data.objects):
 if o.type=='MESH' and o.parent!=rig and any(o.name.startswith('Environment / '+m) for m in ['Felt-olive','Felt-shadow','Dried-ochre-flowers']):bpy.data.objects.remove(o,do_unlink=True)
leaves=[mat('sage leaf','#71805A'),mat('olive leaf','#6D7047'),mat('deep leaf','#4C6345'),mat('rust seedhead','#8C5540')];petals=[mat('ivory petal','#E8D7AD'),mat('ochre petal','#B18D43')]
vs=[[] for _ in leaves];fs=[[] for _ in leaves]
def leaf(pos,length,width,a,tilt,mi):
 points=[(0,0,0),(-width*.5,length*.35,.003),(-width*.4,length*.72,.005),(0,length,.01),(width*.4,length*.72,.005),(width*.5,length*.35,.003),(0,length*.5,.025)];base=len(vs[mi])
 for x,y,z in points:
  yy=y*math.cos(tilt)-z*math.sin(tilt);zz=y*math.sin(tilt)+z*math.cos(tilt);vs[mi].append((pos[0]+x*math.cos(a)-yy*math.sin(a),pos[1]+x*math.sin(a)+yy*math.cos(a),pos[2]+zz))
 for j in range(6):fs[mi].append((base+j,base+(j+1)%6,base+6))
for i in range(500):
 side=random.choice([-1,1]);y=random.uniform(-9.8,-.4);centre=-.6*math.sin((-y-1)/10*math.pi);x=centre+side*random.uniform(1.0,5.3)
 # Grouping is deliberate: several growth scales within each repeated plant.
 h=random.uniform(.15,.55);mi=random.choices(range(4),[.35,.35,.2,.1])[0]
 for j in range(random.randint(7,15)):
  a=random.random()*math.tau;pos=(x+random.uniform(-.13,.13),y+random.uniform(-.13,.13),.022);leaf(pos,random.uniform(.12,h),random.uniform(.025,.09),a,random.uniform(.6,1.35),mi)
for tx,ty,h in [(-6.5,-3.5,4.3),(7,-1,5.1),(-6.3,5.2,3.8),(6.7,6.4,4.4)]:
 for j in range(42):
  a=random.random()*math.tau;r=random.uniform(.3,1.6);cx=tx+r*math.cos(a);cy=ty+r*math.sin(a);cz=h*.62+random.uniform(-.3,.8)
  curve('Felt tree twig',[(tx,ty,h*.5),(cx,cy,cz)],.025,leaves[1])
  for k in range(85):
   aa=random.random()*math.tau;z=random.uniform(-1,1);rr=math.sqrt(1-z*z);pos=(cx+.40*rr*math.cos(aa),cy+.4*rr*math.sin(aa),cz+.35*z);leaf(pos,random.uniform(.12,.22),random.uniform(.06,.11),random.random()*math.tau,random.uniform(-.7,1.3),random.choice([0,1,2]))
for i in range(260):
 side=random.choice([-1,1]);y=random.uniform(-8.5,-.45);x=side*random.uniform(1.05,4.5);h=random.uniform(.18,.65)
 curve('Original varied flower stem',[(x,y,.02),(x+.025,y,h)],.003,leaves[2])
 if i%3:
  for j in range(6):
   a=j/6*math.tau;ellipsoid('Small irregular daisy petal',(x+.034*math.cos(a),y+.034*math.sin(a),h),(.024,.014,.009),petals[i%2])
  ellipsoid('Flower centre',(x,y,h+.005),(.014,.014,.012),petals[1])
 else:
  for j in range(8):ellipsoid('Seedhead',(x+random.uniform(-.035,.035),y+random.uniform(-.035,.035),h+j*.009),(.018,.015,.018),leaves[3])
for i,m in enumerate(leaves):mesh('Grouped original foliage',vs[i],fs[i],m)

# Anisotropic object-space wood relief survives native rendering without relying
# on an unsupported image graph or a higher count of the same clean planks.
for name in ['Birch-grain','Fresh-endgrain','Weathered-wood']:
 m=bpy.data.materials[name];n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF');coord=n.new('ShaderNodeTexCoord');mapping=n.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1.2,12,35);l.new(coord.outputs['Object'],mapping.inputs[0]);noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=3;noise.inputs['Detail'].default_value=4;l.new(mapping.outputs[0],noise.inputs['Vector']);ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*rgb('#87623E'),1);ramp.color_ramp.elements[1].color=(*rgb('#D0B78C'),1);l.new(noise.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],p.inputs['Base Color']);bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.006;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],p.inputs['Normal']);p.inputs['Roughness'].default_value=.82
glass=bpy.data.materials['Quiet-window-glass'].node_tree.nodes.get('Principled BSDF');glass.inputs['Metallic'].default_value=.32;glass.inputs['Roughness'].default_value=.19

# Warm raking illumination, moderate background fill, actual path-traced shadows.
for o in list(bpy.data.objects):
 if o.type=='LIGHT':bpy.data.objects.remove(o,do_unlink=True)
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(*rgb('#C9D0D2'),1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.38
bpy.ops.object.light_add(type='AREA',location=(-5,-4,7));key=bpy.context.object;key.name='Recovery large morning key';key.data.energy=1100;key.data.size=3.5;key.data.color=(1,.78,.53)
bpy.ops.object.light_add(type='AREA',location=(4,-6,5));bpy.context.object.data.energy=420;bpy.context.object.data.size=5;bpy.context.object.data.color=(.76,.84,1)
bpy.ops.object.light_add(type='SUN');bpy.context.object.rotation_euler=(math.radians(58),math.radians(-24),math.radians(-35));bpy.context.object.data.energy=1.6;bpy.context.object.data.angle=.14;bpy.context.object.data.color=(1,.82,.62)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True;p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
scene.cycles.device='GPU';scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=.45;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
cam=scene.camera;cam.data.dof.use_dof=False
def aim(pos,target,lens=52):cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens
def render(name,pos,target,width=1440,height=900,lens=52):
 aim(pos,target,lens);scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.filepath=str(O/name);bpy.ops.render.render(write_still=True)
rig.location=(0,-4.3,.05);rig.rotation_euler.z=math.pi
render('native-pip.png',(1.0,-6.3,1.03),(0,-4.3,.54),1000,1300,65)
rig.rotation_euler.z=0
for obj in rig.children:
 if obj.type=='MESH':obj.hide_render=True
render('native-entrance.png',(4,-9.5,2.45),(0,-.2,1.4),1440,900,45)
for obj in rig.children:
 if obj.type=='MESH':obj.hide_render=False
aim((3,-8,2.0),(0,-1,1.1),46);scene.render.resolution_x=960;scene.render.resolution_y=600;scene.render.fps=24
bpy.ops.wm.save_as_mainfile(filepath=str(R/'native-recovery.blend'))
(R/'native-study-result.json').write_text(json.dumps({'source':str(SOURCE),'subjects':['native-pip.png','native-entrance.png'],'phase':'bounded art experiment; not accepted production','sceneObjects':len(bpy.data.objects),'dof':False,'renderer':'Cycles OptiX','samples':48},indent=2))
print('NATIVE_STUDY_COMPLETE',flush=True)
