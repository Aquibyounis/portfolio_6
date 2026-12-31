export const vertexShader = `
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const fragmentShader = `
varying vec2 v;
uniform float progress;
uniform float clock;
uniform vec3 tint;
void main(){
float pulse=pow(abs(sin(progress*3.141593)),5.);
float impact=1.-smoothstep(.0,.23,abs(progress-5.16));
vec2 q=v-vec2(.74,.5);
float angle=atan(q.y,q.x);
float rays=pow(.5+.5*cos(143.*angle+3.*sin(angle*41.+clock)),18.);
float haze=.055*pulse*(1.+sin(q.y*23.+sin(q.x*9.+clock)+clock));
float y=v.y-.16-.68*v.x+.07*sin(v.x*3.14)*(progress-5.16)*9.;
float d=abs(y);
float trail=exp(-d*27.)*impact;
vec3 rgb=mix(tint,vec3(.97,.01,.12),impact);
float ring=exp(-100.*abs(length(q+vec2(.24,0.))-abs(progress-4.63)*3.))*smoothstep(4.48,4.63,progress)*(1.-smoothstep(4.63,4.85,progress));float ash=step(.85,fract(sin(dot(floor(v*90.),vec2(77.,43.)))*437.2))*smoothstep(7.3,7.65,progress)*(1.-smoothstep(7.65,8.,progress));rgb=mix(rgb,vec3(.01),ash);float alpha=ring+ash+haze+.22*pulse*rays*smoothstep(.2,.7,length(q))+trail;
gl_FragColor=vec4(rgb,clamp(alpha,0.,.8));
}`;
