def console(x,y,a,title):
    b,h,t=station(x,y,a)
    b('Terminal surround',0,.11,0,3.27,.18,1.981,dark)
    b('LCD',0,.012,0,3.01,.034,1.73,lcd)
    b('Keyboard tray',0,-.13,-1.11,3.26,.62,.158,silver)
    t(title,-.049,1.127,.127)
    for k in range(15):b('Function switch',(k-7)*.189,-.24,-1.01,.144,.22,.047,amber if k%7==0 else graphite)
    for s in [-1,1]:
        b('Status line',s*1.581,-.01,0,.033,.053,1.69,cyan)
def capsule(x,y,a,l,title,hasScreen=True):
    tubeModule(x,y,a,l,2.29)
    b,h,t=station(x,y,a)
    h('Aft frame',l,2.16,.31,.24,silver)
    h('Radiation shield',l+.061,.01,2.32,.12,white)
    h('Thermal wrap',l+.26,.05,2.12,.33,graphite)
    h('End plate',l+.53,.01,1.79,.25,silver)
    h('Dock interface',l+.74,.08,1.04,.19,white)
    if hasScreen:console(*P(x,y,a,0,l-.57,0)[:2],a,title)
    for s in [-1,1]:
        for k in range(4):
            v=l*.43+.24*k
            b('Laptop',s*1.2,v,-.189,.34,.204,.084,putty if 'putty' in globals() else graphite)
        for k in range(3):
            tube('Tether',[P(x,y,a,s*(1.14+.093*k+.043*sin(i*.4)),l-.42-i*.15,1+.11*cos(i*.34)) for i in range(23)],.021,blue if k==1 else dark)
for i,(left,right) in enumerate(bays):
    y=17+6*i
    for s,title in [(-1,left),(1,right)]:
        if not title or title in ['PROJECTS','EVA']:continue
        group('Lab | '+title)
        capsule(s*2,y,s*R,8,title,title not in ['SUITS','GYM','HYDROPONICS'])
group('09 | Project junction')
tubeModule(2,23,R,3,racks=False)
node(7,23,R,None,None)
console(7,21.145,pi,'PROJECTS   /   01 - 07')
tubeModule(9,23,R,3,racks=False)
titles=json.loads((root/'projects.json').read_text())
for i in range(4):
    x=14+i*6
    node(x,23,R,titles[i*2].upper(),titles[i*2+1].upper() if i<3 else None)
    if i<3:tubeModule(x+2,23,R,2,racks=False)
    for j in range(2):
        n=i*2+j
        if n>=7:continue
        group('P%02d | '%(n+1)+titles[n])
        capsule(x,25 if not j else 21,0 if not j else pi,6,titles[n].upper())
    group('Trunk %d'%i)
b,h,t=station(34,23,R)
h('End closure',.21,.01,1.94,.16,white)
group('10 | Observation and EVA')
tubeModule(2,53,R,6,racks=False)
tubeModule(0,57,0,6,2.61,False)
b,h,t=station(0,57,0)
for s in [-1,1]:
    for j in range(3):
        v=1.37+j*1.414
        b('Cupola console',s*1.76,v,-.72,.96,1.31,.24,white)
        b('Display surround',s*1.79,v+.4,-.07,.94,.125,.738,dark)
        b('Telemetry',s*1.79,v+.325,-.07,.82,.052,.641,lcd)
        for i in range(8):
            height=.13+.29*abs(cos(i*4+j))
            b('Signal',s*1.79+(i-3.5)*.091,v+.29,-.31+height/2,.058,.015,height,cyan)
        b('Seat',s*1.38,v-.13,-1.09,.51,.61,.14,fabric)
        b('Shoulder pad',s*1.38,v-.49,-.71,.49,.134,.787,fabric)
for r,d,m in [(2.43,.147,graphite),(2.25,.079,lamp),(2.13,.063,silver)]:
    tube('Cupola hexagonal pane',[(r*cos(i*pi/3),62.77,r*.91*sin(i*pi/3)) for i in range(7)],d,m)
h('Window rim',5.92,2.2,.57,.17,putty if 'putty' in globals() else graphite)
space.region_3d.view_location=(10,31,0)
space.region_3d.view_distance=66
saveStation()
