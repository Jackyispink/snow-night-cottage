import {shore} from './shore.js'
import {ornaments} from './bells.js'
import {yard} from './yard.js'
import {aura,matting,fabric,rug,branch,flame} from './art.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.04,80),r=new T.WebGLRenderer({alpha:true,antialias:true})
document.body.prepend(r.domElement)
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFShadowMap
const red=0xc52d39,gold=0xffb648,cream=0xffe8ba,wood=0x783924,dark=0x381d26,green=0x126148,blue=0x24768b,white=0xfff8eb
const {sin,cos,PI,random}=Math
function put(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
const mats=new Map(),geos=new Map()
function mesh(p,key,geo,c,x,y,z){
 if(!geos.has(key))geos.set(key,geo())
 if(!mats.has(c))mats.set(c,c instanceof T.Material?c:new T.MeshStandardMaterial({color:c,roughness:.78}))
 let m=put(p,new T.Mesh(geos.get(key),mats.get(c)),x,y,z)
 m.castShadow=m.receiveShadow=true;return m
}
function box(p,c,x,y,z,w,h,d,b=.05){return mesh(p,[w,h,d,b].join(),()=>b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(p,c,x,y,z,a,b=a,d=a){let m=mesh(p,'ball',()=>new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(a,b,d);return m}
function cyl(p,c,x,y,z,a,h,b=a,n=32){return mesh(p,'c'+[a,h,b,n],()=>new T.CylinderGeometry(a,b,h,n),c,x,y,z)}
function ring(p,c,x,y,z,a,b){let m=mesh(p,'r'+[a,b],()=>new T.TorusGeometry(a,b,8,36),c,x,y,z);m.rotation.x=PI/2;return m}
function light(p,x,y,z,i,d){return put(p,new T.PointLight(0xff9140,i,d),x,y,z)}
const glow=new T.MeshBasicMaterial({color:0xffe18a}),ice=new T.MeshBasicMaterial({color:0xe4f6ff})
scene.add(new T.HemisphereLight(0xffeee6,0x9b779e,.69))
let sun=put(scene,new T.DirectionalLight(0xffdeb3,1.24),-5,11,6)
sun.shadow.radius=3;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11});sun.shadow.normalBias=.025
import {winter} from './winter.js'
const weather=winter(scene),windows=[]
let openView
function windowPair(parent,y,w,h){
 const frame=group(parent,0,y,0)
 const panes=[]
 if(parent.position.x===4.35)openView=()=>{open=true}
 let open=false,amount=0
 frame.userData.station=['窗',frame,null,0,()=>{open=!open;chime(open?74:67)}]
 for(const s of [-1,1]){
 const hinge=group(frame,s*w/2,0,0)
 panes.push([hinge,s])
 const leaf=group(hinge,-s*w/4,0,0)
 for(const x of [-w/4,w/4])box(leaf,wood,x,0,0,.088,h,.13)
 for(const v of [-h/2,0,h/2])box(leaf,wood,0,v,0,w/2,.082,.13)
 const glass=new T.MeshBasicMaterial({color:0x5089ca,transparent:true,opacity:.55,depthWrite:false})
 box(leaf,glass,0,0,0,w/2,h,.02,0).castShadow=false
 box(leaf,gold,-s*(w/4-.1),0,.12,.085,.38,.095)
 ball(leaf,gold,-s*(w/4-.1),0,.19,.073)
 }
 // Keep the opening clickable even when both leaves are fully open.
 const hit=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
 frame.add(hit)
 windows.push(dt=>{
 amount=T.MathUtils.clamp(amount+dt*(open?1:-1)*.95,0,1)
 for(const [m,s] of panes)m.rotation.y=-s*1.68*T.MathUtils.smoothstep(amount,0,1)
 })
}
const room=group(scene)
box(room,dark,0,-.42,3.5,14.4,.75,16.5,.24)
for(let i=0;i<32;i++)box(room,[0xb7653b,0xac5535,0xc17142][i%3],0,-.07,i*.5-4.25,14,.14,.49,.02).userData.floor=true
for(const [x,y,w,h] of [[0,.86,14,1.72],[0,4.64,14,.72],[0,3,5.26,2.56],[-6.535,3,.93,2.56],[6.535,3,.93,2.56]])box(room,0x235052,x,y,-4.55,w,h,.3,0)
for(let i=-7;i<=7;i++)box(room,wood,i,.72,-4.32,.98,1.44,.15)
for(let y of [0,1.45,4.8])box(room,wood,0,y,-4.31,14.3,.21,.36)
for(let s of [-1,1]){
 box(room,wood,s*6.9,2.4,-4.32,.35,5,.46)
 box(room,wood,s*6.94,.42,3.5,.24,.84,16)
 box(room,cream,s*6.94,.89,3.5,.32,.13,16)
 box(room,white,s*6.95,-.08,3.5,.63,.27,16.3,.13)
}
const snow=[]
function flakes(p,n,w,h,d,size){
 for(let i=0;i<n;i++){let m=ball(p,ice,(random()-.5)*w,random()*h,random()*d,size*(.45+random()));m.castShadow=false;snow.push([m,h,.25+random()*.65])}
}

for(let x of [-4.35,4.35]){
 let g=group(room,x,1.72,-4.29)
 windowPair(g,1.28,3.44,2.56)
 box(g,cream,0,0,.22,3.8,.15,.45)
 for(let s of [-1,1])for(let j=0;j<3;j++)ball(g,red,s*((x>0?1.77:1.5)+j*.17),1.5,.28,.17,1.55,.2).rotation.z=s*.14
}
// Masonry and burning logs
let hearth=group(room,0,0,-3.85)
box(hearth,0x944336,0,2.4,0,3.4,4.8,1)
box(hearth,dark,0,1,.55,2.7,2,.19)
for(let i=0;i<6;i++)for(let j=-2;j<=2;j++)if(i>=4||Math.abs(j)==2)box(hearth,i%2?0xad5941:0xb7614a,j*.71,.25+i*.47,.66,.69,.45,.53)
box(hearth,wood,0,2.88,.55,4,.26,1.25)
box(hearth,0x5e4040,0,.1,.9,3.9,.22,1.5)
for(let s of [-1,1]){
 cyl(hearth,wood,0,.4,1.1+s*.15,.17,2).rotation.z=1.57+s*.18
 box(hearth,red,s*1.42,2.34,1.2,.39,.71,.23).rotation.z=-.2
 ball(hearth,red,s*1.42+.12,2.04,1.2,.32,.21,.14)
 box(hearth,cream,s*1.42,2.66,1.2,.5,.22,.28)
}
let fire=light(hearth,0,1,1.45,14,5),flames=[]
const hearthGlow=aura(hearth,0,1,1.56,3.8,.62,0xff6416)
for(let i=0;i<18;i++){
 const x=(i%9-4)*.207
 flames.push(flame(hearth,x,.7,i<9?1.08:1.31,.15,.4,i<9?0xff6913:0xffdb6a))
}
for(let x=-.9;x<1;x+=.3)box(hearth,dark,x,.42,1.51,.035,.4,.05)
box(hearth,dark,0,.47,1.52,2.05,.06,.06)
for(let j=0;j<21;j++){
 let x=(j-10)*.088
 ball(hearth,glow,x,.31,1.39,.037,.04,.066)
}
for(let i=0;i<48;i++){
 let a=i*PI/24
 ball(hearth,i%2?0x195639:0x346342,.68*sin(a),3.86+.68*cos(a),.81,.086,.184,.079).rotation.z=-a+.72
}
for(let s of [-1,1])ball(hearth,red,s*.17,3.25,.99,.2,.13,.09).rotation.z=s*.36
ball(hearth,gold,0,3.25,1.04,.083)
for(let j=-12;j<=12;j++){
 let x=j*.145
 ball(hearth,j%2?0x205c39:0x194832,x,2.96+.05*cos(4*x),1.11,.16,.085,.12).rotation.z=.44*sin(j)
 if(j%3===0)ball(hearth,red,x,2.98,1.24,.074)
}
ring(hearth,green,0,3.86,.65,.68,.2).rotation.x=0
for(let i=0;i<12;i++)ball(hearth,i%2?red:gold,.68*sin(i*PI/6),3.86+.68*cos(i*PI/6),.85,.085)
for(let i=-22;i<=22;i++)ball(room,i%3?glow:red,i*.3,4.9-.48*Math.abs(sin(i/7)), -3.25,.068)

for(let i=-22;i<=22;i+=2)aura(room,i*.3,4.9-.48*Math.abs(sin(i/7)),-3.15,.54,.55)
const tree=group(room,-4.9,0,-2.35)
cyl(tree,wood,0,.52,0,.27,1)
let bulbs=[]
for(let i=0;i<4;i++){
 let rad=1.8-i*.32,y=.55+i*.83
 let pine=new T.Mesh(branch(rad,1.75,i),new T.MeshStandardMaterial({color:[0x126047,0x16654b,0x187355,0x258963][i],vertexColors:true}))
 cyl(tree,0x104938,0,y+.78,0,.05,1.66,rad*.92,28);pine.position.y=y+.855;pine.castShadow=pine.receiveShadow=true;tree.add(pine)
 for(let j=0;j<40;j++){
 let a=j*PI/20+i,b=.31+.145*sin(a*4),d=rad*(1-b/1.75)+.073
 let m=ball(tree,j%3?glow:[red,gold,cream][j%5%3],d*sin(a),y+b,d*cos(a),j%3?.046:.136)
 if(j%3){bulbs.push(m);if(j%2)aura(tree,d*sin(a),y+b,d*cos(a)+.045,.5,.68)}
 else if(cos(a)>.05){
 cyl(tree,gold,m.position.x,y+b+.135,m.position.z,.042,.056)
 ball(tree,glow,m.position.x-.046,y+b+.054,m.position.z+.108,.021)
 }
 }
}
let star=new T.Shape()
for(let i=0;i<10;i++){let a=i*PI/5,d=i%2?.21:.48;star[i?'lineTo':'moveTo'](d*sin(a),d*cos(a))}
mesh(tree,'star',()=>new T.ExtrudeGeometry(star,{depth:.09,bevelThickness:.024,bevelSize:.024}),glow,0,4.75,0)
light(tree,0,2,1.68,7,4);aura(tree,0,4.75,.14,2.24,.95)
function present(x,z,c,k){
 let g=group(room,x,0,z);g.scale.setScalar(k)
 box(g,fabric(c,true),0,.48,0,1.25,.95,1.2)
 box(g,gold,0,.48,0,.2,.97,1.22)
 let lid=group(g,0,1,0)
 box(lid,c,0,0,0,1.33,.26,1.28)
 box(lid,gold,0,0,0,.21,.28,1.3)
 for(let s of [-1,1]){let loop=ring(lid,gold,s*.19,.25,0,.18,.056);loop.rotation.set(0,0,s*.5);loop.scale.y=.55}
 return [g,lid]
}
let [gift,lid]=present(-4.5,.12,red,1.1)
const extra=[present(-5.95,-.24,blue,.8),present(-3.15,-.58,0xa53457,.71)]
let bear=group(gift,0,.48,0)
for(let s of [-1,1]){
 ball(bear,0xbf7135,s*.27,.31,0,.14)
 ball(bear,dark,s*.145,.12,.34,.042)
 ball(bear,0xbf7135,s*.32,-.33,0,.14,.23,.15)
}
ball(bear,0xbf7135,0,.1,0,.38);ball(bear,cream,0,0,.34,.17,.12,.08);ball(bear,dark,0,.06,.42,.06)
ball(bear,0xbf7135,0,-.36,0,.31,.36,.26);ring(bear,red,0,-.17,0,.26,.075)
function table(x,z,w,d){
 let g=group(room,x,0,z)
 box(g,wood,0,1.04,0,w,.18,d)
 for(let a of [-1,1])for(let b of [-1,1])box(g,dark,a*(w/2-.19),.51,b*(d/2-.19),.19,1,.19)
 return g
}
let dinner=table(4.55,-2.25,3.55,2.1)
box(dinner,fabric(red),0,1.15,0,3.62,.09,2.15)
box(dinner,cream,0,1.21,0,.84,.035,2.16)
for(let s of [-1,1]){
 let chair=group(dinner,s*.76,0,1.61)
 chair.rotation.y=-s*PI/2
 chair.userData.station=['座位',chair,null,0,()=>sit(s)]
 for(let a of [-1,1])for(let b of [-1,1])box(chair,wood,a*.28,.47,b*.38,.115,.9,.115)
 box(chair,green,-s*.1,.97,0,.79,.17,.96)
 box(chair,wood,s*.36,1.37,0,.17,1.17,1)
 box(chair,fabric(0x286951,true),s*.453,1.49,0,.07,.69,.8)
 for(let v of [-1,1])ball(chair,gold,s*.36,1.96,v*.405,.074)
 cyl(dinner,cream,s*1,1.24,0,.5,.08)
 ring(dinner,gold,s*1,1.29,0,.44,.022)
 ball(dinner,0xa8491c,s*1,1.37,0,.28,.15,.34)
 for(let j=0;j<4;j++)ball(dinner,j%2?green:red,s*(.71+j*.19),1.34,.29,.095)
 cyl(dinner,gold,s*.82,1.43,-.68,.035,.48)
 ball(dinner,0x831b36,s*.82,1.68,-.68,.138,.14,.138)
 const goblet=new T.MeshStandardMaterial({color:cream,transparent:true,opacity:.34,roughness:.15,depthWrite:false})
 cyl(dinner,goblet,s*.82,1.78,-.68,.155,.27,.145)
 ball(dinner,new T.MeshBasicMaterial({color:0xfff1db,transparent:true,opacity:.47}),s*.82-.107,1.824,-.58,.009,.069,.009)
 ring(dinner,gold,s*.82,1.916,-.68,.151,.009)
 cyl(dinner,gold,s*.82,1.27,-.68,.122,.024)
 for(let k of [-1,1])box(dinner,gold,s*1+k*.602,1.22,.12,.039,.033,.64)
 for(let j=0;j<3;j++)ball(dinner,0xdb8444,s*1+(j-1)*.11,1.501,0,.021,.019,.16).rotation.y=.39
}
for(let i=0;i<26;i++){
 const a=i*PI/13
 ball(dinner,i%2?0x23623e:0x0b4537,.31*cos(a),1.265,.74*sin(a),.067,.045,.16).rotation.y=-a+.58
 if(i%3===0)ball(dinner,red,.29*cos(a),1.314,.71*sin(a),.047)
}
let candles=[],candlesticks=group(dinner)
for(let i=-1;i<=1;i++){
 let y=i?1.94:2.23
 cyl(candlesticks,gold,0,1.35,i*.45,.08,.26,.2)
 cyl(candlesticks,cream,0,(y+1.44)/2,i*.45,.064,y-1.44)
 ring(candlesticks,gold,0,1.47,i*.45,.091,.023)
 cyl(candlesticks,dark,0,y+.03,i*.45,.009,.085)
 const wick=flame(candlesticks,0,y+.141,i*.45,.047,.118,0xffeda2)
 candles.push(wick)
 aura(candlesticks,0,y+.14,i*.45,.66,.72).name='glow'
}
light(dinner,0,2.4,0,7,4)
let desk=table(-4.92,10.24,3.35,1.63),bar=table(4.95,10.24,3.45,1.63)
desk.rotation.y=bar.rotation.y=PI
let paper=group(desk,0,1.16,0)
box(paper,cream,0,0,0,1.4,.05,1.02)
for(let i=0;i<5;i++)box(paper,wood,-.14,.03,i*.13-.31,.93,.01,.012)
cyl(paper,red,.47,.05,.29,.14,.06)
let pen=cyl(desk,gold,.85,1.18,0,.045,1.03);pen.rotation.x=1.57;pen.rotation.z=.3
cyl(desk,blue,-1.18,1.33,0,.12,.39,.2)
let cup=group(bar,0,1.15,.12)
cyl(bar,cream,0,1.17,.12,.58,.06)
cyl(cup,red,0,.32,0,.46,.56,.33)
ring(cup,red,.44,.34,0,.18,.055).rotation.x=0
ring(cup,cream,0,.6,0,.45,.023)
let coffee=cyl(cup,dark,0,.607,0,.433,.015)
let pot=group(bar,-1,1.15,0)
cyl(pot,blue,0,.39,0,.27,.76,.4,8)
cyl(pot,gold,0,.82,0,.09,.13,.32)
ring(pot,dark,-.33,.45,0,.23,.054).rotation.x=0
cyl(pot,blue,.32,.63,0,.1,.36,.14).rotation.z=-.85
let stream=cyl(bar,0x783819,0,2,0,.04,.65)
stream.position.set(.015,1.94,.12);stream.visible=false
for(let i=0;i<3;i++)cyl(bar,0xd98e41,1,1.19+.11*i,0,.29,.1)
let stand=table(-1.98,-2.36,1.42,1.14)
let music=group(stand,0,1.16,0)
box(music,0x932e29,0,.2,0,1.22,.4,.94)
box(music,gold,0,.4,0,1.25,.08,.97)
box(music,wood,0,.88,-.54,1.24,.98,.12).rotation.x=-.24
let doll=group(music,0,.44,0)
cyl(doll,gold,0,.05,0,.36,.08)
cyl(doll,cream,0,.35,0,.08,.35,.28)
ball(doll,cream,0,.65,0,.17)
cyl(doll,red,0,.91,0,.018,.34,.18)
ball(doll,white,0,1.08,0,.06)
for(let s of [-1,1])ball(doll,dark,s*.065,.67,.15,.022)
ring(room,gold,0,.022,.78,1.95,.036)
cyl(room,0x922b37,0,.008,.78,2.1,.025)
rug(room)
// Enclose the room behind the entrance
for(let s of [-1,1]){
 for(const [z,y,w,h] of [[-.995,2.5,7.01,5],[9.355,2.5,4.29,5],[4.86,.78,4.7,1.56],[4.86,4.68,4.7,.64]])box(room,0x245052,s*7.1,y,z,.22,h,w,0)
 for(let z of [-4,0,8,11])box(room,wood,s*6.9,2.45,z,.24,5,.24)
}
const garden=yard({scene,room,cam,box,group,ball,ring,cyl,wood,green,red,gold,glow,dark,cream,chime})
box(room,wood,0,5.36,3.5,14.4,.2,16.6)
for(let z of [-3,0,3,6,9])box(room,dark,0,5.12,z,14,.28,.25)


for(const m of room.children)if(m.position.y>4.95||m.position.z>4.2||Math.abs(m.position.x)>6.85)m.castShadow=false
const $=s=>document.querySelector(s),panel=$('dialog'),body=$('section')
function show(title,content){$('h2').textContent=title;body.innerHTML=content;keys={};joy=[0,0];if(locked())document.exitPointerLock();lookEnabled=false;stopLook();panel.showModal()}
$('#close').onclick=()=>panel.close()
let ctx,timer,playing=false
function chime(midi){
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=440*2**((midi-69)/12)
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.16,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.45)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+1.5)
}
function play(){
 playing=!playing;clearInterval(timer)
 if(!playing)return
 let seq='3330333035102000444443333223215033303330351020004444433355421000',i=0
 function tick(){let n=+seq[i++%seq.length];if(n){chime([0,72,74,76,77,79][n]);if(i%4===1)chime(n===4?53:n===2?55:48)}}
 tick();timer=setInterval(tick,245)
}

let opened=false,draft='',brew=-1
try{draft=localStorage.snowLetter||''}catch{}
function write(){
 show('给冬天的一封信','<textarea aria-label="信件正文" placeholder="亲爱的你，今夜下雪了……"></textarea><button>封存到本机</button> <button>下载</button><p></p>')
 let field=$('textarea');field.value=draft;field.oninput=()=>draft=field.value
 body.children[1].onclick=()=>{try{localStorage.snowLetter=draft;panel.close();paper.rotation.y=.15}catch{$('section p').textContent='本机存储不可用，请下载信件'}}
 body.children[2].onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([draft],{type:'text/plain'}));a.download='雪夜来信.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
function latte(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=512
 let c=canvas.getContext('2d')
 function oval(x,y,w,h,color,angle=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,7);c.fill()}
 let milk='#fff1cf',brown='#b96b32'
 oval(256,256,400,400,brown)
 for(let i=0;i<3;i++){c.strokeStyle=milk;c.lineWidth=4;c.beginPath();c.arc(256,256,225-i*9,0,7);c.stroke()}
 for(let s of [-1,1]){
 c.beginPath();c.lineWidth=14;c.lineCap='round'
 c.moveTo(256+s*48,207);c.lineTo(256+s*98,137);c.lineTo(256+s*92,94)
 c.moveTo(256+s*89,150);c.lineTo(256+s*135,132);c.stroke()
 oval(256+s*102,219,28,54,milk,s*.98)
 }
 oval(256,280,108,106,milk);oval(256,287,91,89,'#d59150')
 for(let s of [-1,1])oval(256+s*43,275,10,14,'#442119')
 oval(256,332,58,38,milk);oval(256,315,23,17,'#9f3221')
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 let foam=put(cup,new T.Mesh(new T.CircleGeometry(.43,64),new T.MeshBasicMaterial({map})),0,.626,0)
 foam.rotation.x=-PI/2;return foam
}
let foam=latte();foam.visible=false
const stations=[
 ['拆礼物',gift,[-4.5,1.65],1.26,()=>{opened=!opened;chime(opened?84:72)}],
 ['八音盒',music,[-1.92,-.84],1.75,play],
 ['写信',desk,[-4.92,8.55],1.15,write],
 ['做咖啡',bar,[4.95,9.01],1.62,useCoffee]
]
let yaw=.048,pitch=-.075,keys={},joy=[0,0],drag=null
cam.rotation.order='YXZ';cam.position.set(0,2.18,5.1)
function interact(station){
 ctx??=new AudioContext()
 ctx.resume()
 destination=null;station[4]()
}
for(let s of stations){
 s[1].userData.station=s
}
const surprises=extra.map(([g,top],i)=>{
 const toy=group(g,0,.35,0)
 if(i){
 mesh(toy,'star',null,glow,0,0,0)
 }else{
 ball(toy,white,0,-.13,0,.32)
 ball(toy,white,0,.28,0,.23)
 for(let s of [-1,1])ball(toy,dark,s*.09,.33,.2,.031)
 ball(toy,gold,0,.26,.25,.055,.05,.11)
 ring(toy,red,0,.09,0,.22,.054)
 cyl(toy,green,0,.56,0,.02,.32,.22)
 ball(toy,white,0,.73,0,.055)
 }
 let amount=0,open=false
 g.userData.station=['礼物',g,null,0,()=>{
 open=!open;chime(open?79+i*5:67)
 if(open)burst(g.position.x,1,g.position.z)
 }]
 return (dt,t)=>{
 amount=T.MathUtils.clamp(amount+dt*(open?1.8:-1.8),0,1)
 top.rotation.x=-amount*1.94
 top.position.z=-amount*.93
 top.position.y=1+.59*sin(amount*1.94)
 toy.visible=amount>.09
 toy.position.y=.32+amount*(1.22+.055*sin(t*3))
 toy.rotation.y=i?t*1.6:.55*sin(t*3)
 }
})
stand.userData.station=stations[1];const view=r.domElement,ray=new T.Raycaster()
let destination=null,pace=0,seat=0,saved=null,changing=false
// Cut between viewpoints under a short fade, without sweeping the camera.
function cut(action){
 if(changing)return
 stopLook();changing=true;destination=null;pace=0;drag=null;keys={};joy=[0,0]
 const veil=document.createElement('div')
 veil.style.cssText='position:fixed;inset:0;background:#160f19;pointer-events:none'
 document.body.append(veil)
 veil.animate([{opacity:0},{opacity:1}],{duration:130}).onfinish=()=>{
 action()
 cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.updateMatrixWorld()
 veil.animate([{opacity:1},{opacity:0}],{duration:180}).onfinish=()=>{veil.remove();changing=false}
 }
}
function standUp(){
 if(!seat)return
 cam.position.copy(saved.position);yaw=saved.yaw;pitch=saved.pitch
 seat=0;resize()
}
function sit(s){
 cut(()=>{
 if(seat===s){standUp();return}
 if(!seat)saved={position:cam.position.clone(),yaw,pitch}
 seat=s
 cam.position.set(4.55+s*.76,1.94,-.64)
 yaw=s<0?-.08:.135;pitch=.036
 resize();openView()
 })
}
const marker=ring(scene,glow,0,.047,0,.15,.013)
marker.visible=false
function pick(x,y,act){
 if(changing)return
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 const hit=ray.intersectObject(atSea?bay.scene:room).find(h=>{
 for(let n=h.object;n;n=n.parent)if(!n.visible||n.userData.pass)return false
 return true
 })
 let obj=hit?.object
 while(obj&&!obj.userData.station)obj=obj.parent
 view.style.cursor=obj?'pointer':'default'
 if(!act)return
 if(obj){interact(obj.userData.station);return}
 if(atSea&&hit?.object===bay.surface){
 const {x,z}=hit.point
 if(x+.58*z<1.95){bay.splash(x,z);return}
 }
 if(locked())return
 if(hit&&hit.point.y<.06&&hit.point.y>-.04&&free(hit.point.x,hit.point.z)){
 if(!lookEnabled||seat||cam.position.distanceTo(hit.point)>3.9){cut(()=>{standUp();cam.position.set(hit.point.x,atSea?1.55:2.18,hit.point.z)});return}
 destination=hit.point
 marker.position.set(destination.x,.052,destination.z)
 }
}
// Relative mouse look, without edge scrolling or continuous rotation.
let manualPointer=false,enterOnClick=true,lookEnabled=false,lastMouse=null,sensitivity=1
try{sensitivity=T.MathUtils.clamp(Number(localStorage.getItem('snowSensitivity'))||1,.35,2)}catch{}
function stopLook(){lastMouse=null}
const locked=()=>document.pointerLockElement===view
const dot=document.createElement('span')
dot.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:5px;height:5px;border-radius:50%;background:#fff;border:1px solid #593323;pointer-events:none'
dot.hidden=true
document.body.append(dot)
document.addEventListener('pointerlockchange',()=>{
 stopLook();drag=null;dot.hidden=!locked()
 lookEnabled=locked();enterOnClick=!lookEnabled&&!manualPointer
 keys={};destination=null;pace=0
})
function enterFirstPerson(){
 manualPointer=false;enterOnClick=false;stopLook();destination=null
 const fallback=()=>{if(!locked()&&!manualPointer){stopLook();lookEnabled=true;enterOnClick=!!view.requestPointerLock}}
 if(!view.requestPointerLock){fallback();return}
 try{view.requestPointerLock()?.catch(fallback)}catch{fallback()}
}
document.addEventListener('pointerlockerror',()=>{if(!locked()&&!manualPointer){lookEnabled=true;enterOnClick=true}})
document.addEventListener('mousemove',e=>{if(locked())mouseLook(e)})
function mouseLook(e){
 if(changing||panel.open||!lookEnabled){stopLook();return}
 const dx=locked()?e.movementX:lastMouse?e.clientX-lastMouse.x:0
 const dy=locked()?e.movementY:lastMouse?e.clientY-lastMouse.y:0
 lastMouse={x:e.clientX,y:e.clientY}
 const gain=sensitivity*(keys.ControlLeft?.42:1)
 yaw-=dx*.00084*gain
 pitch=T.MathUtils.clamp(pitch-dy*.0007*gain,-1.32,1.05)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.updateMatrixWorld()
}
view.onpointerenter=e=>{
 if(e.pointerType==='mouse'&&!locked())lastMouse={x:e.clientX,y:e.clientY}
}
panel.addEventListener('close',stopLook)
view.onpointerleave=stopLook
window.addEventListener('resize',stopLook)
document.addEventListener('visibilitychange',stopLook)
view.onpointerdown=e=>{if(e.pointerType==="mouse"){if(panel.open)return;if(e.button===0&&!changing&&!locked()&&enterOnClick){enterFirstPerson();return}if(e.button===0&&!changing)pick(locked()?innerWidth/2:e.clientX,locked()?innerHeight/2:e.clientY,true);return}stopLook();if(changing)return;if(!touch||e.pointerId===touch[0]||!drag)drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId];view.setPointerCapture(e.pointerId)}
view.onpointermove=e=>{
 if(e.pointerType==='mouse'){
 if(!locked()){mouseLook(e);pick(e.clientX,e.clientY,false)}
 return
 }
 if(!drag)return
 if(drag[4]!==e.pointerId)return
 let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(lookEnabled&&Math.hypot(dx,dy)>5){destination=null;yaw=drag[2]-dx*.00115;pitch=T.MathUtils.clamp(drag[3]-dy*.00096,-1.32,1.05)}
}
view.onpointercancel=()=>drag=null
function stepView(dx,dy){
 if(Math.max(Math.abs(dx),Math.abs(dy))<42)return
 cut(()=>{
 if(Math.abs(dx)>Math.abs(dy))yaw-=Math.sign(dx)*PI/6
 else pitch=T.MathUtils.clamp(pitch-Math.sign(dy)*PI/12,-1.25,.9)
 })
}
view.onpointerup=e=>{
 if(e.pointerType==="mouse")return
 if(drag&&drag[4]!==e.pointerId)return
 if(drag&&!lookEnabled)stepView(e.clientX-drag[0],e.clientY-drag[1])
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
 pick(e.clientX,e.clientY,true)
 }
 drag=null
}
// A left-side drag moves, a tap still interacts.
let touch=null
view.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.38)touch=[e.pointerId,e.clientX,e.clientY]
},true)
view.addEventListener('pointermove',e=>{
 if(e.pointerId!==touch?.[0])return
 let x=e.clientX-touch[1],y=e.clientY-touch[2],k=Math.max(55,Math.hypot(x,y))
 if(Math.hypot(x,y)>6){joy=[x/k,y/k];if(drag?.[4]===e.pointerId)drag=null}
 e.stopImmediatePropagation()
},true)
view.onlostpointercapture=e=>{if(touch?.[0]===e.pointerId){touch=null;joy=[0,0]}}
window.onkeydown=e=>{
 if(panel.open||changing)return
 if(['Minus','Equal','Digit0'].includes(e.code)){
 sensitivity=e.code==='Digit0'?1:T.MathUtils.clamp(sensitivity*(e.code==='Minus'?.8:1.25),.35,2)
 try{localStorage.setItem('snowSensitivity',String(sensitivity))}catch{}
 return
 }
 if(['KeyM','KeyL'].includes(e.code)&&!e.repeat){
 if(locked()){manualPointer=true;document.exitPointerLock()}
 else if(lookEnabled){manualPointer=true;enterOnClick=false;lookEnabled=false;stopLook()}
 else enterFirstPerson()
 return
 }
 if(e.code==='Escape'&&!locked()&&!seat){manualPointer=false;enterOnClick=true;lookEnabled=false;stopLook();return}
 if(lookEnabled&&e.code==='KeyF'){
 if(!e.repeat)pick(innerWidth/2,innerHeight/2,true)
 return
 }
 if(seat&&['Escape','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown'].includes(e.code)){cut(standUp);return}
 if(!lookEnabled&&['ArrowLeft','ArrowRight','KeyR','KeyF'].includes(e.code)){
 if(!e.repeat)stepView(e.code==='ArrowLeft'?-60:e.code==='ArrowRight'?60:0,e.code==='KeyR'?-60:e.code==='KeyF'?60:0)
 return
 }
 if(e.code==='KeyQ'||e.code==='KeyE'){
 if(!e.repeat)cut(()=>{yaw+=(e.code==='KeyQ'?1:-1)*PI/2})
 return
 }
 if(e.code==='Space'){if(!e.repeat)pick(innerWidth/2,innerHeight/2,true);return}
 keys[e.code]=1
}
window.onkeyup=e=>keys[e.code]=0
window.onblur=()=>{if(!locked())lookEnabled=false;stopLook();destination=null;keys={};drag=null;joy=[0,0];touch=null}
function free(x,z){
 if(atSea)return bay.free(x,z)
 if(z>=10.8)return garden.free(x,z)
 return Math.abs(x)<6.55&&z>-3.94&&z<10.8&&!(z>3&&z<6.8&&Math.abs(x)>5.02)&&!(z<.68&&x<-2.47)&&!(z<.19&&x>2.35)&&!(z<-1.42&&x>=-2.47&&x<-.98)&&!(z<-2&&Math.abs(x)<2.22)&&!(z>9.13&&Math.abs(x)>2.9)
}
function walk(dt){
 if(changing){marker.visible=false;return}
 let turn=(keys.ArrowLeft||0)-(keys.ArrowRight||0)
 let x=joy[0]+(keys.KeyD||0)-(keys.KeyA||0)
 let z=joy[1]+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)
 if(seat&&(x||z)){cut(standUp);return}
 if(turn||x||z)destination=null

 if(lookEnabled)yaw+=turn*dt*.41*sensitivity
 
 const p=cam.position
 let dx=x*cos(yaw)+z*sin(yaw),dz=z*cos(yaw)-x*sin(yaw),remaining=Infinity
 if(destination){
 dx=destination.x-p.x;dz=destination.z-p.z
 remaining=Math.hypot(dx,dz)
 if(remaining<.035){destination=null;dx=dz=0}
 }
 let length=Math.hypot(dx,dz)
 if(length){
 let speed=(lookEnabled?(keys.ShiftLeft?3.1:keys.ControlLeft?.95:1.92):(keys.ShiftLeft?2.1:1.45))*(destination?Math.min(1,remaining*3):Math.min(1,length))
 pace+=(speed-pace)*(1-Math.exp(-12*dt))
 let step=Math.min(remaining,dt*pace)/length
 let a=p.x+dx*step,b=p.z+dz*step,oldX=p.x,oldZ=p.z
 if(free(a,p.z))p.x=a
 if(free(p.x,b))p.z=b
 if(p.x===oldX&&p.z===oldZ)destination=null
 }else pace=0
 marker.visible=!!destination
 cam.rotation.set(pitch,yaw,0,'YXZ')
}

// Each recovered note lights a star on the window garland.
box(room,wood,0,5.04,-4.49,14.3,.51,.42)
for(let s of [-1,1]){
 box(room,wood,s*7,5.04,3.5,.38,.55,16.4)
 box(room,wood,s*6.93,2.5,11.4,.45,5,.45)
 box(room,wood,s*4.6,2.34,11.38,3.6,.16,.42)
 for(let i=-2;i<=2;i++){
 let jar=group(room,s*4.6+i*.58,2.44,11.31)
 cyl(jar,[blue,red,cream,green,gold][i+2],0,.24,0,.18,.48,.21)
 cyl(jar,wood,0,.51,0,.19,.09)
 ring(jar,gold,0,.24,0,.2,.022)
 }
}
box(room,wood,0,5,11.45,14,.65,.45)

for(let s of [-1,1]){
 let nook=group(room,s*6.76,0,4.86)
 nook.rotation.y=-s*PI/2
 windowPair(nook,2.96,4.7,2.8)
 box(nook,cream,0,1.48,.2,4.92,.12,.45)
 for(let i=-9;i<=9;i++)ball(nook,glow,i*.25,4.25-.38*cos(i*.5)**2,.32,.049)
 let fabric=s<0?0x993443:0x246267
 box(nook,wood,0,.32,.75,3.1,.54,1.34,.12)
 box(nook,fabric,0,.76,.74,3.1,.37,1.35,.17)
 box(nook,fabric,0,1.17,.38,3.11,1,.43,.17)
 for(let a of [-1,1]){
 box(nook,fabric,a*1.44,.92,.89,.34,.7,1.26,.16)
 box(nook,a===1?cream:gold,a*.88,1.22,.81,.66,.63,.27,.13).rotation.z=a*.24
 }
 let lamp=group(nook,2,0,.81)
 cyl(lamp,dark,0,.08,0,.35,.15)
 cyl(lamp,gold,0,1.16,0,.04,2.24)
 let shade=cyl(lamp,glow,0,2.24,0,.27,.64,.49,12)
 let bulb=light(lamp,0,1.85,.27,5,4)
 lamp.userData.station=['灯',lamp,[s*4.32,4.86+2*s],2,()=>{bulb.intensity=bulb.intensity?0:5;shade.material=bulb.intensity?glow:mats.get(wood);chime(79)}]
}
light(room,0,3.8,8.4,12,8)
cyl(room,green,0,.011,7,1.94,.024)
ring(room,gold,0,.024,7,1.8,.029)
let stars=[]
for(let i=0;i<5;i++){
 let m=mesh(room,'star',null,0x83532e,3.14+i*.57,4.21-.13*sin(i*PI/4),-3.77)
 m.scale.setScalar(.39);m.userData.pass=true;stars.push(m)
}
let particles=[]
function burst(x,y,z){
 for(let i=0;i<36;i++){
 let a=i*PI/18
 let m=ball(room,i%2?glow:red,x,y,z,.042)
 particles.push({m,x,y,z,a,t:0})
 }
}
const updateBells=ornaments({room,tree,stars,group,cyl,ring,ball,gold,red,dark,chime,glow,burst,finish:()=>{if(!playing)play()}})
// Objects keep their own interaction state. The camera stays under player control.
let bounce=0,stoked=0,candleOn=true
bear.userData.station=['熊',bear,null,0,()=>{
 if(!opened)return
 bounce=1;burst(-4.5,1.94,.4);chime(81);setTimeout(()=>chime(88),180)
}]
hearth.userData.station=['炉火',hearth,null,0,()=>{
 stoked=1;chime(48)
}]
const candleLight=dinner.children.find(m=>m.isPointLight)
dinner.userData.station=['入座',dinner,null,0,()=>sit(seat||-1)]
candlesticks.userData.station=['烛光',candlesticks,null,0,()=>{
 candleOn=!candleOn
 candlesticks.children.filter(m=>m.name==='glow'||candles.includes(m)).forEach(m=>m.visible=candleOn)
 candleLight.intensity=candleOn?7:0
 chime(candleOn?81:69)
}]
let milk=group(bar,1.12,1.15,-.49)
cyl(milk,cream,0,.28,0,.19,.53,.24)
ring(milk,cream,.21,.28,0,.12,.036).rotation.x=0
cyl(milk,cream,-.16,.49,0,.08,.16,.09).rotation.z=.85
ring(milk,gold,0,.54,0,.19,.018)
const steam=Array.from({length:8},()=>ball(cup,new T.MeshBasicMaterial({color:white,transparent:true,depthWrite:false}),0,0,0,.04))
steam.forEach(m=>{m.userData.pass=true;m.castShadow=false})
let stage=0,inspect=0,holding=false
function useCoffee(){
 if(brew>=0)return
 if(stage===2){holding=!holding;chime(holding?86:76);return}
 brew=0;chime(stage?79:72)
}
pot.userData.station=['壶',pot,null,0,()=>{
 if(stage===2&&brew<0){holding=false;stage=0;foam.visible=false;coffee.material=mats.get(dark)}
 useCoffee()
}]
function updateCoffee(dt,t){
 if(brew>=0){
 brew+=dt
 const k=T.MathUtils.smoothstep(brew,0,.6)*(1-T.MathUtils.smoothstep(brew,1.65,2.25))
 const pouringMilk=stage===1
 if(pouringMilk){
 milk.position.set(1.12-.57*k,1.15+1.05*k,-.49+.61*k)
 milk.rotation.z=1.19*k
 }else{
 pot.position.set(-1+.18*k,1.15+1.07*k,.12*k)
 pot.rotation.z=-k*1.04
 }
 stream.position.set(0,pouringMilk?1.95:2.05,.12)
 stream.scale.y=pouringMilk?.68:1
 stream.visible=brew>.58&&brew<1.68
 stream.material=mats.get(pouringMilk?cream:wood)
 if(brew>.62){
 coffee.material=mats.get(wood)
 if(pouringMilk){foam.visible=true;foam.scale.setScalar(T.MathUtils.smoothstep(brew,.62,1.7))}
 }
 if(brew>=2.25){brew=-1;stage++;chime(stage===1?76:84)}
 }
 if(stage===1&&brew<0)milk.position.y=1.15+.045*(1+sin(t*4))
 if(!stage)milk.position.y=1.15
 inspect+=((holding?1:0)-inspect)*(1-Math.exp(-6*dt))
 cup.position.set(0,1.15+.42*inspect,.12+.25*inspect)
 cup.rotation.x=.66*inspect
 steam.forEach((m,i)=>{
 let u=(t*.55+i/8)%1
 m.visible=stage>0;m.material.opacity=.19*sin(u*PI)
 m.position.set(.12*sin(i*3+u*3),.62+u*.78,-.08+u*.16)
 m.scale.setScalar(.036+.06*u)
 })
}
matting(room,mats)
let atSea=false
function switchBay(enter){
 cut(()=>{
 if(seat)standUp()
 atSea=enter
 if(enter){cam.position.set(1.3,1.55,4.6);yaw=0;pitch=-.31}
 else{bay.stop();cam.position.set(0,2.18,22.8);yaw=0;pitch=-.075}
 resize()
 })
}
function seaLetter(send){
 show('投一封漂流瓶','<input maxlength="14" placeholder="写给谁？名字会浮在海面上" style="width:100%;padding:10px"><textarea placeholder="写下你的信"></textarea><button>放入海中</button>')
 const name=body.querySelector('input'),field=body.querySelector('textarea')
 field.value=draft
 body.querySelector('button').onclick=()=>{
 const text=name.value.trim()||field.value.trim().split('\n')[0]||'圣诞快乐'
 draft=field.value;panel.close();send(text)
 }
}
const bay=shore({cam,box,ball,group,cyl,ring,wood,red,cream,glow,chime,letter:seaLetter,audio:()=>ctx,leave:()=>switchBay(false),sit:()=>{
 cut(()=>{
 if(seat){standUp();return}
 saved={position:cam.position.clone(),yaw,pitch};seat=2
 cam.position.set(6.17,1.74,-.45);yaw=.84;pitch=-.14;resize()
 })
}})
let prev=0,openAmount=0
function frame(ms){
 let t=ms*.001,dt=Math.min(.08,t-prev);prev=t
 walk(dt)
 if(atSea){
 bay.update(t,dt)
 r.render(bay.scene,cam)
 return
 }
 if(cam.position.z>26.2)switchBay(true)
 weather(dt,t)
 garden.update(dt,t)
 for(const animate of windows)animate(dt)
 for(const update of surprises)update(dt,t)
 updateBells(dt,t,cam)
 particles=particles.filter(o=>{
 let {m,x,y,z,a}=o,u=o.t+=dt
 if(u>1.5){room.remove(m);return false}
 let k=.047*Math.min(1,u*3)
 m.position.set(x+k*16*sin(a)**3,y+u*.55+k*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),z+.08*sin(a*5))
 m.scale.setScalar(.05*Math.min(1,3-2*u));return true
 })
 if(opened&&!openAmount)burst(-4.5,1.45,.2)
 openAmount=T.MathUtils.clamp(openAmount+dt*(opened?1.8:-1.8),0,1)
 lid.rotation.x=-openAmount*1.94;lid.position.z=-openAmount*.93;lid.position.y=1+.59*sin(openAmount*1.94)
 bear.position.y=.43+openAmount*(1.03+.04*sin(t*4))
 if(playing)doll.rotation.y+=dt*3
 for(let [m,h,v] of snow)m.position.y=(m.position.y+h-dt*v)%h
 bulbs.forEach((b,i)=>b.scale.setScalar(.05+.021*sin(t*3+i)))
 fire.intensity=10+1.4*sin(t*12)+sin(t*19);hearthGlow.material.opacity=.58+.06*sin(t*12)
 flames.forEach((m,i)=>{m.scale.y=(i<9?.47:.26)+.12*sin(t*6+i)+.07*sin(t*11+i*7);m.position.y=.5+m.scale.y*.6;m.rotation.z=.18*sin(t*6+i);m.scale.x=.119+.028*cos(t*7+i*3)})
 candles.forEach((m,i)=>m.rotation.z=.14*sin(t*9+i))
 updateCoffee(dt,t)
 bounce=Math.max(0,bounce-dt*1.25)
 bear.position.y+=.48*sin(bounce*PI)
 bear.rotation.z=.22*sin(bounce*PI*2)
 stoked=Math.max(0,stoked-dt*.18)
 fire.intensity+=stoked*20
 for(const m of flames){m.scale.y*=1+stoked*.8;m.position.y+=.2*stoked}
 r.render(scene,cam)

}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=seat?(cam.aspect<1?78:61):(cam.aspect<1?91:73);cam.updateProjectionMatrix()
 r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)
}
window.onresize=resize;resize();r.setAnimationLoop(frame)




