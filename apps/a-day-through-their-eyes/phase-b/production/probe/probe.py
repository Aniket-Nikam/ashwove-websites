import bpy, sys, json, os, platform, time
from pathlib import Path
root=Path(__file__).parent
report={'blender':bpy.app.version_string,'binary':bpy.app.binary_path,'python':sys.version,'platform':platform.platform(),'tests':[]}
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=8
scene.render.resolution_x=96;scene.render.resolution_y=96;scene.render.resolution_percentage=100
preferences=bpy.context.preferences.addons['cycles'].preferences
report['backends']=[]
for backend in ['OPTIX','CUDA','CPU']:
 try:
  if backend!='CPU':
   preferences.compute_device_type=backend;preferences.get_devices()
   for d in preferences.devices:d.use=d.type!='CPU'
   devices=[{'name':d.name,'type':d.type,'use':d.use} for d in preferences.devices]
  else:devices=[]
  report['backends'].append({'backend':backend,'devices':devices})
 except Exception as e:report['backends'].append({'backend':backend,'error':str(e)})
bpy.ops.mesh.primitive_monkey_add(location=(0,0,1));subject=bpy.context.object
subject.rotation_euler[2]=0;subject.keyframe_insert('rotation_euler',frame=1);subject.rotation_euler[2]=.3;subject.keyframe_insert('rotation_euler',frame=2)
bpy.ops.mesh.primitive_plane_add(size=20)
bpy.ops.object.light_add(type='AREA',location=(0,-3,6));bpy.context.object.data.energy=700;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=4
bpy.ops.object.camera_add(location=(4,-6,3));cam=bpy.context.object
from mathutils import Vector
cam.rotation_euler=(Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler();scene.camera=cam;scene.world=bpy.data.worlds.new('Test world');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.3,.3,.3,1)
for backend in ['OPTIX','CUDA','CPU']:
 try:
  if backend!='CPU':
   preferences.compute_device_type=backend;preferences.get_devices()
   for d in preferences.devices:d.use=d.type!='CPU'
   if not any(d.use for d in preferences.devices):continue
  scene.cycles.device='CPU' if backend=='CPU' else 'GPU'
  scene.frame_set(1);scene.render.filepath=str(root/f'probe-{backend}.png');t=time.time();bpy.ops.render.render(write_still=True)
  report['tests'].append({'backend':backend,'renderSeconds':time.time()-t,'ok':True});report['selectedBackend']=backend;break
 except Exception as e:report['tests'].append({'backend':backend,'ok':False,'error':str(e)})
scene.frame_set(2);scene.render.filepath=str(root/'probe-frame2.png');bpy.ops.render.render(write_still=True)
scene.frame_start=1;scene.frame_end=2
bpy.ops.export_scene.gltf(filepath=str(root/'probe.glb'),export_format='GLB',export_animations=True)
report['glbBytes']=(root/'probe.glb').stat().st_size
bpy.ops.wm.save_as_mainfile(filepath=str(root/'probe.blend'))
(root/'environment.json').write_text(json.dumps(report,indent=2))
print('DAY_EYES_ENVIRONMENT',json.dumps(report))
