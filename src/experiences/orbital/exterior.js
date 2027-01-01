import * as T from "three";
export function sky() {
    return new T.Mesh(
        new T.SphereGeometry(720, 48, 32),
        new T.ShaderMaterial({
            uniforms: { outside: { value: 0 } },
            side: T.BackSide,
            depthWrite: false,
            vertexShader: `varying vec3 dir;
 void main(){dir=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
            fragmentShader: `uniform float outside; varying vec3 dir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 float fbm(vec2 p){float s=0.,a=.52;for(int i=0;i<6;i++){s+=noise(p)*a;p=p*2.06+7.;a*=.51;}return s;}
 void main(){
 vec3 d=normalize(dir);
 vec2 uv=vec2(atan(d.x,d.y),asin(d.z));
 vec2 p=vec2(atan(d.x,-d.y),uv.y+.79)+(1.-outside)*vec2(6.,4.);
 float r=length(p);
 vec2 warped=uv-normalize(p)*.068/max(.08,r);
 vec2 grid=warped*470.;
 float star=step(.987,hash(floor(grid)))*(1.-smoothstep(.12,.48,length(fract(grid)-.5)));
 vec3 col=vec3(.003,.007,.017)+star*.85+vec3(.05,.08,.125)*pow(fbm(warped*6.),3.);
 float h=abs(p.y+.115/(1.+p.x*p.x*12.)-.17*exp(-p.x*p.x*6.));
 float disk=exp(-h*50.)*(1.-smoothstep(.16,1.7,r))*(.42+fbm(p*vec2(8,180)));
 col+=vec3(1.,.57,.26)*(disk+.026/max(.006,abs(r-.227)));
 col*=smoothstep(.217,.226,r);
 vec3 axis=normalize(mix(vec3(.04,1.,-.86),vec3(-.62,.75,-.72),outside));
 float a=length(d-axis);
 float depth=.77-a;
 col+=vec3(.15,.45,1.)*exp(-80.*abs(depth));
 if(depth>0.){
 vec3 n=normalize(d-axis*dot(axis,d)-axis*sqrt(max(.0,.77*.77-a*a)));
 vec2 q=(n.xy+n.z*vec2(.35,.5))*5.;
 float land=smoothstep(.46,.52,fbm(q));
 float cloud=fbm(q*5.+fbm(q*2.)*2.);
 float daylight=smoothstep(-.25,.85,dot(n,normalize(vec3(-.7,-.4,.77))));
 vec3 sea=vec3(.018,.135,.38);
 vec3 earth=mix(sea,vec3(.169,.245,.19),land);
 col=mix(earth,vec3(.96,.97,1.),smoothstep(.46,.73,cloud))*(.11+.84*daylight);
 float cities=smoothstep(.6,.78,fbm(q*49.))*land*(1.-daylight);
 col+=vec3(1.,.58,.15)*cities*1.6;
 col+=vec3(.16,.42,.82)*exp(-depth*16.)+vec3(.88,.94,1.)*exp(-depth*148.);
 }
 gl_FragColor=vec4(col,1.);
 }`,
        }),
    );
}
export function glove(side) {
    const g = new T.Group();
    const cloth = new T.MeshStandardMaterial({ color: 0xcac6b9, roughness: 0.87 });
    const rubber = new T.MeshStandardMaterial({ color: 0x344354 });
    const brass = new T.MeshStandardMaterial({ color: 0xb57c34 });
    function part(x, y, z, w, h, l, m = cloth) {
        const piece = new T.Mesh(new T.SphereGeometry(1, 12, 10), m);
        piece.scale.set(w, h, l);
        piece.position.set(x, y, z);
        g.add(piece);
        return piece;
    }
    part(0, -0.119, 0.17, 0.075, 0.083, 0.209).rotation.x = 0.55;
    for (let i = 0; i < 6; i++)
        part(
            0,
            -0.064 + i * 0.008,
            0.104 - i * 0.013,
            0.077,
            0.069,
            0.032,
            i === 3 ? brass : i % 2 ? rubber : cloth,
        ).rotation.x = 0.57;
    part(0, 0, 0, 0.066, 0.039, 0.08);
    part(0, 0.031, 0.009, 0.053, 0.014, 0.043, rubber);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
        const joint = new T.Group();
        joint.position.set((i - 1.5) * 0.029, 0.004, -0.047);
        g.add(joint);
        const len = [0.038, 0.044, 0.042, 0.034][i];
        for (let j = 0; j < 3; j++) {
            const f = part(
                0,
                -0.007 * j * j,
                -len * 0.76 * (j + 1),
                0.015,
                0.016,
                len * 0.65,
                j === 2 ? rubber : cloth,
            );
            f.rotation.x = -0.38 * j;
            joint.add(f);
        }
        fingers.push(joint);
    }
    part(-0.058 * side, -0.01, -0.017, 0.023, 0.022, 0.056).rotation.y = side * 0.52;
    g.userData.fingers = fingers;
    return g;
}
