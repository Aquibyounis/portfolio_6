from pathlib import Path
import bpy,json,traceback
root=Path(__file__).resolve().parent
scene=bpy.context.scene
def report(msg):
    with (root/'iss-export.log').open('a') as f:print(msg,file=f)
def export():
    skin=bpy.data.collections['00 | Cutaway panels - reveal for interior']
    skin.hide_viewport=False
    saved=[]
    try:
        for o in scene.objects:
            for mod in o.modifiers:
                if mod.type=='BEVEL':
                    saved.append((mod,'segments',mod.segments))
                    mod.segments=1
            if o.type=='CURVE':
                saved.append((o.data,'bevel_resolution',o.data.bevel_resolution))
                o.data.bevel_resolution=1
        bpy.context.view_layer.update()
        code=(root/'pack_iss.py').read_text(encoding='utf-8-sig')
        exec(code,globals())
    except Exception:report(traceback.format_exc())
    finally:
        for obj,key,v in saved:setattr(obj,key,v)
        skin.hide_viewport=True
        bpy.context.view_layer.update()
        report('Done')
export()



