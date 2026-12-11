"""Revision 2: surface/lighting/foliage refinement and a measured planted-foot rig.
Run after build.py. Keeps the original candidate renders under evidence/revision-1.
"""
import bpy, math, json, random, time, shutil
import numpy as np
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion
R=Path(__file__).parent;O=R.parent/'public/assets';E=R.parent/'evidence/revision-1';E.mkdir(parents=True,exist_ok=True)
for name in ['production-establish.png','production-notice.png','production-pip.png']:
 if (O/name).exists() and not (E/name).exists():shutil.copy2(O/name,E/name)
bpy.ops.wm.open_mainfile(filepath=str(R/'prebatch-source.blend'))
random.seed(123);rig=bpy.data.objects['Pip'];scene=bpy.context.scene
for name in ['production-establish.png','production-notice.png','production-pip.png']:
 target=R.parent/'evidence/revision-2'/name;target.parent.mkdir(parents=True,exist_ok=True)
 if (O/name).exists() and not target.exists():shutil.copy2(O/name,target)
# A single continuous tailored sleeve/leg crosses each joint. Separate shrinking
# capped segments created unacceptable gaps in revision 2 and are discarded here.
for o in list(bpy.data.objects):
 if o.parent==rig and any(o.name.startswith(s) for s in ['Tailored sleeve','Wool trousers','Rounded boot','Distinct boot']):bpy.data.objects.remove(o,do_unlink=True)
def garment(name,x,rings,mat,upper,lower=None,joint=.22):
 vs=[];fs=[];N=24
 for z,rx,ry,cy in rings:
  for j in range(N):a=j/N*math.tau;vs.append((x+rx*math.cos(a),cy+ry*math.sin(a),z))
 for k in range(len(rings)-1):
  for j in range(N):a=k*N+j;b=k*N+(j+1)%N;fs.append((a,b,b+N,a+N))
 fs+=[tuple(reversed(range(N))),tuple(range((len(rings)-1)*N,len(rings)*N))]
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);m.materials.append(mat);o.parent=rig
 g=o.vertex_groups.new(name=upper);h=o.vertex_groups.new(name=lower) if lower else None
 for i,v in enumerate(vs):
  weight=max(0,min(1,(v[2]-joint+.04)/.08)) if lower else 1
  if weight:g.add([i],weight,'REPLACE')
  if h and weight<1:h.add([i],1-weight,'REPLACE')
 uv=m.uv_layers.new()
 for poly in m.polygons:
  poly.use_smooth=True
  for li in poly.loop_indices:vi=m.loops[li].vertex_index;uv.data[li].uv=(vi%N/N,vi//N/(len(rings)-1))
 sub=o.modifiers.new('Tailored continuous silhouette','SUBSURF');sub.levels=2
 arm=o.modifiers.new('Pip skeletal deformation','ARMATURE');arm.object=rig
 return o
for side,x in [('L',-.105),('R',.105)]:
 garment('Continuous wool trouser',x,[(.085,.052,.048,0),(.095,.056,.05,0),(.19,.060,.055,0),(.22,.063,.058,0),(.26,.067,.06,0),(.38,.072,.063,0),(.39,.070,.061,0)],bpy.data.materials['Oatmeal-knit'],'thigh'+side,'shin'+side,.22)
 garment('Continuous coat sleeve',-.20 if side=='L' else .20,[(.325,.047,.043,0),(.34,.052,.046,0),(.43,.056,.05,0),(.46,.058,.052,0),(.57,.063,.055,0),(.61,.050,.046,0),(.63,.025,.025,0)],bpy.data.materials['Ochre-wool'],'arm'+side,'forearm'+side,.45)
 garment('Sculpted rounded boot',x,[(.012,.064,.112,.04),(.025,.071,.122,.04),(.055,.073,.12,.045),(.09,.065,.10,.035),(.135,.047,.055,0),(.145,.044,.05,0)],bpy.data.materials['Brown-boots'],'foot'+side)
# Project the entrance assembly ahead of the front roof edge: the round window
# and layered arch must not be bisected by roof shingles in any camera view.
for o in bpy.data.objects:
 if o.name.startswith(('Door backing','Door vertical plank','Portal jamb','Bent plywood arch','Round upper glass','Round window','Handworn door knob')):o.location.y-=.7
vs=[(-1.15,-.82,0),(1.15,-.82,0)]+[(math.cos(a)*1.15,-.82,2.50+math.sin(a)*1.15) for a in np.linspace(0,math.pi,32)]+[(-1.15,-.82,0)]
m=bpy.data.meshes.new('Canonical raised birch portal');m.from_pydata(vs,[],[tuple(range(len(vs)))]);m.update();portal=bpy.data.objects.new('Canonical raised birch portal',m);bpy.context.collection.objects.link(portal);m.materials.append(bpy.data.materials['Birch-grain'])
for o in bpy.data.objects:
 if o.name.startswith('Crafted felt canopy'):
  for poly in o.data.polygons:poly.use_smooth=True
# Soften actual garments and footwear rather than smoothing a primitive silhouette.
for o in list(bpy.data.objects):
 if o.type!='MESH':continue
 is_pip=o.parent==rig
 if is_pip and any(s in o.name for s in ['Tailored','Wool trousers','Rounded boot','Distinct boot','Soft cap','Rounded fabric','Backpack flap','Coat patch','Scarf hanging']):
  bpy.context.view_layer.objects.active=o;m=o.modifiers.new('Tailored soft silhouette','SUBSURF');m.levels=2
  # Move the subdivision before skeletal deformation.
  while list(o.modifiers).index(m)>0:bpy.ops.object.modifier_move_up(modifier=m.name)
  bpy.ops.object.modifier_apply(modifier=m.name)
 for poly in o.data.polygons:poly.use_smooth=is_pip or poly.area<.045
# Real tangent normal textures survive the GLB boundary; no unsupported procedural-only bump.
for mat in bpy.data.materials:
 if not mat.use_nodes:continue
 nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get('Principled BSDF')
 tex=next((n for n in nodes if n.type=='TEX_IMAGE'),None)
 if not tex:continue
 image=tex.image;w,h=image.size;data=np.array(image.pixels[:],dtype=np.float32).reshape(h,w,4)
 if 'Birch' in mat.name or 'Fresh' in mat.name:data[:,:,:3]*=np.array([1.3,1.38,1.55])
 if 'Felt' in mat.name:data[:,:,:3]*=1.35
 data[:,:,:3]=np.clip(data[:,:,:3],0,1);image.pixels.foreach_set(data.ravel());image.filepath_raw=str(O/(image.name+'.png'));image.file_format='PNG';image.save();image.pack()
 lum=data[:,:,:3].mean(axis=2);dy,dx=np.gradient(lum);strength=3.0 if 'grain' in mat.name else 2.0
 normal=np.stack([-dx*strength,-dy*strength,np.ones_like(lum)],axis=2);normal/=np.linalg.norm(normal,axis=2)[:,:,None];pixels=np.ones_like(data);pixels[:,:,:3]=normal*.5+.5
 nm=bpy.data.images.new(mat.name+'-normal',w,h);nm.colorspace_settings.name='Non-Color';nm.pixels.foreach_set(pixels.ravel());nm.filepath_raw=str(O/(nm.name+'.png'));nm.file_format='PNG';nm.save();nm.pack()
 n=nodes.new('ShaderNodeTexImage');n.image=nm;normalnode=nodes.new('ShaderNodeNormalMap');normalnode.inputs['Strength'].default_value=.7;links.new(n.outputs['Color'],normalnode.inputs['Color']);links.new(normalnode.outputs[0],p.inputs['Normal'])
 p.inputs['Roughness'].default_value=.9

# Real scanned plywood maps, verified CC0. Assets are cached locally; no runtime API.
for mat in bpy.data.materials:
 if mat.name in ['Birch-grain','Fresh-endgrain','Weathered-wood']:
  nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get('Principled BSDF')
  tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(O/'cc0-plywood-diffuse.jpg'),check_existing=True);tex.image.pack();links.new(tex.outputs['Color'],p.inputs['Base Color'])
  norm=nodes.new('ShaderNodeTexImage');norm.image=bpy.data.images.load(str(O/'cc0-plywood-normal.jpg'),check_existing=True);norm.image.colorspace_settings.name='Non-Color';norm.image.pack();n=nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.35;links.new(norm.outputs['Color'],n.inputs['Color']);links.new(n.outputs[0],p.inputs['Normal'])

# Layered folded leaves give the canopy and ground actual handmade edges.
vs=[];fs=[]
def leaf(pos,angle,length,width,tilt):
 base=len(vs);local=[(0,0,0),(-width*.45,length*.25,0),(-width*.5,length*.60,0),(0,length,0),(width*.5,length*.60,0),(width*.45,length*.25,0),(0,length*.48,width*.22)]
 for x,y,z in local:
  yy=y*math.cos(tilt)-z*math.sin(tilt);zz=y*math.sin(tilt)+z*math.cos(tilt);vs.append((pos[0]+x*math.cos(angle)-yy*math.sin(angle),pos[1]+x*math.sin(angle)+yy*math.cos(angle),pos[2]+zz))
 for j in range(6):fs.append((base+j,base+(j+1)%6,base+6))
for o in list(bpy.data.objects):
 if o.name.startswith('Crafted felt canopy'):
  for i in range(70):
   a=random.random()*math.tau;z=random.uniform(-.8,.9);r=math.sqrt(1-z*z);dims=o.dimensions*.51;pos=o.location+Vector((math.cos(a)*r*dims.x,math.sin(a)*r*dims.y,z*dims.z));leaf(pos,random.random()*math.tau,random.uniform(.14,.24),.08,random.uniform(.1,1.2))
for i in range(1500):
 x=random.uniform(-8.8,8.8);y=random.uniform(-11.5,7.8)
 if abs(x)<1.2 or (abs(x)<5.8 and y>-.5):continue
 for j in range(3):leaf((x,y,.015),random.random()*math.tau,random.uniform(.10,.27),random.uniform(.025,.055),random.uniform(.5,1.4))
m=bpy.data.meshes.new('Original folded foliage');m.from_pydata(vs,[],fs);m.update();fol=bpy.data.objects.new('Original folded foliage',m);bpy.context.collection.objects.link(fol);m.materials.append(bpy.data.materials['Sage-leaves']);uv=m.uv_layers.new()
for poly in m.polygons:
 for li in poly.loop_indices:uv.data[li].uv=(m.loops[li].vertex_index%7/6,.5)

# Refine bone lengths, then solve each foot in one canonical local Y/Z plane.
bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
for side,x in [('L',-.105),('R',.105)]:
 rig.data.edit_bones['thigh'+side].head=(x,0,.38);rig.data.edit_bones['thigh'+side].tail=(x,0,.22)
 rig.data.edit_bones['shin'+side].head=(x,0,.22);rig.data.edit_bones['shin'+side].tail=(x,0,.06)
 rig.data.edit_bones['foot'+side].head=(x,0,.06);rig.data.edit_bones['foot'+side].tail=(x,.10,.025)
bpy.ops.object.mode_set(mode='OBJECT');rig.select_set(False)
rig.animation_data_clear();walk=bpy.data.actions.new('PipWalkPlanted');rig.animation_data_create();rig.animation_data.action=walk
samples=[]
def setbone(name,head,tail):
 b=rig.pose.bones[name];b.rotation_mode='QUATERNION';delta=tail-head;angle=math.atan2(delta.y,-delta.z);q=Quaternion((1,0,0),angle)@b.bone.matrix_local.to_quaternion();b.matrix=Matrix.Translation(head)@q.to_matrix().to_4x4();bpy.context.view_layer.update()
for frame in range(1,66):
 phase=(frame-1)/64;scene.frame_set(frame)
 root=rig.pose.bones['root'];root.location=root.bone.matrix_local.to_3x3().inverted()@Vector((0,0,-.045+.003*math.cos(phase*math.tau*2)));root.keyframe_insert('location',frame=frame);bpy.context.view_layer.update()
 for side,x,offset in [('L',-.105,0),('R',.105,.5)]:
  u=(phase+offset)%1;stance=u<.6
  if stance:y=.129-u/.6*.258;z=.06
  else:v=(u-.6)/.4;y=-.129+.258*(v*v*(3-2*v));z=.06+.105*math.sin(math.pi*v)
  hip=rig.pose.bones['thigh'+side].head.copy();ankle=Vector((x,y,z));delta=ankle-hip;d=delta.length;unit=delta/d;perp=Vector((0,-unit.z,unit.y));a=math.acos(max(-1,min(1,d/.32)));knee=hip+unit*(.16*math.cos(a))+perp*(.16*math.sin(a))
  setbone('thigh'+side,hip,knee);setbone('shin'+side,knee,ankle)
  foot=rig.pose.bones['foot'+side];foot.rotation_mode='QUATERNION';foot.matrix=Matrix.Translation(ankle)@foot.bone.matrix_local.to_quaternion().to_matrix().to_4x4();bpy.context.view_layer.update()
  actual=foot.head.copy();samples.append({'frame':frame,'side':side,'stance':stance,'target':list(ankle),'actual':list(actual),'error':(actual-ankle).length,'worldForwardWithRootTravel':float(actual.y+phase*.43)})
  for name in ['thigh'+side,'shin'+side,'foot'+side]:
   b=rig.pose.bones[name]
   for prop in ['location','rotation_quaternion','scale']:b.keyframe_insert(prop,frame=frame)
  arm=rig.pose.bones['arm'+side];arm.rotation_mode='XYZ';arm.rotation_euler.x=-.2*math.sin((phase+offset)*math.tau);arm.keyframe_insert('rotation_euler',frame=frame)
scene.frame_start=1;scene.frame_end=65;scene.render.fps=30;scene.frame_set(1)
track=rig.animation_data.nla_tracks.new();strip=track.strips.new('PipWalkPlanted',1,walk)
idle=bpy.data.actions.new('PipIdle');rig.animation_data.action=idle
for frame in [1,31,61]:
 b=rig.pose.bones['head'];b.rotation_mode='XYZ';b.rotation_euler=(0,0,.018 if frame==31 else 0);b.keyframe_insert('rotation_euler',frame=frame)
rig.animation_data.action=walk;track.mute=True
(R/'foot-contact.json').write_text(json.dumps({'samples':samples,'maxTargetError':max(s['error'] for s in samples),'strideMetres':.43,'note':'World forward includes uniform root travel; inspect stance segments separately across phase wrap.'},indent=2))

# Actual tiny felt fibres, bound to the same character bones. These supply edge
# softness rather than relying on a procedural shader that disappears in export.
for prefix,bone,count in [('Tailored coat','body',3000),('Soft cap crown','head',2200)]:
 source=next((o for o in bpy.data.objects if o.name.startswith(prefix)),None)
 if not source:continue
 source.data.calc_loop_triangles();tris=list(source.data.loop_triangles);weights=[max(t.area,1e-9) for t in tris];fv=[];ff=[]
 for tri in random.choices(tris,weights=weights,k=count):
  a,b,c=[source.data.vertices[i].co.copy() for i in tri.vertices];u=random.random();v=random.random()
  if u+v>1:u=1-u;v=1-v
  point=source.matrix_world@(a+(b-a)*u+(c-a)*v);normal=tri.normal.normalized();tangent=normal.cross(Vector((.2,.7,.3))).normalized();length=random.uniform(.0008,.0025);width=.00022;base=len(fv)
  fv.extend([tuple(point+tangent*width),tuple(point-tangent*width),tuple(point+normal*length+tangent*length*.3)]);ff.append((base,base+1,base+2))
 fm=bpy.data.meshes.new('Original felt fibres');fm.from_pydata(fv,[],ff);fm.update();f=bpy.data.objects.new('Pip felt fibres '+bone,fm);bpy.context.collection.objects.link(f);fm.materials.append(source.data.materials[0]);f.parent=rig;group=f.vertex_groups.new(name=bone);group.add(list(range(len(fv))),1,'REPLACE');mod=f.modifiers.new('Fibre skeletal binding','ARMATURE');mod.object=rig

# Bake only silhouette modifiers, then merge compatible skinned meshes by
# material while retaining named bone groups and the armature modifier.
for o in list(bpy.data.objects):
 if o.parent==rig and o.type=='MESH':
  bpy.context.view_layer.objects.active=o
  for mod in list(o.modifiers):
   if mod.type=='SUBSURF':bpy.ops.object.modifier_apply(modifier=mod.name)
for o in bpy.context.selected_objects:o.select_set(False)
for mat in list(bpy.data.materials):
 group=[o for o in bpy.data.objects if o.parent==rig and o.type=='MESH' and o.data.materials and o.data.materials[0]==mat]
 if len(group)<2:continue
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();group[0].name='Pip / '+mat.name;group[0].select_set(False)

# Batch non-character mesh objects once by material.
all_static=[o for o in bpy.data.objects if o.type=='MESH' and o.parent!=rig]
for o in bpy.context.selected_objects:o.select_set(False)
for mat in list(bpy.data.materials):
 group=[o for o in all_static if o.data.materials and o.data.materials[0]==mat]
 if not group:continue
 all_static=[o for o in all_static if o not in group]
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();group[0].name='Environment / '+mat.name;group[0].select_set(False)

scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=True;prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
scene.cycles.device='GPU';scene.world=bpy.data.worlds.new('Warm paper sky');scene.world.use_nodes=True;bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.75,.79,.84,1);bg.inputs[1].default_value=.8
bpy.ops.object.light_add(type='AREA',location=(-7,-10,11));bpy.context.object.data.energy=2300;bpy.context.object.data.size=8;bpy.context.object.data.color=(1,.86,.68)
bpy.ops.object.light_add(type='AREA',location=(6,-5,7));bpy.context.object.data.energy=900;bpy.context.object.data.size=6
bpy.ops.object.light_add(type='SUN');bpy.context.object.rotation_euler=(math.radians(25),math.radians(-30),math.radians(-35));bpy.context.object.data.energy=3.0;bpy.context.object.data.angle=.18;bpy.context.object.data.color=(1,.9,.75)
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.lens=42;scene.camera=cam
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=.75;scene.render.image_settings.file_format='PNG';scene.render.resolution_percentage=100
rig.location=(0,-9.6,.05)
def render(name,pos,target,width=1440,height=900,lens=42):
 cam.location=pos;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.filepath=str(O/name);bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(R/'exterior-refined.blend'))
render('production-establish.png',(12,-18,9),(0,-2,1.1));render('production-notice.png',(2,-12,3),(0,-3,1));render('production-pip.png',(1.1,-7.6,1.1),(0,-9.6,.55),900,1100,65)
render('production-side.png',(-12,-14,7),(0,-2,1))
rig.location=(0,0,0);scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=str(O/'exterior.glb'),export_format='GLB',export_animations=True,export_force_sampling=True,export_image_format='WEBP',export_image_quality=85,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_cameras=False,export_lights=False)
print('REFINEMENT_COMPLETE',flush=True)
