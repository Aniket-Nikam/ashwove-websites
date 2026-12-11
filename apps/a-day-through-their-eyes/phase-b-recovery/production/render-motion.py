"""48 consecutive native frames per layout, one scene/rig, no generated imagery.
Bounded two-stride exterior sequence, 24 source fps. PNG masters are retained.
"""
import bpy,math,json,time,re
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
R=Path(__file__).parent;O=R.parent/'production/frames-source';O.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(R/'native-recovery.blend'))
scene=bpy.context.scene;rig=bpy.data.objects['Pip'];cam=scene.camera;scene.cycles.samples=20;scene.render.image_settings.file_format='PNG';scene.render.resolution_percentage=100;cam.data.dof.use_dof=False
originalMeshes=[o for o in rig.children if o.type=='MESH'];records=[];N=48
priorLog=R.parents[1]/'render-motion.log'
oldTimes={(v,int(i)):float(s) for v,i,s in re.findall(r'MOTION_FRAME (desktop|mobile) (\d+) ([\d.]+)',priorLog.read_text(errors='replace') if priorLog.exists() else '')}
for variant,width,height in [('desktop',768,480),('mobile',432,720)]:
 folder=O/variant;folder.mkdir(exist_ok=True);scene.render.resolution_x=width;scene.render.resolution_y=height
 for i in range(N):
  p=i/(N-1);distance=.86*p;phase=(distance/.43)%1;frame=1+64*phase;scene.frame_set(int(frame),subframe=frame-int(frame))
  y=-4.9+distance;x=-.6*math.sin((-y-1)/10*math.pi);dx=.6/10*math.pi*math.cos((-y-1)/10*math.pi);rig.location=(x,y,.05);rig.rotation_euler=(0,0,-math.atan2(dx,1))
  if variant=='desktop':cam.location=(x+2.3-.4*p,y-4.5+.25*p,1.85);cam.data.lens=38
  else:cam.location=(x+.65-.15*p,y-4.8+.2*p,1.65);cam.data.lens=45
  # Compose around the character directly, then reserve upper space for the
  # entrance by placing Pip below the optical centre. No crop hides a joint.
  target=Vector((x,y,.57));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.rotation_euler.rotate_axis('X',.12 if variant=='desktop' else .20)
  bpy.context.view_layer.update();deps=bpy.context.evaluated_depsgraph_get();points=[]
  for o in originalMeshes:
   ev=o.evaluated_get(deps)
   for corner in ev.bound_box:points.append(world_to_camera_view(scene,cam,ev.matrix_world@Vector(corner)))
  bounds={'left':min(p.x for p in points),'right':max(p.x for p in points),'bottom':min(p.y for p in points),'top':max(p.y for p in points)}
  if not (bounds['left']>0 and bounds['right']<1 and bounds['bottom']>0 and bounds['top']<1):raise RuntimeError('Character clipping '+variant+' '+str(i)+' '+str(bounds))
  file=folder/f'{i:03d}.png';scene.render.filepath=str(file)
  complete=file.exists() and file.read_bytes().endswith(b'IEND\xaeB`\x82')
  if complete:elapsed=oldTimes.get((variant,i));print('REUSED_COMPLETE_FRAME',variant,i,flush=True)
  else:
   t=time.perf_counter();bpy.ops.render.render(write_still=True);elapsed=time.perf_counter()-t
  feet={s:list(rig.matrix_world@rig.pose.bones['foot'+s].head) for s in ['L','R']}
  records.append({'variant':variant,'index':i,'progress':p,'distanceMetres':distance,'sourceFrame':frame,'renderSeconds':elapsed,'pip':list(rig.location),'boundsNDC':bounds,'feet':feet})
  (R/'motion-render-progress.json').write_text(json.dumps({'done':len(records),'total':N*2,'latest':records[-1]},indent=2));print('MOTION_FRAME',variant,i,round(elapsed,3) if elapsed is not None else 'prior duration unavailable',flush=True)
(R/'motion-render.json').write_text(json.dumps({'framesPerLayout':N,'sourceFps':24,'sourceDurationSeconds':N/24,'travelMetres':.86,'method':'Consecutive Cycles frames from one native rig and exterior; no concept images in the sequence','dof':False,'records':records},indent=2))
print('MOTION_RENDER_COMPLETE',flush=True)
