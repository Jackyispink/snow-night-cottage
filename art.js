import * as T from 'three'
const {PI,sin,cos}=Math
let seed=57
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function paint(w,h,draw,noise=0){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 draw(c,w,h)
 if(noise){
 const img=c.getImageData(0,0,w,h)
 for(let i=0;i<img.data.length;i+=4){
 let d=(rand()-.5)*noise
 for(let j=0;j<3;j++)img.data[i+j]+=d
 }
 c.putImageData(img,0,0)
 }
 let map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
const grain=paint(1024,128,(c,w,h)=>{
 c.fillStyle='#f2e6da';c.fillRect(0,0,w,h)
 for(let j=0;j<250;j++){
 c.strokeStyle=rand()>.5?'#742b141c':'#fff6dc77'
 let b=rand()*h,a=rand()*3+1
 c.beginPath()
 for(let x=0;x<=w;x+=4)c.lineTo(x,b+a*sin(x*PI/256+b*.1)+sin(x*PI/64+b*.03))
 c.lineWidth=.3+rand()*1.4;c.stroke()
 }
 for(let i=0;i<3;i++){
 c.save();c.translate(180+rand()*680,30+rand()*65)
 for(let j=0;j<6;j++){c.beginPath();c.ellipse(0,0,8+j*9,1+j*1.6,0,0,2*PI);c.strokeStyle='#7d3e2029';c.stroke()}
 c.restore()
 }
},11)
function flake(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);c.lineWidth=.052;c.lineCap='round'
 for(let i=0;i<6;i++){
 c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-1)
 for(let s of [-1,1])for(let k of [.35,.65]){c.moveTo(0,-k);c.lineTo(s*.19,-k-.19)}
 c.stroke()
 }
 c.restore()
}
const print=paint(256,256,c=>{
 c.fillStyle='#a89b99';c.fillRect(0,0,256,256);c.strokeStyle='#fff3d7'
 for(let x=0;x<=256;x+=128)for(let y=0;y<=256;y+=128){
 flake(c,x,y,40);flake(c,x+64,y+64,19)
 }
},18)
const cloth=paint(512,512,c=>{
 c.fillStyle='#f8ead5';c.fillRect(0,0,512,512)
 for(let i=0;i<512;i+=4){c.fillStyle='#6a332212';c.fillRect(i,0,1,512);c.fillRect(0,i,512,1)}
 for(let i of [0,256]){
 c.fillStyle='#5a191642';c.fillRect(i,0,44,512);c.fillRect(0,i,512,44)
 c.fillStyle='#ffd98488';c.fillRect(i+57,0,4,512);c.fillRect(0,i+57,512,4)
 }
},15)
const shade=paint(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [u,a] of [[0,1],[.15,.71],[.44,.25],[.75,.046],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function aura(p,x,y,z,size,opacity=.65,color=0xffa333){
 let m=new T.Sprite(new T.SpriteMaterial({map:shade,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color,opacity}))
 m.position.set(x,y,z);m.scale.set(size,size,1);m.userData.pass=true;p.add(m);return m
}
export function matting(room,mats){
 for(let key of [0xb7653b,0xac5535,0xc17142,0x783924,0x562c23]){
 let m=mats.get(key);m.map=grain;m.roughness=.62
 }
 let metal=mats.get(0xffb648)
 metal.metalness=.36;metal.roughness=.26
 const wallpaper=print.clone();wallpaper.repeat.set(9,4)
 for(let key of [0x235052,0x245052,0x225057]){
 let m=mats.get(key);m.map=wallpaper;m.color.setHex(0x39636f)
 }
 const shadows=[[0,-2.64,6,2.4],[-4.6,-1.22,6,6],[4.54,-1.92,6,4.3],[-2,-2.36,2.7,2.1],[-4.5,.12,3.2,2.6]]
 for(let s of [-1,1])shadows.push([s*4.85,10.18,6,3],[s*6,4.83,3.2,5])
 for(let [x,z,w,h] of shadows){
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,color:0x190819,transparent:true,opacity:.83,depthWrite:false}))
 m.rotation.x=-PI/2;m.position.set(x,.032,z);m.userData.pass=true;room.add(m)
 }
}
export function fabric(color,pattern=false){
 const map=(pattern?print:cloth).clone()
 map.repeat.set(pattern?1.5:3,pattern?1:2)
 return new T.MeshStandardMaterial({map,color,roughness:.93})
}
export function rug(room){
 const map=paint(768,768,c=>{
 c.fillStyle='#862436';c.fillRect(0,0,768,768)
 c.translate(384,384)
 for(let [r,w,color] of [[353,46,'#133e42'],[326,5,'#df9e54'],[310,2,'#ffe6b5'],[226,7,'#b95042'],[180,3,'#e1a167'],[105,5,'#efb96c']]){
 c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
 }
 c.strokeStyle='#ffdd9c';flake(c,0,0,91)
 for(let i=0;i<48;i++){
 c.rotate(PI/24)
 flake(c,0,352,16)
 if(i%2===0){c.save();c.translate(0,267);c.fillStyle=i%4?'#edbc79':'#317066';c.beginPath();c.moveTo(0,-36);c.lineTo(17,0);c.lineTo(0,36);c.lineTo(-17,0);c.fill();c.restore()}
 if(i%4===0)flake(c,0,144,30)
 }
 },26)
 const m=new T.Mesh(new T.CircleGeometry(2.09,96),new T.MeshStandardMaterial({map}))
 m.position.set(0,.024,.78);m.rotation.x=-PI/2;m.receiveShadow=true;room.add(m)
}
export function branch(radius,h,layer){
 const geo=new T.CylinderGeometry(.01,radius,h,144,14)
 const a=geo.attributes.position
 const colors=[]
 for(let i=0;i<a.count;i++){
 let x=a.getX(i),y=a.getY(i),z=a.getZ(i),angle=Math.atan2(x,z),u=.5-y/h
 let rib=sin(angle*(18-layer*2)+layer*7),tip=sin(angle*36+u*3)
 let k=1+(.065*rib+.021*tip)*u
 a.setXYZ(i,x*k,y-h*(.065*rib+.025*tip)*u**3,z*k)
 const v=.72+.16*rib+.08*tip+.16*sin(u*5)
 colors.push(v,v,v)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}
export function flame(p,x,y,z,r,h,color){
 const m=new T.Mesh(new T.LatheGeometry([[0,-1],[.7,-.83],[1,-.39],[.86,.04],[.5,.49],[0,1]].map(([x,y])=>new T.Vector2(x,y)),12),new T.MeshBasicMaterial({color}))
 m.position.set(x,y,z);m.scale.set(r,h,r);p.add(m);return m
}
