"""Colour-managed surface pass on the preserved refined source.

PNG files below contain sRGB bytes, written explicitly; normal maps contain
linear data. The earlier generated-image path accidentally encoded linear RGB
as sRGB. This pass also adds a textile ground and original curl/stitch geometry.
Run after build.py and refine.py; never edits approved Phase A references.
"""
import bpy, math, random, json, struct, zlib, shutil
import numpy as np
from pathlib import Path
from mathutils import Vector
R=Path(__file__).parent; O=R.parent/'public/assets'; S=R/'surfaces'; S.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(R/'exterior-refined.blend'))
scene=bpy.context.scene; rig=bpy.data.objects['Pip']; random.seed(42)
E=R.parent/'evidence/revision-3-offline'; E.mkdir(parents=True,exist_ok=True)
for f in O.glob('production-*.png'):
 if not (E/f.name).exists():shutil.copy2(f,E/f.name)

def png(path,rgb):
 rgb=np.uint8(np.clip(rgb,0,1)*255);h,w,_=rgb.shape
 def chunk(t,data):return struct.pack('>I',len(data))+t+data+struct.pack('>I',zlib.crc32(t+data)&0xffffffff)
 data=b''.join(b'\0'+row.tobytes() for row in rgb)
 path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(data,9))+chunk(b'IEND',b''))

def surface(name,hexcode,kind='felt',size=1024):
 mat=bpy.data.materials[name];nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get('Principled BSDF')
 y,x=np.mgrid[0:size,0:size]/size;rng=np.random.default_rng(29)
 noise=rng.normal(0,1,(size,size));macro=np.sin(x*17+np.sin(y*23))*np.cos(y*19+x*4)
 if kind=='felt':
  fibres=np.sin(x*720+np.sin(y*96)*2)*np.sin(y*650+x*37)
  height=.025*noise+.025*fibres+.009*macro;shade=1+.08*macro+.085*noise+.055*fibres
 elif kind=='knit':
  fibre=np.cos(x*190+np.sin(y*160)*1.4)*np.cos(y*160)
  height=.022*noise+.06*fibre;shade=1+.07*noise+.12*fibre
 elif kind=='ground':
  height=.06*noise+.08*macro;shade=1+.07*noise+.18*macro
 else:height=.018*noise+.008*macro;shade=1+.025*noise+.045*macro
 rgb=np.array([int(hexcode[i:i+2],16)/255 for i in (1,3,5)])
 pixels=shade[:,:,None]*rgb
 if kind=='ground':
  field=(.5+.5*np.sin(x*32+np.sin(y*19)*2)*np.cos(y*23))[:,:,None]
  pixels=shade[:,:,None]*(field*np.array([.41,.43,.29])+(1-field)*np.array([.57,.50,.34]))
 path=S/(name+'-srgb.png');png(path,pixels);image=bpy.data.images.load(str(path),check_existing=False);image.pack();tex=nodes.new('ShaderNodeTexImage');tex.image=image;links.new(tex.outputs['Color'],p.inputs['Base Color'])
 dy,dx=np.gradient(height);norm=np.stack([-dx*3,-dy*3,np.ones_like(dx)],2);norm/=np.linalg.norm(norm,axis=2)[:,:,None]
 path=S/(name+'-normal.png');png(path,norm*.5+.5);image=bpy.data.images.load(str(path),check_existing=False);image.colorspace_settings.name='Non-Color';image.pack();n=nodes.new('ShaderNodeTexImage');n.image=image;normal=nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=1;links.new(n.outputs['Color'],normal.inputs['Color']);links.new(normal.outputs[0],p.inputs['Normal'])
 p.inputs['Roughness'].default_value=.95
 if kind in ['felt','knit']:p.inputs['Sheen Weight'].default_value=.4

for name,colour,kind in [
 ('Ochre-wool','#B7832E','felt'),('Olive-cap','#626C4A','felt'),('Oatmeal-knit','#B8AA8E','knit'),
 ('Terracotta-cloth','#965E43','felt'),('Brown-boots','#49382A','felt'),('Dark-felt-hair','#342B22','felt'),
 ('Warm-clay-skin','#AD7B50','clay'),('Terracotta-paint','#A35E42','clay'),('Worn-roof-tile','#B97650','clay'),
 ('Felt-olive','#727B52','felt'),('Felt-shadow','#546143','felt'),('Sage-leaves','#687554','felt'),
 ('Path-stone','#B4A18A','clay'),('Dried-ochre-flowers','#C2974E','clay'),('Clay-earth','#877856','ground')]:surface(name,colour,kind)

# The raised entrance infill originally had no UVs. Explicit planar mapping
# avoids the glTF texCoord=-1 fallback on this visible plywood surface.
for o in bpy.data.objects:
 if o.type!='MESH':continue
 if not o.data.uv_layers:
  uv=o.data.uv_layers.new(name='Surface mapping')
  for poly in o.data.polygons:
   for li in poly.loop_indices:
    v=o.data.vertices[o.data.loops[li].vertex_index].co;uv.data[li].uv=(v.x*.3,v.z*.3)

def curve(name,points,radius,material,bone):
 for selected in bpy.context.selected_objects:selected.select_set(False)
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=radius;c.bevel_resolution=1;c.resolution_u=8
 s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,co in zip(s.points,points):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(bpy.data.materials[material]);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.parent=rig;g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');m=o.modifiers.new('Original skeletal binding','ARMATURE');m.object=rig;o.select_set(False)
 return o

rig.location=(0,0,0);scene.frame_set(1)
# Small irregular felt curls follow one consistent scalp, not separate frame art.
for i in range(220):
 a=random.uniform(-math.pi,math.pi);z=random.uniform(.817,.870);rr=math.sqrt(max(0,1-((z-.77)/.15)**2));x=.147*math.cos(a)*rr;y=.012+.121*math.sin(a)*rr
 points=[]
 for j in range(10):
  t=j/9*math.tau;points.append((x+.004*math.cos(t),y+.004*math.sin(t),z+j*.00065))
 curve('Original felt hair curl',points,.0007,'Dark-felt-hair','head')
# Subtle seam stitches on the coat hem and pocket edges retain their bone binding.
for i in range(45):
 a=math.pi+i/44*math.pi;co=(.194*math.cos(a),-.113*math.sin(a),.335)
 curve('Coat hem stitch',[co,(co[0]+.002,co[1],co[2]+.0028)],.0005,'Oatmeal-knit','body')

for o in bpy.context.selected_objects:o.select_set(False)
for name in ['Dark-felt-hair','Oatmeal-knit']:
 group=[o for o in bpy.data.objects if o.parent==rig and o.type=='MESH' and o.data.materials and o.data.materials[0].name==name]
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();group[0].select_set(False)

scene.cycles.samples=64;scene.view_settings.exposure=.25;rig.location=(0,-9.6,.05)
bpy.ops.wm.save_as_mainfile(filepath=str(R/'exterior-final.blend'))
cam=scene.camera;rig.location=(0,-9.6,.05)
def render(name,pos,target,width=1440,height=900,lens=42):
 cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.filepath=str(O/name);bpy.ops.render.render(write_still=True)
render('production-establish.png',(12,-18,9),(0,-2,1.1));render('production-notice.png',(2,-12,3),(0,-3,1));render('production-pip.png',(1.1,-7.6,1.1),(0,-9.6,.55),900,1100,65);render('production-side.png',(-12,-14,7),(0,-2,1))
rig.location=(0,0,0);scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(O/'exterior.glb'),export_format='GLB',export_animations=True,export_force_sampling=True,export_image_format='WEBP',export_image_quality=85,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_cameras=False,export_lights=False)
(R/'finish-result.json').write_text(json.dumps({'glbBytes':(O/'exterior.glb').stat().st_size,'surfaceEncoding':'Explicit sRGB PNG / non-colour normal PNG','status':'Artistic acceptance pending; material correction is not full fidelity'},indent=2))
print('SURFACE_PASS_COMPLETE',flush=True)
