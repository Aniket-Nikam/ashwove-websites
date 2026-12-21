import bpy,os
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('scratch/1.glb'))
obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
def bounds(o):
 p=[o.matrix_world@Vector(c) for c in o.bound_box]
 return [Vector(map(f,zip(*p))) for f in (min,max)]
def describe():
 with open('scratch/bounds.txt','w') as file:
  for i,o in enumerate(obs):
   a,b=bounds(o)
   print(i,o.name.split('_')[0],o.active_material.name,*[round(x,3) for x in [*(a+b)/2,*(b-a)]],file=file)
describe()
print([(im.name,list(im.size)) for im in bpy.data.images])
groups={}
for i,o in enumerate(obs):
 m=o.matrix_world.copy()
 o.parent=None
 o.matrix_world=Matrix.Identity(4)
 o.data.transform(m)
 k=next((name for name,ids in dict(lens=[351],ring=[353],shell=[352],paint=[388,4,0],seat=[387],front=[298,299,361,6,7,*range(10,152)],rear=[302,360,363,*range(152,296)],fork=[357],pipe=[393],drive=[380,381],fin=[*range(310,346),349,350],case=[383],clock=[354,398]).items() if i in ids),'base')
 groups.setdefault(k,[]).append(o)
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
for k,items in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in items:o.select_set(True)
 bpy.context.view_layer.objects.active=items[0]
 if len(items)>1:bpy.ops.object.join()
 items[0].name=k
for im in bpy.data.images:
 if im.size[0]>512:im.scale(512,im.size[1]//2)
 im.pack()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Machine.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('scratch/source.glb'),export_image_format='JPEG',export_jpeg_quality=88)
