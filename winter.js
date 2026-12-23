import {branch} from './art.js'
import * as T from 'three'

export function winter(scene){
 const sky=new T.Mesh(new T.SphereGeometry(57,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying float h; void main(){h=position.y/57.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying float h;
 void main(){
 gl_FragColor=vec4(mix(vec3(.095,.206,.415),vec3(.005,.012,.066),smoothstep(-.06,.41,h)),1.);
 #include <colorspace_fragment>
 }`
 }))
 scene.add(sky)
 const soft=document.createElement('canvas')
 soft.width=soft.height=128
 const c=soft.getContext('2d'),grad=c.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.24,.62],[.5,.16],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(soft)
 function halo(p,x,y,z,size,color){
 const m=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 m.scale.set(size,size,1);m.position.set(x,y,z);p.add(m)
 }
 const points=[],lights=[]
 function place(p,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);p.add(m);return m
 }
 place(scene,new T.CircleGeometry(49,64),0xb6d3ef,0,-.12,0).rotation.x=-Math.PI/2
 const moon=new T.SphereGeometry(1.76,36,24)
 for(const s of [-1,0,1]){
 const yard=new T.Group()
 yard.rotation.y=-s*Math.PI/2
 yard.position.set(s*6.76,0,s?4.86:-4.29)
 scene.add(yard)
 const mx=s?-5:-.4,my=s?9:8.9
 place(yard,moon,0xfff4ca,mx,my,-29)
 halo(yard,mx,my,-29,14,0xffe9bf)
 for(let i=0;i<25;i++){
 const x=(i-12)*2.05,z=-22-Math.random()*6,h=2+Math.random()*3
 place(yard,new T.ConeGeometry(2,h,8),0x284976,x,h/2,z)
 place(yard,new T.ConeGeometry(1.3,h*.67,8),0x739bc9,x,h*.69,z)
 }
 const fir=new T.Group()
 fir.position.set(s?1.1:6.1,0,s?-18:-18.5)
 yard.add(fir)
 place(fir,new T.CylinderGeometry(.36,.54,2),0x4d3950,0,1,0)
 for(let i=0;i<5;i++){
 const radius=3.55-i*.551,y=1+i*1.22
 place(fir,branch(radius,2.85,i),[0x064655,0x0c5961,0x096057,0x127464,0x228676][i],0,y+1.425,0)
 place(fir,branch(radius*.69,2.02,i),0xaacbf2,0,y+1.94,0)
 for(let j=0;j<42;j++){
 const a=j*Math.PI/21+i,h=.34+.22*Math.sin(5*a)
 const r=radius*(1-h/2.85)+.065
 points.push([Math.sin(a)*r,y+h,Math.cos(a)*r])
 }
 }
 const lamps=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial(),points.length)
 points.forEach(([x,y,z],i)=>{
 const k=i%4?.067:.139
 lamps.setMatrixAt(i,new T.Matrix4().makeScale(k,k,k).setPosition(x,y,z))
 lamps.setColorAt(i,new T.Color(i%4?0xffec94:i%8?0xff3542:0xff9d32))
 if(i%3===0&&z>0)halo(fir,x,y,z,.86,0xffaf43)
 })
 points.length=0;fir.add(lamps);lights.push(lamps)
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5,k=i%2?.31:.77
 shape[i?'lineTo':'moveTo'](Math.sin(a)*k,Math.cos(a)*k)
 }
 const star=place(fir,new T.ShapeGeometry(shape),0xffec94,0,8.92,0)
 star.rotation.y=s?0:-.38
 halo(fir,0,8.92,.04,4,0xffb938)
 }
 function cloud(count,span,height,size){
 const pos=new Float32Array(count*3)
 for(let i=0;i<count;i++){
 let angle=Math.random()*Math.PI*2,r=13+Math.random()*span
 pos.set([r*Math.cos(angle),Math.random()*height,r*Math.sin(angle)],3*i)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const m=new T.Points(geo,new T.PointsMaterial({size,map,alphaTest:.02,color:0xfff9df,transparent:true,opacity:.91}))
 scene.add(m);return geo.attributes.position
 }
 cloud(2600,34,28,.085)
 const flakes=cloud(4200,15,14,.087)
 return (dt,t)=>{
 for(let i=1;i<flakes.array.length;i+=3)flakes.array[i]=(14+flakes.array[i]-dt*(.58+i%7*.12))%14
 flakes.needsUpdate=true
 for(const m of lights)m.material.color.setScalar(.91+.18*Math.sin(t*3))
 }
}

