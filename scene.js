import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './rounded.js'
export function mount(target){
const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(460,372,false);target.prepend(r.domElement)
const s=new T.Scene(),cam=new T.OrthographicCamera(-5,5,3.087,-5.0,.1,100);cam.position.z=15
let assembly=new T.Group();s.add(assembly)
function light(x,y,z,c,n){let a=new T.DirectionalLight(c,n);a.position.set(x,y,z);s.add(a)}
s.add(new T.HemisphereLight(0xe8f4ff,0x516184,.67))
light(-3,6,4,0xe1edff,3.4);light(6,1,-.2,0x98caff,2.8);light(2,4,-2,0xffad6a,3)
const mat=(color,metalness=.2,roughness=.43)=>new T.MeshStandardMaterial({color,metalness,roughness})
const steel=mat(0x98adc4,.6),edge=mat(0x8da2b8,.57),dark=mat(0x101d32,.25),panel=mat(0x142d46),gold=mat(0xe6aa5d,.56),rubber=mat(0x080809,0),orange=new T.MeshBasicMaterial({color:0xffab47}),cyan=new T.MeshBasicMaterial({color:0x66ebf1})
const red=mat(0x526d90,.25,.5)
let e=document.createElement('canvas');e.width=512;e.height=256
let paint=e.getContext('2d');paint.fillStyle='#14151b';paint.fillRect(0,0,512,256)
for(let [x,y,w,h,color] of [[0,50,510,22,'#e2ecff'],[35,70,19,116,'#ffeece'],[210,110,180,5,'#fff'],[305,25,90,50,'#ffe4d7'],[460,56,15,155,'#e8f3ff'],[5,202,300,12,'#9f4d2c']]){paint.fillStyle=color;paint.fillRect(x,y,w,h)}
let env=new T.CanvasTexture(e);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;s.environment=env;s.environmentIntensity=.74
steel.roughness=.26;edge.roughness=.3

const tex=document.createElement('canvas');tex.width=1024;tex.height=128;let c=tex.getContext('2d')
c.fillStyle='#e7f3ff';c.fillRect(0,0,1024,128)
for(let i=0;i<45000;i++){c.fillStyle=Math.random()<.5?'#fff7':'#24130940';c.fillRect(Math.random()*1024,Math.random()*128,Math.random()*3,1)}
for(let i=0;i<9000;i++){c.fillStyle=Math.random()<.5?'#110a0880':'#ffebe780';c.fillRect(Math.random()*1024,Math.random()*128,Math.random()*2.5,1.7)}
for(let i=0;i<1950;i++){
 let x=Math.random()*1024,y=Math.random()*128
 c.fillStyle=i%3?'#13070048':'#fcdfa690'
 c.fillRect(x,y,Math.random()*6+.1,Math.random()*.7+.2)
}
for(let i=0;i<145;i++){c.fillStyle='#18080025';c.fillRect(i*7,Math.random()*90,.6,40)}
let ao=c.createLinearGradient(0,0,0,128)
for(let a of [0,1])for(let [dist,color] of [[0,'#1d0a05aa'],[.024,'#27090000'],[.064,'#36110811'],[.09,'#140605bb'],[.15,'#120602a0'],[.172,'#00000000'],[.25,'#1007009a']])ao.addColorStop(Math.abs(a-dist),color)
c.fillStyle=ao;c.fillRect(0,0,1024,128)
let grain=c.getImageData(0,0,1024,128)
for(let i=0;i<grain.data.length;i+=4){let n=(Math.random()-.53)*48;for(let k=0;k<3;k++)grain.data[i+k]+=n}
c.putImageData(grain,0,0)
red.map=new T.CanvasTexture(tex);red.map.colorSpace=T.SRGBColorSpace;red.map.repeat.set(2,1);red.map.wrapS=T.RepeatWrapping;red.bumpMap=red.map;red.bumpScale=.025
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,48)
function add(geo,x,y,z,w,h,d,m,rot=0){let a=new T.Mesh(geo,m);a.scale.set(w,h,d);a.position.set(x,y,z);a.rotation.z=rot;assembly.add(a);return a}
const smooth=new Map()
function box(x,y,z,w,h,d,m,rot=0){
 if(w<.22||h<.16)return add(cube,x,y,z,w,h,d,m,rot)
 const size=[w,h,d].join(':')
 if(!smooth.has(size))smooth.set(size,new RoundedBoxGeometry(w,h,d,2,Math.min(.085,d*.46)))
 return add(smooth.get(size),x,y,z,1,1,1,m,rot)
}
const rod=(x,y,z,len,rad,m)=>add(cyl,x,y,z,rad,len,rad,m,Math.PI/2)
function dot(x,y,z,rad,m){let a=add(cyl,x,y,z,rad,.06,rad,m);a.rotation.x=Math.PI/2;return a}
for(let j=0;j<3;j++){
let y=1.37-j*1.24
let shape=new T.LatheGeometry([[0,-4.44],[.48,-4.44],[.56,-4.426],[.62,-4.36],[.635,-4.24],[.635,4.24],[.62,4.36],[.56,4.426],[.48,4.44],[0,4.44]].map(([x,y])=>new T.Vector2(x,y)),56)
for(let k=0;k<shape.attributes.uv.count;k++)shape.attributes.uv.setY(k,shape.attributes.position.getY(k)/8.88+.5)
const skinRed=red.clone()
skinRed.bumpScale=.019;skinRed.roughness=.36;skinRed.metalness=.43
skinRed.map=red.map.clone();skinRed.map.offset.x=j*.18;skinRed.map.needsUpdate=true
add(shape,0,y,0,1,1,1,skinRed,Math.PI/2)

for(let side of [-1,1]){
rod(side*4.17,y,0,.018,.64,mat(0x9cb8d4))
rod(side*4.01,y,0,.036,.642,orange)
rod(side*3.93,y,0,.018,.642,steel)
rod(side*3.38,y,0,.58,.681,dark)
for(let i of [-1,1])rod(side*3.38+i*.245,y,0,.026,.696,steel)
}
}
for(let f of [-1,1]){
box(f*3.38,.11,.65,.57,3.33,.1,dark)
for(let i of [-1,1])box(f*3.38+i*.24,.1,.714,.018,3.32,.02,steel)
box(f*3.38,.55,.72,.61,.63,.1,steel);box(f*3.38,.55,.8,.45,.47,.12,dark)
for(let i=-2;i<=2;i++)box(f*3.38,.55+.085*i,.88,.36,.025,.02,steel)
}
box(0,.56,.81,5.43,2.66,.26,dark);box(0,.56,.956,5.29,2.52,.06,edge);box(0,.56,1.01,5.18,2.41,.08,panel)
box(0,.8,1.12,3.58,1.59,.18,steel);box(0,.8,1.22,3.43,1.45,.07,rubber)
for(let side of [-1,1]){
for(let y of [-.42,1.55]){dot(side*2.38,y,1.12,.108,gold);box(side*2.38,y,1.16,.14,.035,.02,dark,.6)}
for(let j=0;j<3;j++){box(side*2.15,.56+.29*j,1.13,.44,.218,.07,dark);box(side*2.15,.56+.29*j,1.18,.3,.089,.025,j===1?cyan:orange)}
for(let j=0;j<7;j++){box(side*(1.9+.078*j),.1,1.1,.033,.21,.07,gold)}
for(let j=0;j<5;j++)box(side*2.12,1.33+.04*j,1.1,.43,.015,.02,edge)
}
for(let i=-2;i<=2;i++){dot(.84*i,-.51,1.16,.239,edge);dot(.84*i,-.51,1.22,.194,gold);dot(.84*i,-.51,1.27,.166,rubber)}
for(let k of [-1,1]){
for(let i=-1;i<=1;i++){
rod(4.28*k,1.37-(i+1)*1.24,.01,.04,.644,steel)
for(let l=0;l<3;l++)rod((3.79+.05*l)*k,1.37-(i+1)*1.24,0,.018,.636,mat(0x2c415d))
}
for(let j=0;j<4;j++)box(k*(1.9+j*.115),-.15,1.128,.078,.195,.045,steel)
for(let j=0;j<6;j++)box(k*2.51,.4+.11*j,1.115,.075,.026,.02,gold)
for(let j of [-1,1])dot(k*1.66,.8+j*.69,1.26,.039,edge)
}
// Wear on brushed metal housings, inspection lights and recessed trim
const finish=document.createElement('canvas');finish.width=512;finish.height=256
let f=finish.getContext('2d');f.fillStyle='#ccc';f.fillRect(0,0,512,256)
for(let i=0;i<7000;i++){f.fillStyle=i%2?'#0002':'#fff5';f.fillRect(Math.random()*512,Math.random()*256,Math.random()*23,.55)}
for(let m of [edge,steel,dark,panel]){m.bumpMap=new T.CanvasTexture(finish);m.bumpScale=.012;m.roughnessMap=m.bumpMap;m.roughness+=.1}
for(let side of [-1,1]){
 for(let y of [-.97,1.25]){box(side*3.38,y,.72,.46,.24,.08,steel);dot(side*3.38,y,.78,.077,rubber);dot(side*3.38,y,.81,.05,edge)}
 for(let y of [-.42,1.55]){dot(side*2.38,y,1.18,.079,steel);box(side*2.38,y,1.22,.12,.022,.012,dark,side*.75)}
 for(let j=0;j<4;j++){
 let x=side*(1.84+.17*j)
 box(x,-.44,1.13,.09,.16,.07,dark)
 box(x,-.415,1.18,.044,.069,.03,gold)
 }
 for(let j=0;j<4;j++)box(side*1.18,1.675-j*.047,1.094,.65,.013,.022,gold)
}
const leads=[]
const toneColors=[0xbf1711,0xf0a304,0xe0dacf,0x1267cc,0x15963b]
const brass=mat(0xe3a569,.74,.26),gun=mat(0x36465c,.66,.32)
const V=(x,y,z)=>new T.Vector3(x,y,z)
function part(group,shape,m,x,y,z){
 const obj=new T.Mesh(shape,m);obj.position.set(x,y,z);group.add(obj);return obj
}
function ring(group,x,y,z,r,h,m){
 return part(group,new T.CylinderGeometry(r,r,h,32),m,x,y,z)
}
for(let i=0;i<5;i++){
 const dx=i-2,X=dx*1.775,x=dx*.84,bend=dx===0?.12:dx*.065
 const m=mat(toneColors[i],.08,.31)
 const top=new T.CubicBezierCurve3(V(x,-.5,1.41),V(x,-1.45,2.02),V(X+bend,-1.95,1.65),V(X,-2.975,1.7))
 const width=.176
 part(assembly,new T.TubeGeometry(top,42,width,24,false),m,0,0,0)
 const lower=new T.Group();assembly.add(lower);lower.position.set(X,-4.06,1.7)
 ring(lower,0,.55,0,width,1.1,m)
 ring(lower,0,.978,0,.078,.27,brass)
 for(let j=-1;j<=1;j++)ring(lower,.04*j,1.115,0,.016,.15-Math.abs(j)*.04,brass)
 ring(assembly,X,-3.001,1.7,.081,.075,brass)
 ring(assembly,X,-4.195,1.7,.29,.63,rubber)
 for(let [y,r,h,material] of [[-3.83,.221,.1,gun],[-3.92,.27,.07,edge],[-4.04,.306,.16,gun],[-4.14,.315,.038,edge],[-4.24,.302,.125,m],[-4.42,.306,.13,gun],[-4.51,.278,.07,rubber]])ring(assembly,X,y,1.7,r,h,material)
 for(let j=0;j<11;j++){let a=Math.PI*j/10;ring(assembly,X+.304*Math.cos(a),-4.39,1.7+.304*Math.sin(a),.012,.136,steel)}
 const pin=ring(assembly,x,-.572,1.47,.209,.16,brass);pin.rotation.x=.38
 let led=part(assembly,new T.SphereGeometry(.046,12,8),new T.MeshBasicMaterial({color:0xffffff}),X,-4.03,2.009)
 for(let j=0;j<4;j++)ring(lower,0,.30+.075*j,0,.202-j*.006,.052,rubber)
 leads.push({m,lower,led})
}
let severed=-1,cutAt=0
function select(k){leads.forEach(({m,led},i)=>{m.color.setHex(toneColors[i]).multiplyScalar(k<0||k===i?1:.23);m.emissive.setHex(k===i?toneColors[i]:0);m.emissiveIntensity=.32;led.visible=k===i})}
select(-1)
// Surface wear and markings from the original BLAST X concept.
const atlas=new T.TextureLoader().load('/cover.png',()=>maps.forEach(fn=>fn()))
atlas.colorSpace=T.SRGBColorSpace
function skin(u,v,w,h){
 let m=atlas.clone();m.offset.set(u/1122,1-(v+h)/1402);m.repeat.set(w/1122,h/1402)
 const update=()=>{m.image=atlas.image;m.needsUpdate=true}
 if(atlas.image)update();else atlas.source && maps.push(update)
 return m
}
const maps=[]

const plate=mat(0xe7ddd3,.29,.59);plate.map=skin(316,570,494,210)
plate.emissiveMap=plate.map;plate.emissive.setScalar(.21)
part(assembly,new T.PlaneGeometry(5.23,2.17),plate,0,.745,1.24)
const black=mat(0x100e0c,.22,.41)
box(0,.82,1.26,3.74,1.65,.09,black)
for(let side of [-1,1]){
 for(let j of [0,1])box(side*2.19,.65+.51*j,1.28,.25,.074,.045,j===1?orange:cyan)
 for(let j of [-1,1])dot(side*1.77,.82+j*.702,1.33,.052,steel)
}
const lamp=new T.PointLight(0xff5020,.85,3.1);lamp.position.set(.2,.72,1.96);s.add(lamp)

const flash=new T.PointLight(0xff7822,0,10);flash.position.set(0,0,3);s.add(flash)

const bits=[],cache=[steel,edge,red,red,dark,panel,rubber]
function shardMaterial(i){return cache[i%cache.length]}
for(let j=0;j<12;j++){
 let face=new T.Shape()
 let n=3+j%5
 for(let k=0;k<n;k++){let a=k*Math.PI*2/n,rad=.58+Math.random()*.65;face[k?'lineTo':'moveTo'](Math.cos(a)*rad,Math.sin(a)*rad)}
 face.closePath()
 let geo=new T.ExtrudeGeometry(face,{depth:.17,bevelEnabled:true,bevelThickness:.032,bevelSize:.04,bevelSegments:1})
 let inst=new T.InstancedMesh(geo,shardMaterial(j),9)
 inst.frustumCulled=false;inst.visible=false;s.add(inst)
 bits.push(inst)
}
let debris=[],temp=new T.Object3D()
function scatter(){
 debris=Array.from({length:108},(_,i)=>{
 const a=i*2.39996,v=2+Math.random()*16,k=.045+Math.random()**2*.28
 return {x:Math.sin(a)*Math.random()*2.4,y:.46+Math.cos(a)*.63,z:0,vx:Math.sin(a)*v,vy:Math.cos(a)*v+1,vz:Math.random()*4,k,angle:a,delay:Math.random()*.067,spin:Math.random()*23-11,bounce:0}
 })
 bits.forEach(b=>b.visible=true)
}
function updateDebris(dt,u){
 for(let i=0;i<debris.length;i++){
 const p=debris[i]
 let d=dt
 while(d>.0001&&u>p.delay){
 let h=Math.min(.012,d);d-=h
 p.vy-=19*h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;p.angle+=p.spin*h
 if(p.y<-4.42+p.k&&p.vy<0){
 p.y=-4.42+p.k;p.vy*=-.33;p.vx*=.60;p.spin*=.55;p.bounce++
 if(Math.abs(p.vy)<.25){p.vy=p.vx=p.spin=0}
 }
 }
 let scale=u<p.delay?0:p.k*(1+.055*p.z)
 temp.position.set(p.x,p.y,Math.min(9,p.z));temp.rotation.set(p.angle,p.angle*.5,p.angle*1.26)
 temp.scale.set(scale*1.45,scale*.8,scale);temp.updateMatrix();bits[i%12].setMatrixAt(Math.floor(i/12),temp.matrix)
 }
 bits.forEach(b=>b.instanceMatrix.needsUpdate=true)
}
let began=performance.now(),blast=0,frame=0,x=0,y=0,previous=0
target.parentElement.addEventListener('pointermove',e=>{let b=target.getBoundingClientRect();x=((e.clientX-b.left)/b.width-.5)*.19;y=((e.clientY-b.top)/b.height-.5)*.11})
target.parentElement.addEventListener('pointerleave',()=>{x=y=0})
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(t){
 requestAnimationFrame(draw)
 if(document.hidden||t-frame<(blast?14:32))return
 frame=t
 let u=(t-began)/1000
 if(!reduce){assembly.rotation.y+=((x*.6+Math.sin(u*1.18)*.022+.031)-assembly.rotation.y)*.14;assembly.rotation.x+=(-y*.6+.017*Math.sin(u)-assembly.rotation.x)*.12}
 if(blast){
 const t0=Math.max(0,(t-blast)/1000);updateDebris(Math.max(0,t0-previous),t0);previous=t0
 flash.intensity=115*Math.exp(-4*t0)
 cam.position.x=Math.sin(t0*76)*.23*Math.exp(-7*t0)
 cam.position.y=Math.cos(t0*105)*.17*Math.exp(-9*t0)
 }
 leads.forEach(({lower},i)=>{
 let u=reduce?1:Math.min(1,(t-cutAt)/610),a=i===severed?1-Math.cos(11*u)*Math.exp(-5*u):0
 lower.rotation.z=a*(i%2?-.38:.38);lower.position.y=-4.06-.32*a
 })
 r.render(s,cam)
}
draw(performance.now())
return {select,cut(i){severed=i;cutAt=performance.now()},reduce(v){reduce=v},explode(){if(reduce)return;blast=performance.now();previous=0;assembly.visible=false;scatter()},reset(){severed=-1;select(-1);blast=0;assembly.visible=true;flash.intensity=0;bits.forEach(b=>b.visible=false);cam.position.set(0,0,15)}}
}

