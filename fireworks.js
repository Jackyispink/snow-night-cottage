import * as T from 'three'

// Sample letter strokes once. Each point is a spark with its own flight path.
function greeting(){
 const c=document.createElement('canvas')
 c.width=900;c.height=348
 const g=c.getContext('2d')
 g.textAlign='center';g.fillStyle='white'
 g.font='italic bold 166px Georgia,serif'
 g.fillText('Merry',450,139)
 g.font='italic bold 157px Georgia,serif'
 g.fillText('Christmas',450,304)
 const pixels=g.getImageData(0,0,c.width,c.height).data,stars=[]
 for(let y=0;y<c.height;y+=4)for(let x=0;x<c.width;x+=4){
 if(pixels[(y*c.width+x)*4+3]>100)stars.push([(450-x)*.025,(174-y)*.025,Math.random(),Math.random()])
 }
 return stars
}
export function fireworks(scene,camera){
 const letters=greeting(),max=22000,positions=new Float32Array(max*3),colors=new Float32Array(max*3)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage))
 geometry.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage))
 const mat=new T.ShaderMaterial({
 vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{size:{value:1}},
 vertexShader:`uniform float size;varying vec3 tint;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;tint=color;
 gl_PointSize=clamp(size/(-p.z),3.,28.);}`,
 fragmentShader:`varying vec3 tint;void main(){
 float d=length(gl_PointCoord-.5);
 float glow=exp(-d*d*21.)*.42+exp(-d*d*190.)*1.65;
 gl_FragColor=vec4(tint*glow,1.);}`
 })
 const sky=new T.Points(geometry,mat);sky.frustumCulled=false;sky.visible=false;scene.add(sky)
 const palette=[[1,.27,.13],[.21,.82,1],[1,.62,.11],[1,.25,.62],[.44,1,.68],[.69,.42,1]]
 let n=0,time=-1,shells=[],inside=true
 function point(x,y,z,r,g,b){
 if(n>=max*3)return
 positions[n]=x;colors[n++]=r;positions[n]=y;colors[n++]=g;positions[n]=z;colors[n++]=b
 }
 function launch(at,x,y,z,size,color){
 const rays=[]
 for(let i=0;i<118;i++){
 let az=i*2.39996,v=(i+.5)/59-1,r=Math.sqrt(1-v*v),speed=size*(.68+Math.random()*.4)
 rays.push([r*Math.cos(az)*speed,v*speed,r*Math.sin(az)*speed,Math.random()])
 }
 shells.push({at,x,y,z,rays,c:palette[color]})
 }
 function start(){
 time=0;sky.visible=true;shells=[]
 launch(0,0,10,36,5,2)
 launch(.94,8,8,37,4,0);launch(1.35,-8,9,37,4.4,1)
 launch(2.1,3,14,40,5,3);launch(2.56,-4,13,39,4,4)
 for(let i=0;i<12;i++)launch(4+i*.73,(i%2?1:-1)*(12+Math.random()*4),7+Math.random()*8,40,3.6,i%6)
 launch(12.4,0,11,40,7,2)
 }
 function update(dt,clock){
 const p=camera.position
 if(p.z<11.25)inside=true
 if(inside&&p.z>12.35){inside=false;start()}
 if(time<0)return
 time+=dt;n=0
 if(time>16){sky.visible=false;time=-1;return}
 mat.uniforms.size.value=innerHeight*Math.min(1.6,devicePixelRatio)*.34
 for(const s of shells){
 let t=time-s.at
 if(t<0||t>3.9)continue
 if(t<1.12){
 for(let j=0;j<34;j++){
 const u=Math.max(0,t-j*.009),k=1-j/34
 point(s.x*(.72+.28*u),.4+s.y*u*(1.7-.7*u),s.z-6+6*u,k,k*.69,k*.25)
 }
 continue
 }
 t-=1.12
 for(const [a,b,c,q] of s.rays){
 const life=Math.max(0,1-t/(1.8+q*.96))
 if(!life)continue
 for(let j=0;j<6;j++){
 const u=Math.max(0,t-.025*j),radius=1-Math.exp(-2.45*u)
 const l=life*(1-j/6)*(.89+.25*Math.sin(q*79+u*16))
 point(s.x+a*radius,s.y+.4+b*radius-.69*u*u,s.z+c*radius,s.c[0]*l,s.c[1]*l,s.c[2]*l)
 }
 }
 }
 if(time>4&&time<13.8){
 const scale=Math.min(1,camera.aspect*1.16)
 for(const [x,y,q,h] of letters){
 const t=time-4-h*.53
 if(t<0)continue
 const u=T.MathUtils.smoothstep(t,0,1.64),fade=Math.max(0,time-12-q*.72)
 const k=(.75+.28*Math.sin(clock*6+q*90))*(1-Math.min(1,fade))
 const xx=x*scale,yy=9.55+y*scale
 point(xx*u+(1-u)*3*Math.sin(q*13)+fade*(q-.5),1+u*(yy-1)+7*u*(1-u)-fade*fade*2,35+u*7+q*.18,k,k*(.56+.33*q),k*(.17+.35*h))
 }
 }
 geometry.setDrawRange(0,n/3);geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true
 }
 return {start,update}
}
