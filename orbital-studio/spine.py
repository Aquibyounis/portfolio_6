from mathutils import Euler
import json
for o in list(scene.objects):
    if o.name.startswith(('Closed iris','Dock cover')):bpy.data.objects.remove(o,do_unlink=True)
amber=mat('Flight orange',(.74,.27,.06),.45)
graphite=mat('Insulation',(.155,.185,.21),.36)
lcd=mat('LCD',(.01,.038,.067),e=.33)
cyan=mat('Data traces',(.17,.58,.76),e=1.26)
solar=mat('Solar laminate',(.033,.064,.149),.46)
R=pi/2
def P(x,y,a,u,v,z):
    return (x+u*cos(a)+v*sin(a),y+v*cos(a)-u*sin(a),z)
def station(x,y,a):
    def plate(n,u,v,z,w,l,h,m,c=None):
        o=box(n,P(x,y,a,u,v,z),(w,l,h),m,.029,c)
        o.rotation_euler.z=-a
        return o
    def hoop(n,v,r,t,l,m,start=0,finish=2*pi,c=None):
        o=arc(n,0,r,r+t,l,m,start,finish,c)
        o.location=P(x,y,a,0,v,0)
        o.rotation_euler.z=-a
        return o
    def text(txt,v,z,h=.131,u=0):
        o=label(txt,P(x,y,a,u,v,z),h,False)
        o.rotation_euler.z=-a
        return o
    return plate,hoop,text
def port(x,y,a,title,door=False):
    b,h,t=station(x,y,a)
    for r,d,l,m in [(1.12,.84,.14,white),(1.04,.15,.24,silver),(.978,.072,.29,dark),(.931,.053,.31,white),(1.28,.054,.19,silver)]:h('Dock flange',0,r,d,l,m)
    for k in range(16):
        theta=k*pi/8
        b('Fastener',1.14*cos(theta),-.122,1.14*sin(theta),.064,.035,.064,graphite)
    b('Locator',0,-.13,1.443,2.26,.1,.276,dark)
    t(title,-.189,1.449,.108)
    for s in [-1,1]:
        b('Grip',s*1.465,-.185,.065,.062,.082,.97,blue)
        for z in [-.41,.54]:b('Standoff',s*1.465,-.118,z,.091,.144,.074,silver)
        if door:
            leaf=b('Gate_%d_%d_%d_%d'%(x,y,round(a/R),s),s*.49,.0,0,.98,.065,1.97,silver)
            for f,v in [(1,0),(36,1),(99,1),(134,0)]:
                leaf.location=P(x,y,a,s*(.49+v),0,0)
                leaf.keyframe_insert(data_path='location',frame=f)
def tubeModule(x,y,a,length,r=1.95,racks=True):
    b,h,t=station(x,y,a)
    count=round(length/1.5)
    pitch=length/count
    for j in range(count):
        v=(j+.5)*pitch
        for i in range(8):
            start=i*pi/4
            c=skin if i in (0,1,2) else None
            h('Quilted pressure shell',v,r,.138,pitch-.008,white if (j+i)%4 else silver,start,start+pi/4,c)
            h('Hoop stiffener',j*pitch,r-.036,.242,.083,graphite,start,start+pi/4,c)
        b('Deck access',0,v,-r*.79,2.39,pitch-.018,.077,white)
        b('Diffuser',0,v,r*.88,.48,pitch*.793,.078,lamp,skin)
        for s in [-1,1]:
            b('Foot loop',s*.76,v,-r*.79+.051,.077,pitch*.71,.035,amber)
            if racks:
                b('International rack',s*(r-.387),v,-.072,.555,pitch-.037,2.12,graphite)
                for k in range(4):
                    z=k*.498-.817
                    b('Drawer',s*(r-.69),v,z,.099,pitch-.101,.455,white if (k+j)%4 else silver)
                    b('Inset handle',s*(r-.755),v-.13,z+.055,.038,.347,.059,dark)
                    b('Status',s*(r-.757),v+.302,z+.055,.039,.051,.035,green if k%2 else blue)
            q=r-.88
            tube('Restraint rail',[P(x,y,a,s*u,v+d,-.59) for u,d in [(q+.14,-pitch*.43),(q,-pitch*.37),(q,pitch*.37),(q+.14,pitch*.43)]],.025,blue)
            for k in range(3):
                tube('Service bundle',[P(x,y,a,s*(.873+.077*k),v+d,1.34+.052*cos(d*5)) for d in [-pitch/2,-.25,.25,pitch/2]],.028,[blue,silver,dark][k])
    d=bpy.data.lights.new('Rack fill','AREA')
    d.size=3;d.energy=112
    obj('Rack fill',d,P(x,y,a,0,length*.5,1.41))
def node(x,y,a,left,right):
    b,h,t=station(x,y,a)
    for s,title in [(-1,left),(1,right)]:
        b('Node deck',0,0,s*1.95,4.02,4,.16,white,skin if s>0 else None)
        b('Spine light',s*.78,0,1.825,.164,3.6,.068,lamp,skin)
        b('Floor guide',s*.93,0,-1.854,.054,3.94,.021,blue)
        u,v,_=P(x,y,a,s*2,0,0)
        if title:port(round(u),round(v),a+s*R,title,True)
        else:
            b('Blind port',s*2,0,0,.13,3.94,3.94,silver)
            b('Rack',s*1.84,0,0,.23,3.22,2.41,graphite)
            for k in range(5):b('Padded locker',s*1.67,0,.43*k-.86,.21,3.03,.38,white)
        for q in [-1,1]:
            b('Node edge',s*1.88,q*1.88,0,.26,.26,3.94,silver)
            b('Corner rail',s*1.67,q*1.67,0,.064,.064,2.67,amber)
            b('Spandrel',s*1.845,q*1.93,0,.33,.17,3.74,white)
    port(*P(x,y,a,0,-2,0)[:2],a,'NODE   /   '+str(int(x+y)))
    port(*P(x,y,a,0,2,0)[:2],a,'TRANSFER')
group('08 | US orbital segment')
tubeModule(0,12.42,0,2.58)
bays=[('CONTROL','SUITS'),('GYM','PROJECTS'),('CREW FILE','EXPERIENCE'),('SKILLS','RESEARCH'),('HACKATHONS','TELESCOPE'),('HYDROPONICS','COMMS'),(None,'EVA')]
for i,(left,right) in enumerate(bays):
    y=17+i*6
    node(0,y,0,left,right)
    tubeModule(0,y+2,0,2,racks=False)
space.region_3d.view_location=(0,32,0)
space.region_3d.view_distance=51
space.region_3d.view_rotation=Vector((-.78,.29,-.82)).to_track_quat('-Z','Y')
def saveStation():
    scene.frame_set(1)
    scene.name='ORBITAL | Expedition'
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'ORBITAL_Expedition.blend'))
saveStation()
