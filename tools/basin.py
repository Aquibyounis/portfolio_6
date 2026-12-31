"""Build the ink basin from a deterministic height field."""
import bpy
from math import cos, sin, hypot
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
vertices, faces = [], []
n = 97
for row in range(n):
    for col in range(n):
        x, y = (col-48)*.65, (row-48)*.65
        r = hypot(x,y)
        z = min(1,max(0,(r-3)/9))*(1.6*sin(x*.45+y*.16)+cos(y*.6)+.3*sin(3*x+y)+.15*cos(6*y)+.08*r)
        vertices.append((x,y,z))
        i = row*n+col
        if row and col:
            faces.append((i-n-1,i-n,i,i-1))

mesh = bpy.data.meshes.new("Basin")
mesh.from_pydata(vertices, [], faces)
obj = bpy.data.objects.new("Basin",mesh)
bpy.context.collection.objects.link(obj)
bpy.ops.wm.save_as_mainfile(filepath=str(root/"tools/basin.blend"))
bpy.ops.export_scene.gltf(filepath=str(root/"src/assets/bleach/basin.glb"),export_format="GLB")

