import * as T from 'three'
import {tide} from './tide.js'
import {aura,branch} from './art.js'

export function shore({cam,box,ball,group,cyl,ring,wood,red,cream,glow,chime,leave,sit,letter,audio}){
 const scene=new T.Scene(),water=tide(scene)
 scene.add(new T.HemisphereLight(0xb3ceff,0x594a88,1.12))
 const snow=0xaec9ee,ink=0x302337
 function action(o,fn){o.userData.station=['海',o,null,0,fn]}
 function lamp(x,z){
 const l=group(scene,x,0,z)
 cyl(l,wood,0,1.13,0,.084,2.26)
 cyl(l,ink,0,2.25,0,.24,.12)
 cyl(l,glow,0,2.51,0,.159,.43,.15,6)
 cyl(l,ink,0,2.86,0,.052,.29,.32,6)
 for(let s of [-1,1])box(l,ink,s*.158,2.48,0,.027,.46,.03)
 aura(l,0,2.5,0,2.3,.75)
 const light=new T.PointLight(0xff9445,7,5);light.position.y=2.5;l.add(light)
 }
 const pier=group(scene,5.8,0,-1.8)
 for(let j=0;j<19;j++)box(pier,wood,0,.25,j*.47-4.23,4,.25,.45)
 for(let s of [-1,1]){
 box(pier,snow,s*1.9,.4,0,.2,.13,8.9)
 for(let j=0;j<4;j++)cyl(pier,ink,s*1.8,.06,j*2.65-4,.136,.6)
 }
 lamp(5.67,-5.8);lamp(5.85,3.2)
 const bench=group(pier,.25,.37,1.35)
 for(let i=0;i<4;i++){
 box(bench,wood,i*.21,.6,0,.193,.125,2.72)
 box(bench,wood,.71,.83+i*.23,0,.13,.2,2.72)
 }
 for(let s of [-1,1]){
 box(bench,ink,.38,.27,s*1.12,.49,.59,.14)
 box(bench,wood,.37,.94,s*1.18,.94,.12,.14)
 }
 box(bench,snow,.71,1.66,0,.2,.11,2.74)
 const clear=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
 box(bench,clear,.38,1,0,1.2,1.75,3.2,0)
 action(bench,sit)
 const gate=group(scene,2.2,0,8.7)
 for(let s of [-1,1]){
 box(gate,wood,1.42*s,1.7,0,.23,3.4,.26)
 lamp(2.2+s*1.45,8.25)
 }
 box(gate,wood,0,3.33,0,3.55,.34,.36)
 box(gate,snow,0,3.55,0,3.6,.15,.42)
 ring(gate,0x176145,0,3,-.19,.42,.13).rotation.x=0
 box(gate,clear,0,1.65,0,2.86,3.3,.08,0)
 action(gate,leave)
 for(let i=0;i<26;i++)box(scene,wood,2.2,.09,8.65+i*.61,2.4,.12,.59)
 for(let sign of [-1,1])for(let i=0;i<13;i++){
 let x=2.2+sign*(3.32+Math.random()*1.81),z=11+i*1.24
 for(let j=0;j<3;j++){
 cyl(scene,0x133248,x,1.48+j*1.42,z,.03,3.3,2.1-j*.4)
 cyl(scene,snow,x,1.85+j*1.42,z,.032,2.65,1.75-j*.34)
 }
 box(scene,wood,2.2+sign*1.36,.41,z,.12,.84,.12)
 ball(scene,glow,2.2+sign*1.36,.9,z,.092)
 aura(scene,2.2+sign*1.36,.89,z,.9)
 }
 box(scene,wood,2.2,2,26,7,4,4)
 for(let i of [-1,1])box(scene,glow,2.2+i*1.7,2.23,23.93,1.12,1.43,.1)
 cyl(scene,snow,2.2,5,26,.1,3,6,4).rotation.y=Math.PI/4
 const meteor=group(scene)
 meteor.userData.pass=true
 for(let i=0;i<16;i++)ball(meteor,glow,i*.19,i*.07,0,.051-i*.003)
 
 for(let i=0;i<30;i++){
 const x=10.4+Math.random()*6,z=i-16
 const p=group(scene,x,0,z);p.scale.setScalar(.68+Math.random()*.85)
 for(let j=0;j<3;j++){
 for(let k=0;k<2;k++){
 let m=new T.Mesh(branch((1.85-j*.37)*(k?.83:1),k?2.55:2.9,j),new T.MeshStandardMaterial({color:k?snow:0x103247}))
 m.position.y=1.8+j*1.08+.27*k;p.add(m)
 }}
 }
 for(let j=0;j<52;j++){
 const z=-4-j*.42,x=3.4-.55*(z+4)+Math.random()*2,r=.18+Math.random()*.82
 const rock=new T.Mesh(new T.DodecahedronGeometry(r,0),new T.MeshStandardMaterial({color:ink}))
 rock.position.set(x,.04,z);scene.add(rock)
 ball(scene,snow,x,r*.68,z,r*.81,r*.21,r*.74)
 }
 const shell=group(scene,1.68,.077,.85)
 const nacre=new T.MeshBasicMaterial({color:0x86ffff})
 ball(shell,new T.MeshStandardMaterial({color:0x90bedf,emissive:0x215477}),0,0,-.147,.244,.048,.173)
 for(let i=-6;i<=6;i++){
 const a=i*.161
 ball(shell,i%2?nacre:cream,Math.sin(a)*.16,.02,Math.cos(a)*-.16,.024,.036,.19).rotation.y=-a
 }
 aura(shell,0,.11,0,1,.53,0x17eaff)
 let shellTime=-10,time=0
 action(shell,()=>{shellTime=time;chime(86);setTimeout(()=>chime(93),315);water.splash(shell.position.x,shell.position.z)})
 const bottle=group(scene,2.85,.13,1.06)
 const glass=new T.MeshStandardMaterial({color:0x3cf6cc,transparent:true,opacity:.52,depthWrite:false})
 cyl(bottle,glass,0,0,0,.122,.44)
 cyl(bottle,glass,0,.27,0,.065,.13,.12)
 cyl(bottle,wood,0,.37,0,.048,.12)
 cyl(bottle,cream,0,0,0,.064,.34)
 ring(bottle,red,0,0,0,.069,.025)
 aura(bottle,0,0,0,.8,.58,0x25efda)
 bottle.rotation.z=1.49
 let launched=-100,message
 function release(text){
 if(!text.trim())return
 launched=time;chime(79)
 if(message){scene.remove(message);message.geometry.dispose();message.material.dispose()}
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=164
 const c=canvas.getContext('2d');c.fillStyle='#fff';c.font='bold 112px serif';c.textAlign='center'
 c.fillText(Array.from(text.trim()).slice(0,14).join(''),384,126,720)
 const data=c.getImageData(0,0,768,164).data,coords=[]
 for(let y=0;y<164;y+=3)for(let x=0;x<768;x+=3)if(data[(y*768+x)*4+3]>100)coords.push((x-384)*.009,0,(y-82)*.024)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 message=new T.Points(geo,new T.PointsMaterial({color:0xc6afff,transparent:true,blending:T.AdditiveBlending,size:.047,depthWrite:false}))
 message.position.set(-.15,.19,-4);message.userData.pass=true;scene.add(message)
 }
 action(bottle,()=>letter(release))
 let waves=null
 function sound(){
 const ctx=audio();if(!ctx||waves)return
 const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 src.buffer=noise;src.loop=true;filter.type='lowpass';gain.gain.value=0
 src.connect(filter).connect(gain).connect(ctx.destination);src.start();waves={filter,gain,src}
 }
 let last=new T.Vector3(),side=1
 const dust=new Float32Array(1200)
 for(let i=0;i<dust.length;i+=3){dust[i]=Math.random()*34-18;dust[i+1]=Math.random()*10;dust[i+2]=Math.random()*30-20}
 const flakes=new T.BufferGeometry();flakes.setAttribute('position',new T.BufferAttribute(dust,3))
 const fall=new T.Points(flakes,new T.PointsMaterial({size:.022,color:0xe1eaff,transparent:true,opacity:.69}))
 fall.userData.pass=true;scene.add(fall)
 return {
 scene,surface:water.surface,splash:water.splash,
 stop(){if(waves){waves.src.stop();waves=null}},
 free(x,z){return z<9.2&&z>-8&&x+.58*z>-1.35&&x<7.5&&!(x>5.65&&z>-1.92&&z<1.06)},
 update(t,dt){
 time=t
 const travel=t%21
 meteor.visible=travel<1.8
 meteor.position.set(14-travel*14,10-travel*5,-34)
 water.update(t,cam);sound()
 const p=cam.position
 if(waves){
 const k=.55+.4*Math.sin(t*1.25)
 waves.filter.frequency.value=420+800*k
 waves.gain.gain.value=(.042+.11*k)*Math.min(1,4/Math.max(1,p.x+.58*p.z))
 }
 if(p.distanceTo(last)>.4){
 last.copy(p);side*=-1
 if(p.x+.58*p.z<3.7)water.splash(p.x+side*.115,p.z)
 }
 if(p.z>8.02&&Math.abs(p.x-2.2)<1.4)leave()
 for(let i=1;i<dust.length;i+=3)dust[i]=(dust[i]+10-dt*(.21+i%7*.07))%10
 flakes.attributes.position.needsUpdate=true
 let age=t-shellTime
 const u=Math.min(1,age/3)
 shell.position.y=.077+.92*Math.sin(u*Math.PI);shell.rotation.y=u*Math.PI*2
 shell.rotation.x=Math.sin(u*Math.PI)
 let a=t-launched
 if(a<14){
 bottle.position.set(2.85-.7*a,.19+.07*Math.sin(4*a),1.06-.66*a)
 bottle.rotation.z=1.48+.11*Math.sin(t*3)
 message.material.opacity=T.MathUtils.smoothstep(a,2,4)*(1-T.MathUtils.smoothstep(a,9,13))
 message.position.y=.18+.037*Math.sin(t*3)
 }else bottle.position.set(2.85,.13,1.06)
 }
 }
}
