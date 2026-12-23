import * as T from 'three'
import panorama from './previews/shore-concept.png'

export function tide(scene){
 const photo=new T.TextureLoader().load(panorama)
 photo.minFilter=T.LinearFilter
 const splashes=Array.from({length:8},()=>new T.Vector3(0,0,-100))
 const uniforms={clock:{value:0},photo:{value:photo},splashes:{value:splashes}}
 // Only the distant skyline of the approved painting is sampled.
 const sky=new T.Mesh(new T.SphereGeometry(64,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;uniform sampler2D photo;
 void main(){
 vec3 v=normalize(ray);
 float a=atan(v.x,-v.z);
 float u=.453+a*.5-.087*v.y;
 float h=v.y+.036;
 vec3 col=texture2D(photo,vec2(clamp(u,.003,.856),.754+max(0.,h)*.68)).rgb;
 vec3 night=mix(vec3(.105,.17,.34),vec3(.018,.029,.106),smoothstep(-.04,.42,h));
 col=mix(night,col,smoothstep(-.01,.08,u)*(1.-smoothstep(.794,.856,u))*(1.-smoothstep(.31,.38,h)));
 gl_FragColor=vec4(col,1.);
 }`
 }))
 scene.add(sky)
 const surface=new T.Mesh(new T.PlaneGeometry(112,112,320,320),new T.ShaderMaterial({
 uniforms,side:T.DoubleSide,
 vertexShader:`uniform float clock;varying vec3 p;
 void main(){
 p=vec3(position.x,0.,-position.y);
 float d=1.6-p.x-.58*p.z;
 float w=sin(d*2.+clock*1.25+.55*sin(p.z*1.6));
 p.y=smoothstep(-.25,1.4,d)*(.052*w+.023*sin(p.z*3.1+clock)+.018*sin(p.x*5.+clock*1.8));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec3 p;uniform float clock;uniform vec3 splashes[8];
 float hash(vec2 q){
 vec3 v=fract(q.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 q){
 vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float glow(float d,float k){return exp(-abs(d)*k);}
 void main(){
 vec2 q=p.xz;
 float t=clock,r=distance(cameraPosition,p);
 vec3 v=normalize(p-cameraPosition);
 float a=atan(v.x,-v.z);
 float n=noise(q*1.5+vec2(t*.28,t*.14));
 float m=noise(q*5.-t*.36);
 float f=noise(q*17.+vec2(0.,t*.48));
 float grain=hash(floor(q*104.));
 float d=1.6-q.x-.58*q.y+.27*sin(q.y*1.35)+.38*(n-.5)+.14*(m-.5)+.056*(f-.5);
 float edge=d+.23*sin(t*1.25+q.y*.55);
 float phase=(d+t*.63+.32*sin(q.y*1.7)+n*.51)*2.;
 float crest=sin(phase);
 float front=abs(fract(phase/6.283)-.5)*3.14;
 float line=glow(edge,12.)+.54*glow(edge-.19,16.);
 float foam=glow(front,5.)*smoothstep(.18,.75,edge);
 float small=noise(vec2(q.x*1.8,q.y*11.+t)+n*2.);
 float streak=noise(vec2(q.x*4.,q.y*55.-t*1.1)+small);
 float rip=(small-.5)*.16+(streak-.5)*.18;
 vec3 sea=vec3(.012,.045,.126)+vec3(.18,.4,.76)*max(0.,rip+.035*crest+.055*n);
 sea+=vec3(.11,.15,.29)*pow(max(0.,small*streak),3.);
 float tower=glow(a+.668+rip,23.)*max(0.,rip+.018)*6.;
 float town=glow(a-.53+rip,5.)*max(0.,rip-.033)*3.;
 sea+=vec3(1.,.54,.28)*(tower+town)*smoothstep(7.,32.,r);
 float lamp=glow(a-.38+rip,14.)*(.18+streak*streak);
 vec3 sand=vec3(.105,.093,.155)+.045*grain+.055*n+vec3(.98,.5,.19)*lamp;
 sand=mix(sand,vec3(.32,.4,.59)+.11*n,smoothstep(3.,4.5,-d));
 vec3 col=mix(sand,sea,smoothstep(-.04,.055,edge));
 vec3 tint=mix(vec3(.7,.26,1.),vec3(.005,.77,1.),smoothstep(.15,.88,.245+.31*sin(q.y*1.46+t*.35)+.44*n+.2*sin(d*1.5)));
 float band=(line+foam)*(m+.24)+.13*glow(edge,1.9);
 float sparkle=pow(grain,21.)*(.4+.6*abs(sin(t*3.+f*18.)));
 float spark=(glow(front,1.8)*smoothstep(.1,.6,edge)+glow(edge,2.6))*sparkle;
 float energy=band*.67+spark*3.4;
 for(int i=0;i<8;i++){
 vec3 hit=splashes[i];float age=t-hit.z;
 if(age>=0.&&age<2.7){
 float rad=distance(q,hit.xy);
 energy+=(glow(rad-age*.67,16.)+glow(rad,5.)*.8)*(1.-age/2.7)*(.48+grain);
 }}
 col+=(tint*energy+vec3(1.,.92,1.)*spark*1.38)*(1.-smoothstep(9.,29.,r));
 col=mix(col,vec3(.024,.052,.125),smoothstep(36.,54.,r));
 gl_FragColor=vec4(col,1.);
 }`
 }))
 scene.add(surface)
 let index=0
 function splash(x,z){splashes[index++%8].set(x,z,uniforms.clock.value)}
 return {surface,splash,update(t,cam){uniforms.clock.value=t;sky.position.copy(cam.position)}}
}
