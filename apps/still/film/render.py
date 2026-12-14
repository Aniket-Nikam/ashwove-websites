"""The open room. Run only in a fresh staging directory (see README).
Pavilion model by Hamza Cheggour, CC BY 2.0. Forest Slope by Andreas Mischok, CC0.
Adapted for STILL with new material assignments, placement, lighting and camera.
"""
import bpy as b
import re
import os
import math
import subprocess
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
prefs=b.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'
prefs.refresh_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
s.cycles.device='GPU'
s.render.use_persistent_data=True
s.cycles.samples=10
s.cycles.use_animated_seed=False
s.cycles.max_bounces=5
s.cycles.transparent_max_bounces=12
s.cycles.use_denoising=True
s.cycles.denoiser='OPENIMAGEDENOISE'
s.cycles.denoising_use_gpu=True
s.cycles.sample_clamp_indirect=4
s.render.resolution_x=1344
s.render.resolution_y=756
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=98
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.2
def tex(tree,path,env=False):
 n=tree.nodes.new('ShaderNodeTexEnvironment' if env else 'ShaderNodeTexImage')
 n.image=b.data.images.load(os.path.abspath(path),check_existing=True)
 return n
s.world=b.data.worlds.new('Forest')
s.world.use_nodes=True
w=s.world.node_tree
w.links.new(tex(w,'forest.hdr',True).outputs[0],w.nodes['Background'].inputs[0])
w.nodes['Background'].inputs[1].default_value=1.24
b.ops.object.light_add(type='SUN')
sun=b.context.object
sun.data.energy=11
sun.data.color=(1,.67,.34)
sun.data.angle=.025
sun.rotation_euler=Vector((-.56,1,-.23)).to_track_quat('-Z','Y').to_euler()
mats={}
def mat(name,color=.55,rough=.45,metal=0,file=None):
 global ripple
 m=b.data.materials.new(name);mats[name]=m;m.use_nodes=True
 t=m.node_tree;p=t.nodes['Principled BSDF'];i=p.inputs
 i['Base Color'].default_value=(*((color,)*3 if type(color)!=tuple else color),1)
 i['Roughness'].default_value=rough;i['Metallic'].default_value=metal
 if file:t.links.new(tex(t,'textures/'+file+'.png').outputs[0],i[0])
 if name in ['glass_architectural','water']:
  i['Transmission Weight'].default_value=1
  i['IOR'].default_value=1.33 if name=='water' else 1.48
  if name=='water':
   n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=65;n.noise_dimensions='4D';ripple=n.inputs['W']
   bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.18;bump.inputs['Distance'].default_value=.025
   t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],i['Normal'])
 if name=='concrete':
  mix=t.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=(.61,.61,.61,1)
  t.links.new(i[0].links[0].from_socket,mix.inputs[1]);t.links.new(mix.outputs[0],i[0])
 if name=='leather_white':
  n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=240
  bump=t.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=.001
  t.links.new(n.outputs[0],bump.inputs['Height']);t.links.new(bump.outputs[0],i['Normal'])
mat('metal',.48,.21,1);mat('black_glossy',.032,.25,.5);mat('white_mat',.72)
mat('Material',.35);mat('caulk',.28);mat('concrete',file='Mies-BCN_M121')
mat('marble',rough=.24,file='Mies-BCN_M01');mat('marmol_verde',rough=.27,file='Mies-BCN_M11')
mat('pavet',rough=.29,file='Mies-BCN_M081');mat('pebbles.ground',file='rocks')
mat('glass_architectural',(.93,.98,.97),.012);mat('water',(.18,.73,.85),.018)
mat('leather_white',(.28,.085,.024),.37);mat('grass',.039)

# Only the building and its furnishings. Ignore the landscape instance library.
for name,num in re.findall(r'NamedMaterial "([^"]+)"\s+Shape "plymesh"\s+"string filename" \[ "geometry/mesh_(\d+).ply"',open('geometry.pbrt').read()):
 j=int(num)
 if 3<=j<=27 or j==114:continue
 b.ops.wm.ply_import(filepath=os.path.abspath('geometry/mesh_'+num+'.ply'),forward_axis='NEGATIVE_Z',up_axis='Y')
 o=b.context.object;o.name=str(j)
 o.data.materials.append(mats.get(name,mats['concrete']))
 if name=='glass_architectural':o.visible_shadow=False
 if j in [52,42,43,46,47,44]:
  o.data.materials[0]=mats['concrete']
  uv=o.data.uv_layers.active or o.data.uv_layers.new()
  for l in o.data.loops:
   x,h,z=o.data.vertices[l.vertex_index].co;uv.data[l.index].uv=(x/4,z/3)
 if j==72:
  uv=o.data.uv_layers.new()
  for l in o.data.loops:
   x,h,z=o.data.vertices[l.vertex_index].co;uv.data[l.index].uv=((x-12.15)/5.61,(h-1.48)/3.01)
 if j in range(104,108):o.location=(16.9,7.72,0)
 if j in range(96,100):
  o.rotation_euler.z=1.98
  o.location=Vector((13.5,-1.6,1.5))-o.rotation_euler.to_matrix()@Vector((1.95,1.5,-.75))
 if j in range(100,104):o.location=(.3,1.19,0)
 if j==2: o.visible_shadow=False


# The area sources stand in for reflected daylight and a concealed wall washer.
def area(loc,aim,energy,width,height,color):
 b.ops.object.light_add(type='AREA',location=loc)
 a=b.context.object;a.data.shape='RECTANGLE';a.data.size=width;a.data.size_y=height;a.data.energy=energy;a.data.color=color
 a.rotation_euler=(Vector(aim)-a.location).to_track_quat('-Z','Y').to_euler()
 a.visible_glossy=False;a.visible_transmission=False;a.visible_camera=False
area((14.95,-.66,4.43),(14.95,.2,2.4),120,5.2,.12,(1,.62,.32))
area((10,-7.9,3.25),(10,-1,3),360,12,3,(.91,.92,1))
area((-2,-6,3.55),(3,-3,2.7),220,5,3,(1,.76,.5))
area((5,-7.6,4.15),(3,-3,2),340,6,2,(1,.8,.55))
pave=mats['pavet'].node_tree
relief=pave.nodes.new('ShaderNodeBump')
relief.inputs['Strength'].default_value=.35
relief.inputs['Distance'].default_value=.008
pave.links.new(tex(pave,'textures/Mies-BCN_M081bump.png').outputs[0],relief.inputs['Height'])
pave.links.new(relief.outputs[0],pave.nodes['Principled BSDF'].inputs['Normal'])
b.ops.object.camera_add()
cam=b.context.object;s.camera=cam;cam.data.lens=25
def shot(x,z,h,tx,tz,th):
 cam.location=(x,-z,h)
 cam.rotation_euler=(Vector((tx,-tz,th))-cam.location).to_track_quat('-Z','Y').to_euler()
def render(n):
 s.render.filepath=os.path.abspath(n+'.jpg')
 b.ops.render.render(write_still=True)
# Camera keys: longitudinal and lateral positions, eye height, bearing, pitch and lens
keys=[(-14,9.8,2.48,15,1.3,29),(-11,8.95,2.59,16,1.8,29),(-7,7.4,2.94,15,.2,28),(-3,6.08,3.1,9,-1,26),(.25,5.42,3.04,3,-1,24),(3,5.17,2.98,.4,-.6,23),(5.21,5.16,2.94,1,-.8,22),(7.22,5.13,2.9,9,-1.4,22),(8.8,5.28,2.84,24,-2,23),(10.7,5.54,2.76,43,-2,24),(12.4,5.65,2.69,61,-2.7,25),(13.3,5.68,2.65,72,-2.6,26)]


def place(t):
 q=t*(len(keys)-1);k=int(q);u=q-k
 a,d,e,f=[keys[min(len(keys)-1,max(0,i))] for i in range(k-1,k+3)]
 x,z,h,yaw,pitch,lens=[((1-u)**3*m+(4-6*u*u+3*u**3)*n+(1+3*u+3*u*u-3*u**3)*o+u**3*p)/6 for m,n,o,p in zip(a,d,e,f)]
 # Dip toward the reflection and turn in close before settling on both chairs.
 dip=math.sin(math.pi*t*383/164)**2 if t<164/383 else 0
 turn=math.sin(math.pi*(t*383-164)/219)**2 if t>164/383 else 0
 h-=.50*dip
 pitch+=2*dip
 yaw+=5*turn
 lens+=4*turn
 cam.data.lens=lens;r=math.radians(yaw)
 shot(x,z,h,x+math.cos(r),z-math.sin(r),h+math.tan(math.radians(pitch)))
 ripple.default_value=t*1.35
 s.view_settings.exposure=-.12+.36*math.sin(t*math.pi)**2
# Stream into a single short-GOP film. Only one intermediate is kept.
os.makedirs('public',exist_ok=True)
frames=384
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-g','6','-bf','0','-movflags','+faststart','public/court.mp4'],stdin=subprocess.PIPE)
try:
 for i in range(frames):
  place(i/(frames-1))
  render('current')
  with open('current.jpg','rb') as f:enc.stdin.write(f.read())
  if i%24==0:print('frame',i,flush=True)
finally:
 enc.stdin.close()
 if enc.wait():raise RuntimeError('encode failed')
