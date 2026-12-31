"""Inspect explicitly supplied local GLBs without writing to the asset tree."""
import bpy
import json
import sys
from pathlib import Path

folder = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
if not folder.is_dir():
    raise ValueError(folder)
report = {}
for path in sorted(folder.rglob("*.glb")):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if "FINISHED" not in bpy.ops.import_scene.gltf(filepath=str(path)):
        raise RuntimeError(path)
    report[str(path.relative_to(folder))] = {
        "bones": {a.name: [b.name for b in a.bones] for a in bpy.data.armatures},
        "actions_frames": {a.name: list(a.frame_range) for a in bpy.data.actions},
        "materials": list(bpy.data.materials.keys()),
        "images": {i.name: list(i.size) for i in bpy.data.images},
        "meshes": {m.name: {"vertices": len(m.vertices),
                             "triangles": len(m.loop_triangles),
                             "shapes": list(m.shape_keys.key_blocks.keys()) if m.shape_keys else []}
                   for m in bpy.data.meshes},
        "max_influences": max((len(v.groups) for m in bpy.data.meshes for v in m.vertices), default=0)
    }
print(json.dumps({"blender": bpy.app.version_string, "files": report}, indent=2))

