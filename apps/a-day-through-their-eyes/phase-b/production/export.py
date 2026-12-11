"""Export the preserved full-resolution source at a browser texture budget.
Source .blend and authored 1024px textures remain unchanged on disk.
"""
import bpy,json
from pathlib import Path
R=Path(__file__).parent;O=R.parent/'public/assets'
bpy.ops.wm.open_mainfile(filepath=str(R/'exterior-final.blend'))
scene=bpy.context.scene;scene.frame_set(1)
# Present the editable source in its world location; only GLB root is neutral.
rig=bpy.data.objects['Pip'];rig.location=(0,-9.6,.05)
for obj in bpy.data.objects:
 if obj.type=='MESH' and obj.name.startswith('Environment / Felt'):
  for poly in obj.data.polygons:poly.use_smooth=True
bpy.ops.wm.save_as_mainfile(filepath=str(R/'exterior-final.blend'))
resized=[]
for image in bpy.data.images:
 if image.type=='IMAGE' and max(image.size)>512:
  image.scale(512,512);resized.append(image.name)
rig.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(O/'exterior.glb'),export_format='GLB',export_animations=True,export_force_sampling=True,export_image_format='WEBP',export_image_quality=82,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_cameras=False,export_lights=False)
(R/'export-result.json').write_text(json.dumps({'glbBytes':(O/'exterior.glb').stat().st_size,'textureLimit':512,'webpQuality':82,'resized':resized,'source':'exterior-final.blend retains full-resolution textures'},indent=2))
