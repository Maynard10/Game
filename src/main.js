import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),R=$('c').getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas:$('c'),antialias:true}):fallback(),scene=new T.Scene,cam=new T.PerspectiveCamera(60,1,.08,360),{sin,cos,abs,min,max,PI}=Math,clamp=T.MathUtils.clamp
let seed=271;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
scene.fog=new T.FogExp2(0xffd197,.009)
scene.background=new T.Color(0xffd197)
scene.add(new T.HemisphereLight(0xfff5ef,0xffc69c,1.64))
const sunOffset=new T.Vector3(18,32,-16)
let sun=new T.DirectionalLight(0xffe2b0,2.27);sun.position.set(-40,50,-35);scene.add(sun)
if(R.isWebGLRenderer){
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;scene.add(sun.target)
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.5,far:94})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00045;sun.shadow.normalBias=.048
}
const lit=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.87})
function geo(g,col,x,y,z,rx=0,ry=0,rz=0){
g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');let a=new Float32Array(g.attributes.position.count*3),k=new T.Color(col);for(let i=0;i<a.length;i+=3)k.toArray(a,i);g.setAttribute('color',new T.BufferAttribute(a,3));return g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)}
function box(x,y,z,w,h,d,col,rz=0,rx=0,ry=0){return geo(new T.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz)}
function batch(arr,parent=scene){let m=new T.Mesh(mergeGeometries(arr),lit);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let sky=new T.Mesh(new T.SphereGeometry(310,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 tint;
varying vec3 v;
float hash21(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise2(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash21(a),hash21(a+vec2(1,0)),b.x),mix(hash21(a+vec2(0,1)),hash21(a+vec2(1)),b.x),b.y);
}
void main(){
 vec3 p=normalize(v);
 float d=length(p-normalize(vec3(.21,.225,-1.)));
 vec3 c=mix(vec3(1.,.817,.592),vec3(.11,.46,.76),smoothstep(.01,.61,p.y));
 vec2 q=p.xz/max(.055,p.y)*vec2(1.2,2.3);
 float clouds=.55*noise2(q)+.28*noise2(q*2.1)+.17*noise2(q*4.5);
 c=mix(c,vec3(1.,.92,.83),.59*smoothstep(.51,.78,clouds)*smoothstep(.04,.28,p.y));
 gl_FragColor=vec4(c*tint+vec3(1.,.79,.49)*(.48*exp(-6.*d)+.95*(1.-smoothstep(.031,.035,d))),1.);
}
`}))
scene.add(sky)
let sand=texture(2048,2048,g=>{g.scale(2,2);g.fillStyle='#ca8c58';g.fillRect(0,0,1024,1024)
for(let i=0;i<150000;i++){g.fillStyle=rnd()<.52?'#632c1218':'#ffe5b734';g.fillRect(rnd()*1024,rnd()*1024,1+rnd()*4,rnd()*7)}
for(let x of [170,300,431,580,719,851])for(let i=0;i<900;i++){g.fillStyle=rnd()<.65?'#5e291207':'#ffdcab09';g.fillRect(x+(rnd()+rnd()-1)*45,rnd()*1024-60,1+8*rnd(),40+rnd()*100)}
// Tread impressions across the three racing lines, tiled along the route.
for(let center of [218,512,806])for(let side of [-1,1]){
 for(let row=0;row<128;row++){
  let y=row*8,x=center+side*76+6*sin(y*PI/512+center)
  g.fillStyle='rgba(76,36,15,.085)';g.fillRect(x-16,y,32,8)
  for(let k of [-1,1]){
   g.save();g.translate(x+k*7,y+4);g.rotate(k*.38)
   g.fillStyle='rgba(63,29,16,.102)';g.fillRect(-7,-1,14,2.6);g.restore()
  }
 }
}
for(let i=0;i<1800;i++){g.fillStyle='#60261055';g.fillRect(rnd()*1024,rnd()*1024,2+rnd()*5,rnd()*4)}})
sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.anisotropy=8
const names=['Hẻm đá đỏ','Cồn cát vàng','Đèo gió','Thung lũng tím','Dốc lửa','Đèo sương','Vực hoàng hôn','Tâm bão']
const distances=[2400,1600,1800,2000,2100,2250,2400,2600]
let level=0,end=2400,world=new T.Group,objects=[],boost,slow,shield,flash,note,penalties
scene.add(world)
const X=s=>14*(1-cos(s*(.025+level*.00065)))+8*(1-cos((.041-level*.001)*s+level*1.8))+level*.65*sin(.055*s)
const Y=s=>2*sin(s*.042+level)+1.4*sin(s*(.07-level*.002))+max(0,1-abs((s+5)%(170-level*8)-125+level*8)/9)*(2.2+level*.09)
const marks=['»','◆','!','×','−'],tones=['#00e7ff','#86ff52','#ff4225','#ffb020','#ff4784']
const signs=tones.map((c,i)=>texture(192,192,g=>{
g.translate(96,96);g.shadowColor=c;g.shadowBlur=15;g.fillStyle=c
g.beginPath();for(let j=0;j<8;j++)g.lineTo(83*cos((j+.5)*PI/4),83*sin((j+.5)*PI/4));g.closePath();g.fill()
g.shadowBlur=0;g.fillStyle='#151729';g.beginPath();g.arc(0,0,65,0,7);g.fill()
g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 116px Arial'
if(i===1){g.beginPath();g.moveTo(0,-46);g.lineTo(40,-32);g.quadraticCurveTo(42,24,0,48);g.quadraticCurveTo(-42,24,-40,-32);g.fill();g.fillStyle='#151729';g.fillRect(-5,-24,10,44);g.fillRect(-22,-8,44,11)}
else g.fillText(marks[i],0,-2)
}))
const banner=label('ĐÍCH','#1b1919')
function place(z,l,k){
let group=new T.Group,xx=l*4
group.position.set(X(z)+xx,Y(z),-z);world.add(group)
let icon=plane(group,signs[k],2.25,2.25,0,2,0)
if(k===2){
let a=[box(0,.94,0,3.2,.86,.38,0xe82509)]
for(let j of [-1,1])a.push(box(j*1.23,.5,0,.23,1.5,.28,black),box(j*1.23,.1,0,.58,.2,1,black))
for(let j=-2;j<3;j++)a.push(box(j*.61,.94,.2,.29,.9,.04,0xffffff,-.42))
batch(a,group)
}else if(k===3)batch([geo(new T.DodecahedronGeometry(1.35).scale(1.18,.92,.94),0x694332,0,.71,0,.3,z)],group)
else if(k===4){let m=new T.Mesh(new T.CylinderGeometry(1,1,.1,24),new T.MeshBasicMaterial({color:0x42182b}));m.scale.set(1.83,1,2.6);m.rotation.x=Math.atan(Y(z+.5)-Y(z-.5));m.position.y=.09;group.add(m)}
else {let ring=new T.Mesh(new T.TorusGeometry(.92,.066,6,32),new T.MeshBasicMaterial({color:tones[k]}));ring.rotation.x=PI/2;ring.position.y=.22;group.add(ring)}
objects.push({z,xx,k,group,icon})
}
// Independent scenery variation leaves race items and collisions unchanged.
function roadside(a,t,l){
 const b=X(t)+l*9.4,ground=Y(t)
 for(let i=0;i<4;i++){
  let z=t+i*3.65,d=7.6+2.4*abs(sin(z*7.52)),x=X(z)+l*d,y=Y(z)+(d-7)*.18
  for(let j=-2;j<=2;j++){
   let height=.22+.39*abs(sin(z*6+j))
   a.push(geo(new T.ConeGeometry(.086,height,4),j%2?0xc7a259:0x908340,x+j*.095,y+height*.35,-z+.12*cos(j),.35*sin(z+j),0,-j*.47))
  }
 }
 if((t+30)%90===0&&l===1){
  a.push(box(b,ground+3.6,-t,.2,8.5,.21,0x50332a),box(b,ground+7.24,-t,2.65,.14,.18,0x423335))
  for(let k of [-1,1]){
   a.push(box(b+k,ground+7.48,-t,.14,.42,.15,0x4d6c75))
   const cable=u=>new T.Vector3(b+k+(X(t+90)-X(t))*u,ground+7.65+(Y(t+90)-ground)*u-5*u*(1-u),-t-90*u)
   for(let j=0;j<8;j++){
    let start=cable(j/8),stop=cable((j+1)/8),dir=stop.clone().sub(start),mid=start.lerp(stop,.5)
    let wire=new T.CylinderGeometry(.029,.029,dir.length(),5)
    wire.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    a.push(geo(wire,0x302a2a,mid.x,mid.y,mid.z))
   }
  }
 }
 if(t>0&&t%120===0){
  // Black and yellow course markers at the outside of the bend.
  let turn=Math.sign(X(t+24)-2*X(t)+X(t-24))||1
  if(l===-turn)for(let i=0;i<3;i++){
   let u=t+5*i,x=X(u)+l*8.35,y=Y(u)
   a.push(box(x,y+1,-u,.12,2.42,.14,metal),box(x,y+1.84,-u,1.48,1.3,.11,black))
   for(let k of [-1,1])a.push(box(x,y+1.84+k*.247,-u+.078,.83,.225,.045,0xffb711,-turn*k*.68))
  }
 }
}
function makeTrack(){
world.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material!==lit)m.material.dispose()})
world.clear();objects=[];seed=271+level*359
let tint=[0xffffff,0xffea94,0xa3dfff,0xd693ff,0xff8755,0x99beee,0xff91a9,0x9386cf][level]
let hue=new T.Color(tint)
sky.material.uniforms.tint={value:hue}
scene.fog.color.set(0xffd197).multiply(hue)
scene.fog.density=level===5?.015:.009
let p=[],uv=[],idx=[],colors=[],xs=[-60,-17,-11,-8,-7,0,7,8,11,17,60]
for(let s=-40;s<=2720;s+=2)xs.forEach((x,j)=>{let i=p.length/3,n=abs(x);p.push(X(s)+x,Y(s)+(n>7?(n-7)*(.13+rnd()*.17):0),-s);uv.push(x/14+.5,s/14);let q=n>7?.67+rnd()*.24:.98;colors.push(q,q,q);if(s>-40&&j)idx.push(i-12,i-11,i,i-12,i,i-1)})
let road=new T.BufferGeometry;for(let [a,b,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])road.setAttribute(a,new T.Float32BufferAttribute(b,n));road.setIndex(idx);road.computeVertexNormals();const surface=new T.Mesh(road,new T.MeshStandardMaterial({color:tint,map:sand,vertexColors:true,bumpMap:sand,bumpScale:.022}))
surface.receiveShadow=true;world.add(surface)
function rock(x,y,z,w,h,d){
let v=[],c=[],last=[],N=11,rot=rnd(),rad=Array.from({length:N},()=>.8+.28*rnd()),tone=.63+rnd()*.48
for(let j=0;j<=16;j++){let ring=[],r=(1.1-j*.023)*(j%4===0?.91:1)+rnd()*.09,k=new T.Color([0x86412f,0xbd5e3b,0xe49458,0xc46642,0x9c462d,0xdb7950][Math.floor(rnd()*6)]).multiplyScalar(tone)
for(let i=0;i<N;i++){let a=i*2*PI/N+rot,f=rad[i]*r+.07*rnd();ring.push([x+w*cos(a)*f,y+h*(j+.35*sin(a)+rnd()*.23)/16,z+d*sin(a)*f])}
if(j)for(let i=0;i<N;i++){let l=(i+1)%N;v.push(...last[i],...ring[i],...last[l],...last[l],...ring[i],...ring[l]);for(let m=0;m<6;m++)c.push(k.r,k.g,k.b)}last=ring}
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
for(let s=-30;s<2680;s+=60){let a=[]
for(let side of [-1,1]){
for(let t=s;t<s+60;t+=15){let x=X(t),y=Y(t);a.push(rock(x+side*(24+7*rnd()),y-4,-t,10,11+rnd()*22,12),rock(x+side*(54+22*rnd()),y-5,-t,19,28+rnd()*34,18))
for(let j=0;j<14;j++){let u=t+rnd()*15,f=.1+rnd()**3*2.1,b=8+rnd()*9;a.push(geo(new T.DodecahedronGeometry(f).scale(1,.73,1),rnd()<.55?0xa65434:0xc77949,X(u)+side*b,Y(u)+.2*(b-7),-u,0,u))}
roadside(a,t,side)
let b=x+side*(9+rnd()*3);if(rnd()<.64){a.push(box(b,y+1,-t,.32,2.9,.34,0x566238));for(let k of [-1,1])a.push(box(b+.31*k,y+1+k*.23,-t,.61,.25,.24,0x445433),box(b+.54*k,y+1.45+k*.23,-t,.24,.98,.25,0x546536))}
}
for(let t=s;t<s+60;t+=20){let b=X(t)+side*7.3,y=Y(t);a.push(box(b,y+1.24,-t,.062,2.55,.063,0x302421),box(b+side*.52,y+2.1,-t,1.06,.68,.06,0xef3414),box(b,y+.42,-t,.18,.82,.18,0xf2d297),box(b,y+.64,-t,.19,.22,.19,0x342520))}
}batch(a,world)}
finishTrack()}
const dark=0x15141a,black=0x08090d,metal=0x66626a
function plane(parent,map,w,h,x,y,z,rx=0){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));m.rotation.x=rx;m.position.set(x,y,z);parent.add(m);return m}
function label(txt,bg){return texture(512,160,g=>{g.fillStyle=bg;g.fillRect(0,0,512,160);g.font='italic 1000 100px Arial';g.textAlign='center';g.fillStyle='white';g.fillText(txt,256,116,455)})}
let shadow=texture(128,128,g=>{let gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#240b00ef');gr.addColorStop(.6,'#28100388');gr.addColorStop(1,'#30100000');g.fillStyle=gr;g.fillRect(0,0,128,128)})
// The rally kit shares one vertex-colour batch per truck.
function rallyKit(body,a,id){
 const accent=[0xff6414,0x171820,0xe7f8ff,0xf3d054][id-1],alloy=0x999ba1
 const glass=new T.Mesh(new T.BoxGeometry(1.72,.78,2.04),new T.MeshStandardMaterial({color:0x223546,roughness:.18,metalness:.24}))
 glass.position.set(0,1.73,.08);body.add(glass)
 // Roof basket, cross rails, strapped expedition cases and light bar
 for(let i=-3;i<=3;i++)a.push(box(0,2.29,i*.31,1.8,.045,.06,metal))
 for(let side of [-1,1]){
  const l=side
  a.push(box(.88*l,2.38,0,.062,.066,2.12,black),box(0,2.38,l*1.04,1.81,.066,.06,black))
  for(let z of [-1,0,1])a.push(box(l*.88,2.33,z,.05,.18,.05,dark))
  a.push(box(l*.41,2.415,.23,.71,.23,1.04,l<0?accent:0x434844))
  for(let z of [-.09,.54])a.push(box(l*.41,2.43,z,.73,.245,.064,black))
  a.push(box(l*1.12,1.77,-.76,.37,.055,.052,metal),box(l*1.27,1.81,-.76,.24,.19,.105,dark),box(l*1.27,1.81,-.695,.185,.125,.02,0x98b7ca))
  a.push(box(l*1.01,1.29,.03,.05,.097,3.48,accent),box(l*1.06,.6,0,.21,.09,1.18,metal),box(l*1.035,1.14,-.15,.045,.048,.23,alloy))
  // Flared wheel arches, rear flaps, recovery rings and twin exhausts
  for(let z of [-1.2,1.2])for(let j=-3;j<=3;j++){
   let theta=j*.36
   a.push(box(l*1.215,.54+.69*cos(theta),z+.69*sin(theta),.2,.095,.27,black,0,theta))
  }
  a.push(box(l*1.04,.48,1.79,.46,.59,.04,dark),box(l*1.04,.245,1.82,.44,.062,.03,accent),
    box(l*.55,1.04,1.792,.17,.45,.034,accent),box(l*.55,.78,1.96,.19,.15,.04,metal),
    geo(new T.TorusGeometry(.093,.027,6,16),0xff4510,l*.55,.655,1.995),
    geo(new T.CylinderGeometry(.1,.1,.42,18),alloy,l*.34,.535,1.8,PI/2),
    geo(new T.CylinderGeometry(.077,.077,.02,18),black,l*.34,.535,2.012,PI/2))
  for(let i=0;i<3;i++)a.push(box(l*(.75-i*.13),1.45,1.175,.061,.275,.034,accent,-.36))
 }
 for(let j=0;j<8;j++){
  let t=j*PI/4
  a.push(box(-.182*sin(t),1.62+.182*cos(t),1.8,.055,.205,.038,alloy,t),
    geo(new T.CylinderGeometry(.018,.018,.045,8),accent,-.122*sin(t),1.62+.122*cos(t),1.825,PI/2))
 }
 a.push(geo(new T.CylinderGeometry(.097,.097,.08,18),black,0,1.62,1.806,PI/2),box(0,2.33,-1.12,1.64,.16,.13,dark))
 for(let j=-5;j<=5;j++)a.push(box(j*.14,2.33,-1.197,.105,.09,.035,0xfff7cd))
 const lamps=[],jets=[]
 for(let side of [-1,1]){
  let light=new T.Mesh(new T.BoxGeometry(.195,.22,.03),new T.MeshBasicMaterial({color:0xff3213}))
  light.position.set(side*.85,1.09,1.9);body.add(light);lamps.push(light)
  if(id===1){
   let jet=new T.Mesh(new T.ConeGeometry(.116,1,14),new T.MeshBasicMaterial({color:0x65efff,transparent:true,opacity:.87,depthWrite:false}))
   jet.rotation.x=PI/2;jet.position.set(side*.34,.535,2.5);body.add(jet);jets.push(jet)
  }
 }
 return {lamps,jets}
}
function car(col,id){
let root=new T.Group,body=new T.Group;scene.add(root);root.add(body)
let a=[box(0,.68,0,1.74,.32,3.65,black),box(0,1,0,2,.56,3.56,col),box(0,.76,1.86,2.19,.15,.24,dark),box(0,1.26,1.74,2,.065,.13,black),box(0,2.19,.05,1.98,.13,2.53,col),box(0,2.11,1.29,1.94,.09,.1,black),box(0,.48,1.16,2.15,.11,.12,metal),box(0,1.42,-1.15,1.88,.33,1.25,col),box(0,1.78,-1,1.75,.69,.06,0x354651)]
let wheels=[]
for(let l of [-1,1]){
a.push(box(l*.86,1.7,1.15,.115,.98,.14,dark,l*.08),box(l*.86,1.7,-1,.12,.98,.15,dark),box(l*.91,1.7,0,.08,.9,.09,black),box(l*.5,1.5,.4,.56,.65,.31,dark),box(l*.5,1.9,.41,.38,.25,.23,black),box(l*.85,1.04,1.8,.26,.4,.09,black),box(l*.65,.6,1.55,.09,.34,.09,0xd52b12,l*.38))
for(let j=0;j<4;j++)a.push(box(l*.85,.91+j*.086,1.86,.186,.065,.045,j===0?0xffc691:0xff2609))
for(let z of [-1.2,1.2]){a.push(box(l*1.05,1.11,z,.42,.16,1.29,col))
let tire=[geo(new T.CylinderGeometry(.49,.49,.49,24),black,l*1.04,0,0,0,0,PI/2),geo(new T.CylinderGeometry(.28,.28,.51,16),metal,l*1.04,0,0,0,0,PI/2)]
for(let j=0;j<22;j++){let t=j*PI/11;tire.push(box(l*1.04,.49*cos(t),.49*sin(t),.51,.095,.106,dark,0,t))}
for(let j=0;j<8;j++){
 let angle=j*PI/4
 tire.push(box(l*1.304,.15*cos(angle),.15*sin(angle),.034,.23,.05,0x23242c,0,angle))
}
let m=batch(tire,root);m.geometry.translate(-l*1.04,0,0);m.position.set(l*1.04,.52,z);wheels.push(m)}}
a.push(geo(new T.CylinderGeometry(.44,.44,.33,32),black,0,1.62,1.59,PI/2),geo(new T.CylinderGeometry(.309,.309,.35,28),metal,0,1.62,1.59,PI/2),geo(new T.CylinderGeometry(.274,.274,.37,24),dark,0,1.62,1.59,PI/2))
for(let j=0;j<28;j++){let t=j*PI/14;a.push(box(-.444*sin(t),1.62+.444*cos(t),1.59,.076,.105,.37,dark,t));if(j%4===0)a.push(box(-.19*sin(t),1.62+.19*cos(t),1.79,.042,.042,.04,metal,t))}
a.push(box(1,1.78,1.48,.026,1.34,.026,dark,-.12))
const kit=rallyKit(body,a,id)
batch(a,body)
plane(body,label('R • 0'+id,'#100f13'),.63,.2,0,1,1.84)
let flag=plane(body,label('4×4','#de230c'),.82,.38,1.48,2.22,1.49);flag.rotation.z=-.16
let sh=plane(scene,shadow,4.4,6,0,0,0,-PI/2)
return {root,body,wheels,flag,sh,kit}}
let cars=[0x303442,0xf7a120,0x1583ba,0xd33319].map((k,i)=>car(k,i+1))
function finishTrack(){
let finish=X(end),fy=Y(end);batch([-1,1].map(l=>box(finish+7*l,fy+3,-end,.22,7,.22,black)),world)
plane(world,banner,14,1.6,finish,fy+5.65,-end)
let lastLane=1
for(let z=62,j=0;z<end-40;z+=Math.round(94-level*6+rnd()*18),j++){
let lane=j===0?0:Math.floor(rnd()*3)-1
let k=j%3===0?(j%6?1:0):2+(j+Math.floor(j/3)+level)%3
if(k>=2&&lane===lastLane)lane=(lane+2)%3-1
place(z,lane,k)
if(k>=2&&level>=2&&j%4===1){
let other=(lane+2)%3-1
place(z,other,level>=4?2+(k-1)%3:0)
}
lastLane=lane
}}
makeTrack()
let smoke=texture(128,128,g=>{let k=g.createRadialGradient(64,64,0,64,64,64);k.addColorStop(0,'#ffce91bb');k.addColorStop(1,'#ffcf9500');g.fillStyle=k;g.fillRect(0,0,128,128)})
let dust=Array.from({length:96},()=>{let m=new T.Sprite(new T.SpriteMaterial({map:smoke,depthWrite:false}));scene.add(m);m.visible=false;m.life=0;return m})
let state='home',keys={},s,v,x,vx,h,vy,elapsed,pos,count,ai,hit,muted=false,audio,gain,osc,trail=0,offset=0
let touch=location.hash==='#pad'||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
if(touch)$('help').textContent='Giữ GA để chạy • Dùng ❮ ❯ để lái'
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
let chase=null
function follow(dt,portrait){
 const slope=(X(s+6)-X(s-6))/12,cx=X(s)+x
 const speed=v/46,lean=clamp(vx/10,-1,1),jump=max(0,h-Y(s))
 const height=max(Y(s-5)+2.16,h+3.18-min(jump*.36,.74))+portrait*1.15
 const pitch=clamp((Y(s+17)-Y(s))*.43,-1.42,1.76)
 const targetFov=(portrait?72:56)+speed*3.2+(boost>0?6:0)
 if(!chase)chase={slope,height,pitch,lean:0,fov:targetFov}
 let c=chase
 c.slope=damp(c.slope,slope,14,dt)
 c.height=damp(c.height,height,19,dt)
 c.pitch=damp(c.pitch,pitch,9,dt)
 c.lean=damp(c.lean,lean,7,dt)
 c.fov=damp(c.fov,targetFov,5,dt)
 cam.fov=c.fov;cam.updateProjectionMatrix()
 const back=7.25+portrait*2.3-offset*.74+speed*.54
 const drift=portrait?0:offset*(2.8+.38*sin(tourTime*.44))
 cam.position.set(cx-back*c.slope-drift-.38*c.lean,max(c.height,Y(s-back)+1.65,h+2.6),-s+back)
 cam.lookAt(cx+10*slope+(portrait?0:offset*.55)+.48*c.lean,c.height-3.18-portrait*1.15+portrait*offset*1.56+c.pitch*.78,-s-10)
 cam.rotateZ(-.014*c.lean)
}
let tourTime=0
function reset(){chase=null;boost=slow=flash=0;shield=false;penalties=[0,0,0];for(let o of objects){o.used=false;o.passed=0}
s=v=x=vx=vy=elapsed=hit=0;h=Y(0);count=2.5;ai=[12,21,32];pos=4;for(let d of dust)d.life=0}
reset()
function caption(){
$('sub').textContent='0'+(level+1)+' / 08　'+names[level]+'　'+(end/1000).toLocaleString('vi')+' KM'
$('stage').textContent=(level+1)+'/8　'+names[level].toUpperCase()
}
caption()
function select(delta){
level=(level+delta+8)%8;end=distances[level];makeTrack();reset();show('home');caption()
$('title').innerHTML='BÃO<br><em>CÁT</em>';$('go').textContent='ĐUA NGAY　❯❯'
}
$('prev').onclick=()=>select(-1);$('next').onclick=()=>select(1)
$('advance').onclick=()=>{select(1);start()}
function show(mode){
$('advance').hidden=mode!=='end';$('advance').textContent=level===7?'CHẶNG 1 ↻':'CHẶNG TIẾP ❯'
$('guide').hidden=mode==='end'
state=mode;let run=mode==='run';for(let id of ['menu','shade','logo','help'])$(id).hidden=run
$('pad').hidden=!run||!touch;$('pause').hidden=$('hud').hidden=!run;$('msg').textContent=''
if(!run){keys={};$('title').innerHTML=mode==='pause'?'TẠM<br><em>DỪNG</em>':'HẠNG<br><em>'+pos+'/4</em>';$('go').textContent=mode==='pause'?'TIẾP TỤC　❯❯':'ĐUA LẠI　❯❯';$('sub').textContent=mode==='pause'?names[level]+'　/　'+Math.floor(s)+' M':'MÀN '+(level+1)+'　/　'+elapsed.toFixed(2)+' GIÂY'}}
function start(){if(state==='run')return;if(state!=='pause')reset();show('run')
if(!audio&&window.AudioContext){audio=new AudioContext;gain=audio.createGain();osc=audio.createOscillator();osc.type='sawtooth';let f=audio.createBiquadFilter();f.frequency.value=205;osc.connect(f).connect(gain).connect(audio.destination);gain.gain.value=0;osc.start()}audio?.resume()}
$('go').onclick=start;$('pause').onclick=()=>show('pause')
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.fullscreenEnabled)$('full').hidden=true
$('sound').onclick=()=>{muted=!muted;$('wave').setAttribute('d',muted?'M16 10L21 15M16 15L21 10':'M16 9Q19 12 16 15M19 6Q25 12 19 18')}
const key=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[e.key]||e.key.toLowerCase())
window.onkeydown=e=>{let k=key(e);if(e.repeat)return;if([' ','enter','w','s','a','d'].includes(k))e.preventDefault()
if(state==='home'&&(k==='a'||k==='d')){select(k==='a'?-1:1);return}if(k==='t'){touch=!touch;$('pad').hidden=!touch||state!=='run'}else if(k==='r'){state='home';start()}else if(k==='p'||k==='escape'){if(state==='run')show('pause');else if(state==='pause')start()}else if(['w',' ','enter'].includes(k))start();keys[k]=1}
window.onkeyup=e=>keys[key(e)]=0
window.onblur=()=>{if(state==='run')show('pause')}
for(let b of $('pad').children){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1;b.classList.add('on')};b.onlostpointercapture=()=>{keys[b.dataset.k]=0;b.classList.remove('on')}}
function step(dt){
count-=dt;if(count>0){$('msg').textContent=Math.ceil(count);return}
elapsed+=dt;hit-=dt;boost-=dt;slow-=dt;flash-=dt
for(let o of objects){
if(o.used||o.z<s-3||o.z>s+3)continue
if(abs(x-o.xx)>(o.k<2?2:2.36)||h-Y(s)>(o.k===4?.65:2.5))continue
o.used=true;flash=.85
if(o.k===0){boost=3;slow=0;v=min(62,v+18);note='NITRO!'}
else if(o.k===1){shield=true;note='BẬT KHIÊN'}
else if(shield){shield=false;note='ĐÃ CHẶN!'}
else{boost=0;v*=o.k===4?.62:.47;slow=o.k===4?2.6:1.15;note=['','','RÀO CHẮN','ĐÁ TẢNG','SA LẦY'][o.k]}
}
let steer=(keys.d||0)-(keys.a||0),off=abs(x)>6.5
let cap=boost>0?62:slow>0?24:46
v=clamp(v+dt*((keys.s?-25:keys.w?(boost>0?25:13):-5)-v*.14-(off?10:0)),0,max(cap,v-dt*19))
let curve=X(s+1)+X(s-1)-2*X(s)
vx+=(steer*min(9,v*.7)-curve*min(v,46)**2*.10-vx)*min(1,dt*5)
x+=vx*dt;if(abs(x)>8){x=clamp(x,-7.9,7.9);v=max(min(v,7),v*.72);vx=-vx*.45;hit=.45}
s+=v*dt;vy-=dt*24;h+=vy*dt;if(h<Y(s)){h=Y(s);vy=(Y(s+.5)-Y(s-.5))*v}
ai.forEach((a,i)=>{penalties[i]-=dt
for(let o of objects)if(o.k>=2&&!(o.passed&(1<<i))&&abs(o.z-a)<2&&abs(o.xx-lane(i))<2.35){o.passed|=1<<i;penalties[i]=1}
ai[i]+=min(elapsed*9,34+min(5,level*1.45)+i*2.7+2*sin(elapsed+i))*dt*(penalties[i]>0?.72:1)
if(abs(ai[i]-s)<3.65&&abs(x-lane(i))<2.18&&hit<0&&h-Y(s)<1.6){hit=.57;v*=.76;vx=x>lane(i)?9:-9;x=clamp(lane(i)+Math.sign(vx)*2.23,-8,8)}})
pos=1+ai.filter(a=>a>s).length
$('msg').textContent=flash>0?note:elapsed<.8?'XUẤT PHÁT!':off?'LỀ CÁT':hit>0?'VA CHẠM':''
if(s>=end)show('end')}
function lane(i){return [-3.9,3.8,.1][i]+sin(elapsed*.7+i)*1.15}
function render(t,dt){
let portrait=innerWidth/innerHeight<.89,home=state!=='run'
offset+=(Number(home)-offset)*min(1,dt*6)
if(state!=='pause')tourTime+=dt
follow(dt,portrait)
if(R.isWebGLRenderer){
 sun.target.position.set(X(s+16),Y(s+16),-s-16)
 sun.position.copy(sun.target.position).add(sunOffset)
}
sky.position.copy(cam.position)
let next=objects.find(o=>!o.used&&o.z>s&&o.z-s<88)
for(let o of objects){
o.group.visible=!o.used&&o.z>s-3&&o.z<s+165
if(o.group.visible){o.icon.quaternion.copy(cam.quaternion);o.icon.position.y=o.k<2?1.65+.18*sin(elapsed*4):2.65}
}
$('radar').hidden=!next||count>0
if(next){
$('meters').textContent=Math.ceil(next.z-s)+' m'
for(let [i,cell] of [...$('lanes').children].entries()){
let obj=objects.find(o=>!o.used&&o.z===next.z&&o.xx===4*(i-1))
cell.style.color=obj?tones[obj.k]:'#ffffff55';cell.textContent=obj?marks[obj.k]:'·'
cell.style.borderBottomColor=Math.round(clamp(x/4,-1,1))===i-1?'white':'transparent'
}}
$('effect').textContent=(shield?'◆ KHIÊN　':'')+(boost>0?'» NITRO '+boost.toFixed(1)+'s':slow>0?'CHẬM '+slow.toFixed(1)+'s':'')
$('effect').style.color=slow>0?'#ffb89e':boost>0?'#54faff':'#abff69'
$('c').style.filter=boost>0?'saturate(1.5)':slow>0?'sepia(.42)':''

cars.forEach(({root,body,wheels,flag,sh,kit},i)=>{
let z=i?ai[i-1]:s,xx=i?lane(i-1):x,y=i?Y(z):h
root.position.set(X(z)+xx,y,-z);root.rotation.order='YXZ';root.rotation.y=-Math.atan((X(z+2)-X(z-2))*.25+(i?0:vx*.028));root.rotation.x=clamp((Y(z+1)-Y(z-1))*.43,-.22,.22)
sh.position.set(root.position.x,Y(z)+.07,-z);sh.rotation.order='YXZ';sh.rotation.y=root.rotation.y;sh.rotation.x=-PI/2+root.rotation.x
const rate=i?min(elapsed*9,37):v,travel=min(1,rate/22)
const air=clamp((y-Y(z))*1.8,0,1),steering=i?sin(elapsed+i)*.04:clamp(vx*.021,-.25,.25)
const brake=!i&&keys.s&&state==='run'
body.rotation.z=damp(body.rotation.z,steering*.39,10,dt)
body.rotation.x=damp(body.rotation.x,air*.038+(brake?-.069:!i&&keys.w&&v<39?.025:0)*travel,8,dt)
body.position.y=damp(body.position.y,.028*sin(z*1.41)*travel+.068*air,18,dt)
flag.rotation.y=(.1+.3*travel)*sin(tourTime*(3+travel*9)+i)
for(let w of wheels){
 const front=w.position.z<0
 w.rotation.order='YXZ';w.rotation.x=-z*1.9
 w.rotation.y=front?-steering:0
 w.position.y=.535+.024*travel*sin(z*1.41-w.position.z+w.position.x)-air*.067
}
for(let m of kit.lamps)m.material.color.setHex(brake?0xff9a65:0xf22b15)
for(let m of kit.jets){
 m.visible=boost>0
 m.scale.y=.85+.18*sin(elapsed*51+m.position.x*6)
 m.position.z=2.02+m.scale.y*.5
}
sh.material.opacity=.92-.54*air
root.visible=!i||z-s>-15&&z-s<180
if(state==='run'&&count<0&&(i||v>2)&&z-s<80&&y-Y(z)<.5){let d=dust[trail++%dust.length];d.life=1
 const lateral=(rnd()<.5?-1:1)+rnd()*.32
 d.wind=lateral*.63+(i?0:vx*.13)
 d.position.set(root.position.x+lateral+1.58*sin(root.rotation.y),y+.23,-z+1.58*cos(root.rotation.y))}
})
for(let d of dust){d.visible=d.life>0;if(d.visible&&state==='run'){d.life-=dt*1.65;d.position.y+=dt;d.position.x+=dt*d.wind;d.scale.setScalar(.65+3.6*(1-d.life));d.material.opacity=.32*max(0,d.life)}}
$('speed').textContent=Math.round(v*3.6);$('rank').textContent=pos;$('bar').style.width=100*s/end+'%';$('stats').textContent=min(end,Math.floor(s))+' / '+end+' m　　'+elapsed.toFixed(1)+' s'
if(audio){gain.gain.value=muted||state!=='run'?0:.046;osc.frequency.value=39+v*2+(v%12)*3}
R.render(scene,cam)}
// Re-evaluate the render scale at most once every two seconds.
let nativeScale=1,scale=1,span=0,frames=0
function adjustScale(dt){
 if(!R.isWebGLRenderer||state!=='run'||count>0||dt<=0)return
 span+=dt;frames++
 if(span<2)return
 const fps=frames/span
 frames=span=0
 const next=fps<40?max(.65,scale-.12):fps>56?min(1,scale+.06):scale
 if(next!==scale){scale=next;R.setPixelRatio(nativeScale*scale)}
}
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.89?72:56;cam.updateProjectionMatrix();nativeScale=min(max(1.25,devicePixelRatio),2,2560/innerWidth,1600/innerHeight);R.setPixelRatio(nativeScale*scale);R.setSize(innerWidth,innerHeight,false)}
onresize();let last=0;offset=1
function frame(t){let dt=min(.1,(t-last)/1000);last=t;adjustScale(dt);let n=Math.ceil(dt*90);for(let j=0;j<n&&state==='run';j++)step(dt/n);render(t,dt);requestAnimationFrame(frame)}
frame(0)
function fallback(){
let canvas=$('c'),g=canvas.getContext('2d'),w,H
function rect(x,y,a,b,k){g.fillStyle=k;g.fillRect(x,y,a,b)}
function poly(k,...a){g.fillStyle=k;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function circle(x,y,r,k){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=k;g.fill()}
function jeep(x,y,u,i){
g.save();g.translate(x,y);g.scale(u,u)
g.save();g.scale(1,.18);circle(0,0,1.7,'#36190988');g.restore()
g.translate(0,-.03+.022*sin(s*1.41));g.rotate(i?0:-vx*.009)
let k=['#333445','#ed9225','#389bd3','#c53822'][i],b='#19151b'
rect(-1.1,-.5,2.2,.11,b);rect(-.9,-2.05,1.8,1.1,'#685547');rect(-.83,-1.98,1.66,.81,'#e2b880')
for(let l of [-1,1]){rect(l-.26,-1.05,.52,1.05,b);for(let m=0;m<8;m++)rect(l-.255,-.98+m*.12+(s%1)*.12,.51,.052,'#352b28');rect(l*.85-.075,-2.15,.15,1.1,b);rect(l*1.02-.19,-1.23,.38,.57,k)}
rect(-.95,-2.22,1.9,.17,b);rect(-.91,-2.22,1.82,.048,'#69636b');rect(-1,-1.26,2,.6,k);rect(-1.08,-.74,2.16,.14,b);rect(-.96,-1.2,1.92,.43,b)
for(let l of [-1,1])for(let j=0;j<4;j++)rect(l*.8-.1,-1.16+j*.09,.2,.065,j===3?'#ffbe77':'#ff4b22')
for(let j=0;j<24;j++){let a=j*PI/12;circle(.43*sin(a),-1.62+.43*cos(a),.079,b)}
for(let [r,k] of [[.45,'#241f20'],[.32,'#817775'],[.29,b],[.1,'#595054']])circle(0,-1.62,r,k)
rect(-.92,-2.35,1.84,.064,b)
for(let l of [-1,1]){
 rect(l*.42-.36,-2.49,.72,.23,l<0?'#ee6424':'#44423e')
 rect(l*.42-.21,-2.49,.06,.23,b);rect(l*.42+.15,-2.49,.06,.23,b)
 rect(l*1.12-.13,-1.85,.26,.15,b)
 rect(l-.22,-.36,.44,.062,'#ef6519')
 if(!i&&keys.s)rect(l*.8-.1,-1.16,.2,.24,'#ffa063')
 if(!i&&boost>0)poly('#77f6ff',l*.36-.09,-.52,l*.36+.09,-.52,l*.36,.15+.14*sin(elapsed*45))
}
g.font='italic bold .155px Arial' ;g.textAlign='center';g.fillStyle='white';g.fillText('R • 0'+(i+1),0,-.91)
poly(b,.91,-1.2,1.07,-2.46,1.1,-2.46,.95,-1.2);poly('#ba2212',1.09,-2.45,1.85,-2.28,1.77,-1.91,1.04,-2.08);g.fillStyle='white';g.fillText('4×4',1.42,-2.14);g.restore()}
return {setPixelRatio(){},setSize(a,b){canvas.width=w=a;canvas.height=H=b},render(){
let f=min(H*.95,w*.94),mid=w*(.5+.14*offset*(w>H)),skyY=H*.33,Z=7.6-offset,sl=(X(s+3)-X(s-3))/6
let sky=g.createLinearGradient(0,0,0,skyY);sky.addColorStop(0,['#80adb9','#e5b146','#458eb8','#8054aa','#ed6328','#8490af','#ab4962','#3e3962'][level]);sky.addColorStop(1,'#ffe1a8');rect(0,0,w,H,sky);circle(w*.59,H*.17,H*.052,'#fff6cc')
function point(t){let u=f/max(.5,t-s+Z);return [mid+(X(t)-X(s)-sl*(t-s)-x)*u,skyY+(3.27+h-Y(t))*u,u]}
rect(0,skyY,w,H,'#d89352')
for(let t=Math.floor(s)+190;t>=Math.floor(s)-4;t--){
let [a,b,u]=point(t),[c,d,r]=point(t+1),n=sin(t*456)*.5+.5
poly('#c37e49',0,d,w,d,w,b+1,0,b+1)
poly('#e4ac72',a-7*u,b+1,c-7*r,d,c+7*r,d,a+7*u,b+1)
for(let l of [-5,-3,0,2,4])poly('#ad693534',a+l*u,b+1,c+l*r,d,c+(l+.43)*r,d,a+(l+.43)*u,b+1)
for(let j=0;j<12;j++){let q=sin(t*137+j*91);rect(a+6.9*q*u,b,.095*u,.024*u,j%2?'#a7673a77':'#ffe4ad99')}
g.globalAlpha=clamp(1-(t-s)/210,.12,1)
for(let l of [-1,1]){
if(t%6===0){let edge=a+l*(11+n*5)*u,top=b-(10+13*n)*u,width=26*u*l
for(let j=0;j<13;j++){let y=top+(b-top)*j/13,xx=edge+l*(4-j*.32+sin(j*31+t)*.83)*u,z=(b-top)/13
poly(['#a74929','#b65732','#cc7140','#ae502e'][j%4],xx,y,xx+width,y-z,xx+width,y+z,xx-l*.7*u,y+z+1);poly('#68291955',xx,y,xx+l*3*u,y,xx+l*2*u,y+z,xx-l*.7*u,y+z)}}
let e=a+l*(8+n*3)*u
poly('#96482d',e-u*.6,b,e-u*.36,b-n*u,e+.4*u,b-.7*n*u,e+u,b);if(t%13===0){rect(e,b-2*u,.23*u,2*u,'#616633');rect(e-.45*u,b-1.22*u,.95*u,.24*u,'#616633');rect(e-.45*u,b-1.6*u,.2*u,.5*u,'#616633')}
if(t%20===10){rect(a+7*l*u,b-2.5*u,.05*u,2.5*u,'#32201d');rect(a+7*l*u,b-2.5*u,l*u,.61*u,'#da3518')}}
g.globalAlpha=1
for(let o of objects)if(o.z===t&&!o.used&&t>s-2){let xx=a+o.xx*u
if(o.k>=2)rect(xx-1.55*u,b-u,3.1*u,u,['','','#d32c10','#58301a','#492039'][o.k])
g.drawImage(signs[o.k].image,xx-1.15*u,b-3*u,2.3*u,2.3*u)}
if(t===end){rect(a-7*u,b-6*u,14*u,1.7*u,'#272121');g.font='bold '+u+'px Arial';g.fillStyle='white';g.fillText('ĐÍCH',a-u,b-4.8*u)}
ai.forEach((z,i)=>{if(Math.floor(z)===t&&z>s-2){let [p,q,k]=point(z);jeep(p+lane(i)*k,q,k,i+1)}})}
let u=f/Z;jeep(mid,skyY+3.27*u,u,0)
if(v>3)for(let j=0;j<28;j++){let m=(s*.12+j/28)%1;circle(mid+(j%2?1:-1)*(1+m*.84)*u,skyY+(3.13+m*.8)*u,(.21+.44*m)*u,'#f7c5801a')}
}}}
