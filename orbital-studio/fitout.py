import random
random.seed(35)
group('11 | Flight systems')
for o in list(scene.objects):
    if o.users_collection[0].name.startswith('09 |') and abs(o.location.x-7)<2 and o.location.y<21.91 and o.name.startswith(('Blind port','Rack','Padded locker')):bpy.data.objects.remove(o,do_unlink=True)
putty=graphite
ochre=amber
C=0
visor=mat('Helmet visor',(.39,.18,.042),.81,.16)
def pos(a,r,z,x=0):return P(0,0,a,x,r,z)
def part(n,a,r,z,w,d,h,m,x=0,c=None):
    return station(0,0,a)[0](n,x,r,z,w,d,h,m,c)
for script,fn in [('outfit','suit'),('cupola','laptop')]:
    tree=ast.parse((root/(script+'.py')).read_text(encoding='utf-8-sig'))
    tree.body=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name==fn]
    exec(compile(tree,script,'exec'))
for i in [-1,1]:
    suit(-R,-8.7,0,17+i*.585)
    b,h,t=station(-2,23,-R)
    b('Treadmill',i*.62,4.91,-1.18,1.04,3.31,.224,dark)
    for j in range(18):b('Tread',i*.62,3.44+j*.169,-1.041,.972,.079,.026,graphite)
    b('Grip',i*1.014,4.94,-.08,.081,2.24,.084,amber)
    for d in [3.86,6.03]:b('Support',i*1.014,d,-.64,.073,.081,1.16,silver)
leaf=mat('Plant',(.087,.27,.063))
b,h,t=station(-2,47,-R)
for k in range(3):
    z=-1.12+k*.848
    b('Growth tray',0,6.51,z,2.49,1.03,.14,silver)
    b('Growth light',0,6.51,z+.691,2.47,.37,.042,lamp)
    for i in range(10):ell('Salad',P(-2,47,-R,(i-4.5)*.224,6.51,z+.21),(.19,.125,random.uniform(.16,.311)),leaf)
for x,y,z in [(.75,.31,-.42),(-.94,9.48,-.54),(.85,59.44,-.73),(-.83,59.44,-.73)]:
    box('Folding tray',(x,y,z-.038),(.71,.48,.044),graphite)
    laptop(x,y,z)
for i,(x,y,z) in enumerate([(.49,.68,.36),(-.62,5.34,.187),(1.12,29,.31),(-.8,46,.52)]):
    items=[box('Pouch',(x,y,z),(.169,.057,.26),silver,.026),box('Patch',(x,y-.036,z),(.13,.015,.103),blue),box('Cap',(x+.036,y,z+.14),(.049,.05,.031),white),label('H2O',(x,y-.049,z),.039,False)]
    for o in items:o.name='Float_'+str(i)+'_'+o.name
group('12 | Solar arrays and radiators')
for y in [10,40]:
    for s in [-1,1]:
        for k in [-1,1]:
            tube('Truss spar',[(0,y,-3+k*.59),(s*27,y,-3+k*.59)],.111,silver)
        for i in range(18):
            tube('Diagonal',[(s*i*1.5,y,-3+(-1)**i*.59),(s*(i+1)*1.5,y,-3-(-1)**i*.59)],.066,white)
        for dx in [14,21]:
            if y==10 and s==1:continue
            for k in [-1,1]:
                for j in range(21):
                    box('Solar blanket',(s*dx,y+k*(1.4+j*.57),-2.87),(5.81,.549,.082),solar)
                for w in [-3,0,3]:box('Stringer',(s*dx+w,y+k*7,-2.787),(.063,12.69,.094),ochre if 'ochre' in globals() else amber)
    for x in [-4.5,4.5]:
        for k in range(5):
            box('Radiator',(x,y-2+k,-3.86),(3.71,.966,.117),white)
    box('Mast',(0,y,-2.34),(1.09,1.08,1.24),silver)
group('13 | Viewing positions')
for n,p,q in [('Station',(58,-33,49),(7,31,0)),('Mission control',(-5.63,17,0),(-9,17,0)),('Cupola',(0,59.27,0),(0,63,0)),('Projects',(7,24.23,0),(7,21,0))]:
    d=bpy.data.cameras.new(n)
    d.lens=19 if n!='Station' else 32
    o=obj(n,d,p)
    o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler()
space.region_3d.view_location=(4,30,-1)
space.region_3d.view_distance=76
space.region_3d.view_rotation=Vector((-.37,.35,-1)).to_track_quat('-Z','Y')
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'ISS_Expedition.blend'))

