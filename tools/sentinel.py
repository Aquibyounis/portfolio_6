# Original segmented rig, Z up, facing -Y. Run in a fresh background session.
import bpy as b
from mathutils import Vector
from math import radians
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
root=Path(__file__).resolve().parents[1]
b.ops.object.armature_add(enter_editmode=True)
rig=b.context.object
rig.name="Sentinel"
bones=rig.data.edit_bones
base=bones[0]
base.name="Root"
base.tail.z=1
def joint(name,parent,a,z):
    bone=bones.new(name)
    bone.head=a
    bone.tail=z
    bone.parent=bones[parent]
joint("Spine","Root",(0,0,1),(0,0,1.65))
joint("Head","Spine",(0,0,1.65),(0,0,2))
joint("Sash","Spine",(.17,.06,1.1),(.55,.1,1))
for s in [-1,1]:
    joint("Arm"+str(s),"Spine",(.28*s,0,1.55),(.4*s,-.1,.94))
    joint("Leg"+str(s),"Root",(.15*s,0,1),(.28*s,0,.08))
b.ops.object.mode_set(mode="OBJECT")
def mat(name,c,metal=0):
    m=b.data.materials.new(name)
    m.diffuse_color=(*c,1)
    m.use_nodes=True
    surface=m.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value=(*c,1)
    surface.inputs["Metallic"].default_value=metal
    surface.inputs["Roughness"].default_value=.54
    m.metallic=metal
    m.roughness=.54
    return m
ink=mat("Obsidian",(.018,.022,.034))
blue=mat("Slate",(.055,.075,.105))
ruby=mat("Vermilion",(.76,.016,.014))
brass=mat("Brass",(.95,.51,.16),.55)
silver=mat("Steel",(.78,.84,.97),.45)
parts=[]
def piece(bone,p,r,m,top=1,angle=0,n=12):
    b.ops.mesh.primitive_cone_add(vertices=n,radius1=1,radius2=top,depth=2,location=p)
    obj=b.context.object
    obj.scale=r
    obj.rotation_euler.y=radians(angle)
    obj.data.materials.append(m)
    obj.vertex_groups.new(name=bone).add(list(range(len(obj.data.vertices))),1,"REPLACE")
    parts.append(obj)
piece("Spine",(0,0,1.32),(.202,.148,.285),blue,1.55)
for s in [-1,1]:
    leg="Leg"+str(s)
    arm="Arm"+str(s)
    piece(leg,(s*.29,-.04,.07),(.11,.19,.07),ink,.8)
    piece(leg,(s*.228,0,.52),(.171,.163,.4),ink,.7,-s*9)
    piece(leg,(s*.195,0,.675),(.248,.225,.39),blue,.52,-s*12,16)
    piece("Spine",(s*.105,-.2,1.39),(.04,.02,.244),ink,1,s*30)
    piece(arm,(s*.35,0,1.35),(.169,.185,.213),ink,.66,-s*19)
    for z in (1.49,1.55):
        piece(arm,(s*.325,0,z),(.16,.2,.045),blue,.78,-s*18)
    piece(arm,(s*.406,-.06,1.09),(.071,.087,.17),blue,1.26)
    piece(arm,(s*.406,-.06,.98),(.078,.093,.018),brass)
    piece(arm,(s*.406,-.08,.91),(.068,.089,.08),ink,.96)
piece("Spine",(0,0,1.09),(.235,.185,.075),ruby)
piece("Spine",(0,-.19,1.09),(.076,.02,.054),brass,1,0,4)
piece("Sash",(.55,.12,1.01),(.017,.058,.405),ruby,.4,104)
piece("Sash",(.51,.13,.91),(.026,.035,.38),ruby,.1,118)
piece("Head",(0,0,1.788),(.152,.15,.166),ink,1.11)
piece("Head",(0,-.149,1.805),(.133,.019,.012),brass)
piece("Head",(0,-.115,1.73),(.113,.085,.053),blue,1.26,0,6)
piece("Spine",(0,0,1.638),(.229,.215,.074),ruby,.86,7)
piece("Head",(0,0,1.896),(.488,.477,.023),brass,1,-6,32)
piece("Head",(0,0,1.986),(.505,.496,.113),ink,.105,-6,32)
piece("Head",(-.013,0,2.078),(.128,.125,.022),ruby,.57,-6)
for z,r,h,m in [(.81,.037,.23,ink),(1.035,.085,.018,brass),(1.62,.028,.57,silver)]:
    piece("Arm1",(.408+(z-.89)*.906,-.145,.91-(z-.89)*.423),(r,r,h),m,.65 if m==silver else 1,115,6)
b.ops.object.select_all(action="DESELECT")
for obj in parts: obj.select_set(True)
b.context.view_layer.objects.active=parts[0]
b.ops.object.join()
mesh=b.context.object
mesh.name="Proxy"
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
mesh.parent=rig
mesh.modifiers.new("Skin","ARMATURE").object=rig
for name,axis,amount in [("Spine",0,.047),("Head",1,.15),("Sash",2,.22),("Arm1",0,.072)]:
    bone=rig.pose.bones[name]
    bone.rotation_mode="XYZ"
    for frame,factor in [(1,0),(49,1),(97,0)]:
        bone.rotation_euler[axis]=amount*factor
        bone.keyframe_insert(data_path="rotation_euler",frame=frame)
rig.animation_data.action.name="Idle"
b.context.scene.frame_end=97
b.context.scene.frame_set(1)
b.ops.export_scene.gltf(filepath=str(root/"public/models/sentinel.glb"),export_format="GLB",export_animation_mode="ACTIVE_ACTIONS",export_frame_step=2)
