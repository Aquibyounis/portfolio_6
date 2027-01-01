import bpy,ast,bmesh,traceback
from pathlib import Path
from mathutils import Vector
from math import pi,sin,cos
root=Path(__file__).resolve().parent
scene=bpy.context.scene
view=next(a for a in bpy.context.screen.areas if a.type=='VIEW_3D')
space=view.spaces.active
skin=bpy.data.collections['00 | Cutaway panels - reveal for interior']
white,silver,dark,blue,green,fabric=[bpy.data.materials[n] for n in ['Ceramic enamel','Brushed titanium','Graphite seals','Anodised blue','Status','Quilted flight nylon']]
for name in ['structure','crew','transit']:
    tree=ast.parse((root/(name+'.py')).read_text(encoding='utf-8-sig'))
    tree.body=[n for n in tree.body if isinstance(n,ast.FunctionDef)]
    exec(compile(tree,name,'exec'))
log=root/'iss.log'
log.write_text(bpy.app.version_string+'\n')
code=(root/'construct.py').read_text(encoding='utf-8-sig')
exec(code[code.index('def report'):code.index('log.write_text')])
lamp=bpy.data.materials['Opal diffuser']
steps=iter(['spine','labs','fitout','iss_export'])
exec(code[code.index('pending=next'):].replace('        return None','        return None'))


