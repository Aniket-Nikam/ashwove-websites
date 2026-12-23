import bpy as B, math, random, sys, os
from math import pi,sin,cos,exp,sqrt
from mathutils import Vector as V
from pathlib import Path
root=Path(__file__).parent
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES'
prefs=B.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'
prefs.get_devices()
for dev in prefs.devices: dev.use=dev.type=='OPTIX'
s.cycles.device='GPU'
s.cycles.max_bounces=7
s.cycles.diffuse_bounces=2
s.cycles.transparent_max_bounces=10
s.cycles.transmission_bounces=6
s.cycles.sample_clamp_indirect=5
s.cycles.use_denoising=True;s.cycles.denoiser='OPTIX'
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.042
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.use_persistent_data=False
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=B.data.worlds.new('Sky');s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
rnd=random.Random(77);U=rnd.uniform;T=pi*2
def rgb(x):return tuple((v/255)**2.2 for v in bytes.fromhex(x))+(1,)
def mat(name,c,r=.55,m=0,noise=None,bump=0,glass=0,lit=0):
 a=B.data.materials.new(name);a.use_nodes=True
 N=a.node_tree.nodes;L=a.node_tree.links.new
 q=N.get('Principled BSDF').inputs
 q['Base Color'].default_value=rgb(c)
 q['Roughness'].default_value=r;q['Metallic'].default_value=m
 if glass:q['Transmission Weight'].default_value=1;q['IOR'].default_value=glass
 if lit:q['Emission Color'].default_value=rgb(c);q['Emission Strength'].default_value=lit
 if noise:
  b,vec=noise
  coord=N.new('ShaderNodeTexCoord');mult=N.new('ShaderNodeVectorMath');mult.operation='MULTIPLY';mult.inputs[1].default_value=vec
  L(coord.outputs['Object'],mult.inputs[0])
  tex=N.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=1;tex.inputs['Detail'].default_value=6;tex.inputs['Roughness'].default_value=.64;tex.inputs['Distortion'].default_value=.32
  L(mult.outputs[0],tex.inputs[0]);rmp=N.new('ShaderNodeValToRGB')
  for e,col,t in zip(rmp.color_ramp.elements,[c,b],[.24,.76]):e.color=rgb(col);e.position=t
  L(tex.outputs[0],rmp.inputs[0]);L(rmp.outputs[0],q['Base Color'])
 if bump:
  fine=N.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=390;fine.inputs['Detail'].default_value=3
  L(coord.outputs['Object'],fine.inputs[0]);bn=N.new('ShaderNodeBump')
  bn.inputs['Strength'].default_value=.38;bn.inputs['Distance'].default_value=bump
  L(fine.outputs[0],bn.inputs['Height']);L(bn.outputs['Normal'],q['Normal'])
 return a
def obj(n,d=None,p=(0,0,0),a=None,parent=None):
 o=B.data.objects.new(n,d);s.collection.objects.link(o);o.parent=parent;o.location=p
 if a:d.materials.append(a)
 return o
def group(n,p=(0,0,0),z=0,parent=None):
 o=obj(n,None,p,None,parent);o.rotation_euler.z=z;return o
def mesh(n,vs,fs,a,p=(0,0,0),parent=None,sm=True):
 d=B.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update()
 if sm:d.polygons.foreach_set('use_smooth',[True]*len(fs))
 return obj(n,d,p,a,parent)
def bevel(o,r):
 if r:
  b=o.modifiers.new('Edge','BEVEL');b.width=r;b.segments=4 if r<.04 else 10;b.harden_normals=True
  o.modifiers.new('Face normals','WEIGHTED_NORMAL')
 return o
def box(a,p,sz,r=.002,g=None,rot=0):
 vs=[(i*sz[0]/2,j*sz[1]/2,k*sz[2]/2) for k in [-1,1] for j in [-1,1] for i in [-1,1]]
 fs=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
 o=mesh(a.name,vs,fs,a,p,g,False);o.rotation_euler.z=rot;return bevel(o,r)
def turn(a,p,prof,g=None,n=72):
 vs=[(r*cos(T*j/n),r*sin(T*j/n),h) for r,h in prof for j in range(n)]
 fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(prof)-1) for j in range(n)]
 return mesh(a.name,vs,fs,a,p,g)
def cy(a,p,r,h,g=None,n=48):
 e=min(.002,r*.15,h*.2)
 return turn(a,p,[(0,-h/2),(r-e,-h/2),(r,-h/2+e),(r,h/2-e),(r-e,h/2),(0,h/2)],g,n)
def ball(a,p,sz,g=None):
 o=turn(a,p,[(sz[0]*cos(pi*(i/24-.5)),sz[2]*sin(pi*(i/24-.5))) for i in range(25)],g,48);o.scale.y=sz[1]/sz[0];return o
def tube(a,pts,r,g=None,loop=False):
 d=B.data.curves.new('Path','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=3;d.use_fill_caps=True
 sp=d.splines.new('POLY');sp.points.add(len(pts)-1)
 for v,p in zip(sp.points,pts):v.co=(*p,1)
 sp.use_cyclic_u=loop
 return obj(a.name,d,(0,0,0),a,g)
def grid(name,a,fn,n,k,g=None,thick=0):
 vs=[fn(i/n,j/k) for j in range(k+1) for i in range(n+1)]
 fs=[(i,i+1,i+n+2,i+n+1) for i in range(len(vs)-n-1) if i%(n+1)!=n]
 o=mesh(name,vs,fs,a,parent=g)
 if thick:
  b=o.modifiers.new('Gauge','SOLIDIFY');b.thickness=thick;b.offset=0
 return o
def light(n,p,target,energy,color,size,typ='AREA',g=None):
 d=B.data.lights.new(n,typ);d.energy=energy;d.color=rgb(color)[:3]
 if typ=='AREA':d.shape='DISK';d.size=size
 if typ=='SUN':d.angle=size
 if typ=='POINT':d.shadow_soft_size=size
 o=obj(n,d,p,None,g);o.rotation_euler=(V(target)-V(p)).to_track_quat('-Z','Y').to_euler();return o
def run(f):exec((root/f).read_text(encoding='utf-8-sig'),globals())
plaster=mat('Chalk lime','cbbba6',.92,0,('ecdfca',(4,4,4)),.0019)
oak=mat('Walnut','2d170e',.32,0,('925634',(3.5,41,35)),.00025)
ebony=mat('Ebonised ash','18130f',.43,0,('503628',(7,96,45)),.00025)
linen=mat('Natural flax','c5af8a',.89,0,('fff0d6',(72,86,80)),.0017)
red=mat('Poppy mohair','490d12',.8,0,('9b2020',(335,320,310)),.002)
red.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.07
chrome=mat('Nickel','c4bcb0',.21,.97)
iron=mat('Blackened steel','302924',.32,.76)
gold=mat('Satin brass','9b693c',.33,.88,('c99957',(21,21,720)),.0001)
bronze=mat('Smoked bronze','392923',.34,.83,('624733',(18,18,780)),.00016)
paper=mat('Ivory','fff4de',.62)
glass=mat('Crystal','ffffff',.02,0,glass=1.48)
clay=mat('Plaster cast','e2ddd2',.8)
run('fold.py')
if 'studio' not in sys.argv:run('shell.py')
run('shots.py')
