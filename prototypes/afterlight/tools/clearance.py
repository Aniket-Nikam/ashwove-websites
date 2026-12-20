"""Run against the saved study to find shell intersections after modifiers."""
import bpy
from mathutils.bvhtree import BVHTree
from itertools import combinations
deps = bpy.context.evaluated_depsgraph_get()
def tree(obj):
    evaluated = obj.evaluated_get(deps)
    vertices = [evaluated.matrix_world @ v.co for v in evaluated.data.vertices]
    return BVHTree.FromPolygons(vertices, [p.vertices[:] for p in evaluated.data.polygons])
parts = {o.name: tree(o) for o in bpy.context.scene.objects if o.name.startswith(('Leaf', 'Diffuser'))}
assert len(parts)==4
for a,b in combinations(parts,2):
    collisions=parts[a].overlap(parts[b])
    print(a,b,len(collisions))
    assert not collisions
