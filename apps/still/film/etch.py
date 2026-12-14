"""Additional studies using the same model, staging directory and lens as render.py."""
from pathlib import Path
source=Path(__file__).with_name('render.py').read_text(encoding='utf-8-sig')
exec(source.split('# Stream into')[0])
s.render.resolution_x=2688
s.render.resolution_y=1512
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.use_persistent_data=False
s.cycles.samples=8
def save(n):
 s.render.filepath=os.path.abspath(n+'.png')
 b.ops.render.render(write_still=True)
place(1)
if not Path('sample.png').exists(): save('sample')
s.cycles.samples=1
s.cycles.use_denoising=False
s.render.use_freestyle=True
layer=s.view_layers[0]
fs=layer.freestyle_settings
ls=fs.linesets[0] if len(fs.linesets) else fs.linesets.new("Edges")
ls.select_crease=True
ls.select_border=True
ls.select_silhouette=True
if not ls.linestyle:ls.linestyle=b.data.linestyles.new('Graphite')
ls.linestyle.thickness=1.7
ls.linestyle.color=(0.01,0.012,0.015)
s.view_settings.view_transform='Standard'
s.view_settings.look='None'
s.render.film_transparent=True
m=b.data.materials.new('Sheet')
m.use_nodes=True
tree=m.node_tree
white=tree.nodes.new('ShaderNodeEmission')
white.inputs[1].default_value=2
tree.links.new(white.outputs[0],tree.nodes['Material Output'].inputs[0])
layer.material_override=m
s.world=b.data.worlds.new('Background')
s.world.color=(2,2,2)
for obj in s.objects:
 if obj.type=='MESH' and obj.data.materials[0].name in ['glass_architectural']:obj.hide_render=True
for i in [0,383,164]:
 place(i/383)
 s.view_settings.exposure=0
 save('line'+str(i))
