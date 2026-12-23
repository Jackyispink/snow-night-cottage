import * as T from 'three'
import {aura} from './art.js'
export function ornaments({room,tree,stars,group,cyl,ring,ball,gold,red,dark,chime,glow,burst,finish}){
 const notes=[72,76,79,81,84],off=stars[0].material
 let shake=0,active=false,landed=0,claimed=0
 const bells=stars.map((star,i)=>{
 const b=group(room);b.visible=false
 cyl(b,gold,0,0,0,.077,.215,.154)
 ring(b,gold,0,-.095,0,.145,.024)
 ring(b,gold,0,.14,0,.056,.018).rotation.x=0
 ball(b,dark,0,-.117,0,.045)
 for(let s of [-1,1])ball(b,red,s*.066,.125,0,.077,.04,.032).rotation.z=s*.42
 const halo=aura(b,0,.1,0,.82,.57)
 const state={b,halo,phase:'hidden',i}
 state.take=()=>{
 if(!['bounce','rest'].includes(state.phase))return
 state.phase='fly';state.age=0;state.from=b.position.clone()
 state.target=stars[claimed];chime(notes[claimed++])
 }
 b.userData.station=['铃',b,null,0,state.take]
 return state
 })
 tree.userData.station=['树',tree,null,0,()=>{
 if(shake>0)return
 shake=1;chime(88)
 if(active){
 bells.forEach(s=>{if(s.phase==='rest')s.take()})
 return
 }
 active=true;claimed=landed=0
 stars.forEach(m=>m.material=off)
 const targets=[[-5.36,1.5],[-3.86,2.1],[-2.81,.68],[-1.98,1.78],[-1.4,.12]]
 bells.forEach((s,i)=>{
 const [x,z]=targets[i],a=(i-2)*.45,h=1.65+Math.random()*2.28
 Object.assign(s,{phase:'drop',age:-i*.16,flight:.77+Math.random()*.29,
 x:x+Math.random()*.36-.18,z:z+Math.random()*.38-.19,
 origin:new T.Vector3(-4.9+Math.sin(a),h,-2.35+Math.cos(a)*(1.8-h*.31)),
 spin:Math.random()*5+4})
 s.b.scale.setScalar(1);s.b.visible=false
 })
 }]
 return (dt,t,cam)=>{
 shake=Math.max(0,shake-dt);tree.rotation.z=Math.sin(t*20)*shake*.073
 for(const s of bells){
 const {b,i}=s
 if(s.phase==='hidden')continue
 s.age+=dt
 if(s.age<0)continue
 b.visible=true;s.halo.material.opacity=.52+.22*Math.sin(4*t+i)
 if(s.phase==='drop'){
 const u=Math.min(1,s.age/s.flight)
 b.position.lerpVectors(s.origin,new T.Vector3(s.x,.17,s.z),u)
 b.position.y+=4.6*u*(1-u)
 b.rotation.z=s.spin*u
 if(u===1){
 s.phase='bounce';s.v=1.7+Math.random();s.age=0;s.dx=(Math.random()-.5)*1.3;s.dz=.28+Math.random()*.5;chime(notes[i])
 }
 }else if(s.phase==='bounce'){
 s.v-=dt*10;b.position.y+=s.v*dt
 b.position.x+=dt*s.dx;b.position.z+=dt*s.dz
 b.rotation.z*=Math.exp(-dt*6)
 if(b.position.y<.17){
 s.v*=-.41;b.position.y=.17;s.dx*=.54;s.dz*=.54
 if(s.v<.35)s.phase='rest'
 }
 }else if(s.phase==='rest'){
 b.rotation.z=.09*Math.sin(i+t*2)
 if(Math.hypot(cam.position.x-b.position.x,cam.position.z-b.position.z)<.87)s.take()
 }else if(s.phase==='fly'){
 const u=Math.min(1,s.age/1.32)
 b.position.lerpVectors(s.from,s.target.position,u)
 b.position.y+=4.6*u*(1-u);b.rotation.y=u*Math.PI*4;b.scale.setScalar(1-.66*u)
 if(u===1){
 b.visible=false;s.phase='hidden';s.target.material=glow
 if(++landed===5){active=false;burst(4.27,3.35,-3.54);finish()}
 }
 }
 }
 }
}
