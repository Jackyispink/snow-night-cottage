import * as T from 'three'
import {fireworks} from './fireworks.js'
import {aura,branch} from './art.js'
export function yard({scene,room,cam,box,group,ball,ring,cyl,wood,green,red,gold,glow,dark,cream,chime}){
 const display=fireworks(scene,cam)
 const wall=0x225057
 for(let s of [-1,1]){
 box(room,wall,4.15*s,2.5,11.58,5.7,5,.2,0)
 box(room,wood,s*1.32,1.92,11.55,.23,3.84,.58)
 }
 box(room,wall,0,4.45,11.58,2.8,1.1,.2,0)
 box(room,wood,0,3.84,11.55,2.9,.24,.58)
 const hinge=group(room,-1.18,0,11.53)
 const door=group(hinge,1.18,0,0)
 box(door,wood,0,1.86,0,2.36,3.72,.18)
 for(let s of [-1,1]){
 for(let y of [.81,2.54])box(door,0x562c23,0,y,s*.098,2.04,y<1?1.18:1.96,.065)
 ball(door,gold,.86,1.69,.205*s,.121)
 ring(door,green,0,2.58,.18*s,.5,.135).rotation.x=0
 for(let i=0;i<10;i++)ball(door,i%2?red:gold,.5*Math.sin(i*.628),2.58+.5*Math.cos(i*.628),.31*s,.058)
 }
 let open=false,angle=0
 hinge.userData.station=['庭院',hinge,null,0,()=>{
 if(Math.abs(cam.position.x)<1.52&&cam.position.z>11&&cam.position.z<14)return
 open=!open;chime(open?67:60)
 }]
 const yard=group(room)
 const snow=new T.MeshBasicMaterial({color:0x9ebedf})
 box(yard,snow,0,-.16,18.5,17,.31,14,0)
 for(let i=0;i<11;i++){
 box(yard,i%2?0x906253:0x845745,0,.003,11.54+i*.76,2.24,.05,.72)
 }
 const pine=new T.MeshBasicMaterial({color:0x123958})
 for(let s of [-1,1]){
 for(let z=12;z<=25;z++)box(yard,wood,s*7.6,.54,z,.16,1.14,.16)
 for(let y of [.42,.92])box(yard,wood,s*7.6,y,18.5,.18,.15,13.3)
 for(let i=0;i<5;i++){
 const g=group(yard,s*(6.1+Math.sin(i*3)),0,13+i*2.85)
 g.scale.setScalar(.7+Math.random()*.49)
 for(let j=0;j<3;j++){
 const r=1.62-j*.35
 const core=new T.Mesh(new T.ConeGeometry(r*.94,2.67,20),pine);core.position.y=1.43+j*.94;g.add(core)
 for(let k=0;k<2;k++){
 let b=new T.Mesh(branch(r*(k?.84:1),k?2.07:2.38,j),k?snow:pine)
 b.position.y=1.48+j*.94+.29*k;g.add(b)
 }
 }
 }
 for(let i=0;i<4;i++){
 const g=group(yard,s*1.68,0,13.45+i*3.03)
 cyl(g,wood,0,.31,0,.085,.68)
 cyl(g,dark,0,.66,0,.23,.08)
 cyl(g,glow,0,.9,0,.145,.42,.15,6)
 cyl(g,red,0,1.22,0,.03,.25,.28,6)
 ball(g,gold,0,1.37,0,.053)
 aura(g,0,.92,0,1.7,.87)
 const pool=new T.Mesh(new T.CircleGeometry(.86,24),new T.MeshBasicMaterial({color:0xffe5ac,transparent:true,opacity:.28}))
 pool.rotation.x=-Math.PI/2;pool.position.y=.009;g.add(pool)
 g.userData.station=['烟花',g,null,0,()=>{if(cam.position.z>11.8){display.start();chime(84)}}]
 }
 }
 for(let x=-7;x<=7;x++)if(Math.abs(x)>1)box(yard,wood,x,.54,24.5,.16,1.14,.16)
 let gateOpen=false,gateAngle=0
 const hinges=[]
 const gateHit=box(yard,new T.MeshBasicMaterial({opacity:0,transparent:true,depthWrite:false}),0,1.14,24.23,3.54,2.28,.03,0)
 gateHit.castShadow=false
 gateHit.userData.station=['海边',gateHit,null,0,()=>{gateOpen=true;chime(84)}]
 for(let s of [-1,1]){
 for(let y of [.42,.92])box(yard,wood,s*4.6,y,24.5,6.1,.15,.18)
 box(yard,snow,s*4.6,1.04,24.5,6.1,.11,.23)
 for(let i=4;i<=15;i++)ball(yard,glow,s*i*.48,.77+.11*Math.cos(i*.72),24.36,.055)
 box(yard,wood,s*1.53,1,24.5,.22,2,.22)
 ball(yard,new T.MeshBasicMaterial({color:0x42eaff}),s*1.53,2,24.5,.19)
 aura(yard,s*1.53,2,24.35,1.8,.88,0x45aeff)
 const hinge=group(yard,s*1.49,0,24.5)
 hinges.push([hinge,s])
 for(let i=0;i<6;i++)box(hinge,wood,-s*(.13+i*.24),.78,0,.206,1.56,.115)
 for(let v of [.25,1.31])box(hinge,wood,-s*.73,v,-.09,1.47,.16,.13)
 ball(hinge,gold,-s*1.28,1,-.2,.099)
 hinge.userData.station=['湾',hinge,null,0,()=>{gateOpen=true;chime(84)}]
 }
 for(let i=0;i<14;i++)box(yard,wood,0,.004,19.9+i*.76,2.24,.05,.72)
 for(let s of [-1,1])for(let i=0;i<4;i++){
 const p=group(yard,s*(5.9+Math.random()),0,26+i*1.56)
 for(let j=0;j<3;j++){cyl(p,pine,0,1.7+j,0,.03,3,1.46-j*.29);cyl(p,snow,0,2.07+j,0,.03,2.4,1.19-j*.22)}
 }
 const friend=group(yard,3.6,0,19)
 for(const [y,r] of [[.6,.78],[1.43,.57],[2.12,.46]])ball(friend,cream,0,y,0,r)
 ring(friend,red,0,1.84,0,.415,.099)
 for(let s of [-1,1])ball(friend,dark,.16*s,2.19,-.425,.047)
 cyl(friend,0xf07b26,0,2.08,-.56,.012,.39,.09).rotation.x=-Math.PI/2
 cyl(friend,dark,0,2.52,0,.53,.07);cyl(friend,dark,0,2.77,0,.33,.49)
 cyl(friend,red,0,2.64,0,.343,.12)
 friend.userData.station=['雪人',friend,null,0,()=>{display.start();chime(79)}]
 // The return side of the cabin.
 for(let y=.24;y<5;y+=.48)for(let s of [-1,1])box(yard,wood,4.18*s,y,11.74,5.55,.47,.24)
 box(yard,wood,0,4.5,11.73,2.84,1.15,.21)
 box(yard,snow,0,5.31,12.13,14.9,.35,.78)
 for(let s of [-1,1]){
 ball(yard,glow,1.78*s,2.8,12,.17)
 aura(yard,1.78*s,2.8,12.05,1.8,.8)
 }
 return {
 free(x,z){
 if(z<12.23)return open&&angle>.93&&Math.abs(x)<.91
 if(z<14.19&&x<-.89&&x>-1.66&&angle>.1)return false
 if(z>=23.85)return gateAngle>.9&&Math.abs(x)<1.2&&z<29
 return z<23.85&&Math.abs(x)<4.32&&Math.hypot(x-3.6,z-19)>1
 },
 update(dt,t){
 angle=T.MathUtils.clamp(angle+(open?dt:-dt)*1.26,0,1)
 hinge.rotation.y=-1.64*T.MathUtils.smoothstep(angle,0,1)
 if(cam.position.z>22.52&&Math.abs(cam.position.x)<1.5)gateOpen=true
 gateHit.visible=!gateOpen
 gateAngle=T.MathUtils.clamp(gateAngle+(gateOpen?dt:-dt),0,1);for(const [m,s] of hinges)m.rotation.y=s*gateAngle*1.57
 display.update(dt,t)
 }
 }
}

