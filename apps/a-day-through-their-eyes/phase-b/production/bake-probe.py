import bpy, json
from pathlib import Path
R=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16)
obj=bpy.context.object;mat=bpy.data.materials.new('Bake test');mat.use_nodes=True;obj.data.materials.append(mat)
nodes=mat.node_tree.nodes;p=nodes.get('Principled BSDF');noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=80;bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.01;mat.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);mat.node_tree.links.new(bump.outputs[0],p.inputs['Normal'])
image=bpy.data.images.new('Normal bake verification',128,128);target=nodes.new('ShaderNodeTexImage');target.image=image;nodes.active=target
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=4
bpy.ops.object.bake(type='NORMAL');image.filepath_raw=str(R/'bake-normal-test.png');image.file_format='PNG';image.save();(R/'bake-result.json').write_text(json.dumps({'operator':'bpy.ops.object.bake(type=NORMAL)','width':128,'height':128,'ok':True,'scope':'Pipeline smoke test, not a claim of baked lighting in the production exterior'},indent=2))
