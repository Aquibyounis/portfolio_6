import bpy, traceback
from pathlib import Path
root=Path(__file__).resolve().parent
log=root/'viewport.log'
def report(msg):
    with log.open('a') as file: print(msg,file=file)
log.write_text(str((bpy.app.version_string,bpy.context.window.width,bpy.context.window.height))+'\n')
scene=bpy.context.scene
scene.name='ORBITAL | Assembly'
for obj in list(scene.objects): bpy.data.objects.remove(obj,do_unlink=True)
view=next(a for a in bpy.context.screen.areas if a.type=='VIEW_3D')
space=view.spaces.active
space.overlay.show_overlays=False
space.shading.type='SOLID'
space.shading.color_type='MATERIAL'
space.shading.show_cavity=True
space.region_3d.view_location=(0,5,0)
space.region_3d.view_distance=14
from mathutils import Vector
space.region_3d.view_rotation=Vector((-1,.55,-.52)).to_track_quat('-Z','Y')
steps=iter(['structure','crew','transit','junction','finish'])
pending=next(steps)
def construct():
    global pending
    try:
        path=root/(pending+'.py')
        if not path.exists(): return .5
        exec(compile(path.read_text(encoding='utf-8-sig'),str(path),'exec'),globals())
        bpy.context.view_layer.update()
        view.tag_redraw()
        report(pending+' '+str(len(scene.objects)))
        pending=next(steps,None)
        return 2 if pending else None
    except Exception:
        report(traceback.format_exc())
        return None
bpy.app.timers.register(construct,first_interval=1)
