import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),R=$('c').getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas:$('c'),antialias:true}):fallback(),scene=new T.Scene,cam=new T.PerspectiveCamera(60,1,.08,360),{sin,cos,abs,min,max,PI}=Math,clamp=T.MathUtils.clamp
let seed=271;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
scene.fog=new T.FogExp2(0xffd197,.009)
scene.background=new T.Color(0xffd197)
scene.add(new T.HemisphereLight(0xfff5ef,0xffc69c,1.64))
let sun=new T.DirectionalLight(0xffe2b0,2.27);sun.position.set(-40,50,-35);scene.add(sun)
const lit=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.87})
function geo(g,col,x,y,z,rx=0,ry=0,rz=0){
g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');let a=new Float32Array(g.attributes.position.count*3),k=new T.Color(col);for(let i=0;i<a.length;i+=3)k.toArray(a,i);g.setAttribute('color',new T.BufferAttribute(a,3));return g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)}
function box(x,y,z,w,h,d,col,rz=0,rx=0,ry=0){return geo(new T.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz)}
function batch(arr,parent=scene){let m=new T.Mesh(mergeGeometries(arr),lit);parent.add(m);return m}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let sky=new T.Mesh(new T.SphereGeometry(310,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 tint;varying vec3 v;void main(){vec3 p=normalize(v);float d=length(p-normalize(vec3(.21,.225,-1.)));vec3 c=mix(vec3(1.,.817,.592),vec3(.18,.56,.77),smoothstep(.01,.57,p.y));gl_FragColor=vec4(c*tint+vec3(1.,.79,.49)*(.36*exp(-6.*d)+.7*smoothstep(.036,.032,d)),1.);}`}))
scene.add(sky)
let sand=texture(1024,1024,g=>{g.fillStyle='#ca8c58';g.fillRect(0,0,1024,1024)
for(let i=0;i<150000;i++){g.fillStyle=rnd()<.52?'#632c1218':'#ffe5b734';g.fillRect(rnd()*1024,rnd()*1024,1+rnd()*4,rnd()*7)}
for(let x of [170,300,431,580,719,851])for(let i=0;i<900;i++){g.fillStyle=rnd()<.65?'#5e291207':'#ffdcab09';g.fillRect(x+(rnd()+rnd()-1)*45,rnd()*1024-60,1+8*rnd(),40+rnd()*100)}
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
let road=new T.BufferGeometry;for(let [a,b,n] of [['position',p,3],['uv',uv,2],['color',colors,3]])road.setAttribute(a,new T.Float32BufferAttribute(b,n));road.setIndex(idx);road.computeVertexNormals();world.add(new T.Mesh(road,new T.MeshStandardMaterial({color:tint,map:sand,vertexColors:true})))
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
let b=x+side*(9+rnd()*3);if(rnd()<.64){a.push(box(b,y+1,-t,.32,2.9,.34,0x566238));for(let k of [-1,1])a.push(box(b+.31*k,y+1+k*.23,-t,.61,.25,.24,0x445433),box(b+.54*k,y+1.45+k*.23,-t,.24,.98,.25,0x546536))}
}
for(let t=s;t<s+60;t+=20){let b=X(t)+side*7.3,y=Y(t);a.push(box(b,y+1.24,-t,.062,2.55,.063,0x302421),box(b+side*.52,y+2.1,-t,1.06,.68,.06,0xef3414),box(b,y+.42,-t,.18,.82,.18,0xf2d297),box(b,y+.64,-t,.19,.22,.19,0x342520))}
}batch(a,world)}
finishTrack()}
const dark=0x15141a,black=0x08090d,metal=0x66626a
function plane(parent,map,w,h,x,y,z,rx=0){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));m.rotation.x=rx;m.position.set(x,y,z);parent.add(m);return m}
function label(txt,bg){return texture(512,160,g=>{g.fillStyle=bg;g.fillRect(0,0,512,160);g.font='italic 1000 100px Arial';g.textAlign='center';g.fillStyle='white';g.fillText(txt,256,116,455)})}
let shadow=texture(128,128,g=>{let gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#240b00ef');gr.addColorStop(.6,'#28100388');gr.addColorStop(1,'#30100000');g.fillStyle=gr;g.fillRect(0,0,128,128)})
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
let m=batch(tire,root);m.position.set(0,.52,z);wheels.push(m)}}
a.push(geo(new T.CylinderGeometry(.44,.44,.33,32),black,0,1.62,1.59,PI/2),geo(new T.CylinderGeometry(.309,.309,.35,28),metal,0,1.62,1.59,PI/2),geo(new T.CylinderGeometry(.274,.274,.37,24),dark,0,1.62,1.59,PI/2))
for(let j=0;j<28;j++){let t=j*PI/14;a.push(box(-.444*sin(t),1.62+.444*cos(t),1.59,.076,.105,.37,dark,t));if(j%4===0)a.push(box(-.19*sin(t),1.62+.19*cos(t),1.79,.042,.042,.04,metal,t))}
a.push(box(1,1.78,1.48,.026,1.34,.026,dark,-.12))
batch(a,body)
plane(body,label('R • 0'+id,'#100f13'),.63,.2,0,1,1.84)
let flag=plane(body,label('4×4','#de230c'),.82,.38,1.48,2.22,1.49);flag.rotation.z=-.16
let sh=plane(scene,shadow,4.4,6,0,0,0,-PI/2)
return {root,body,wheels,flag,sh}}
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
function reset(){boost=slow=flash=0;shield=false;penalties=[0,0,0];for(let o of objects){o.used=false;o.passed=0}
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
let slope=(X(s+5)-X(s-5))*.1,angle=Math.atan(slope),cx=X(s)+x,back=7.25+portrait*2.3-offset*.74+v*.013
cam.position.set(cx-back*slope-(portrait?0:offset*2.8),max(Y(s-5)+2.1,h+3.12)+portrait*1.15,-s+back)
cam.lookAt(cx+slope*10+(portrait?0:offset*.55),h+.31+portrait*offset*1.56+clamp((Y(s+15)-Y(s))*.47,-1.6,1.9),-s-10)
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

cars.forEach(({root,body,wheels,flag,sh},i)=>{
let z=i?ai[i-1]:s,xx=i?lane(i-1):x,y=i?Y(z):h
root.position.set(X(z)+xx,y,-z);root.rotation.order='YXZ';root.rotation.y=-Math.atan((X(z+2)-X(z-2))*.25+(i?0:vx*.028));root.rotation.x=clamp((Y(z+1)-Y(z-1))*.43,-.22,.22)
sh.position.set(root.position.x,Y(z)+.07,-z);sh.rotation.order='YXZ';sh.rotation.y=root.rotation.y;sh.rotation.x=-PI/2+root.rotation.x
body.rotation.z=i?0:vx*.009;body.position.y=.018*sin(z*1.41);flag.rotation.y=.26*sin(t*.009+i)
for(let w of wheels)w.rotation.x=-z*1.9
if(state==='run'&&count<0&&(i||v>2)&&z-s<80&&y-Y(z)<.5){let d=dust[trail++%dust.length];d.life=1;d.position.set(root.position.x+(rnd()<.5?-1:1)+rnd()*.4,y+.23,-z+1.7)}
})
for(let d of dust){d.visible=d.life>0;if(d.visible&&state==='run'){d.life-=dt*1.65;d.position.y+=dt;d.scale.setScalar(.65+3.6*(1-d.life));d.material.opacity=.32*max(0,d.life)}}
$('speed').textContent=Math.round(v*3.6);$('rank').textContent=pos;$('bar').style.width=100*s/end+'%';$('stats').textContent=min(end,Math.floor(s))+' / '+end+' m　　'+elapsed.toFixed(1)+' s'
if(audio){gain.gain.value=muted||state!=='run'?0:.046;osc.frequency.value=39+v*2+(v%12)*3}
R.render(scene,cam)}
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.89?72:56;cam.updateProjectionMatrix();R.setPixelRatio(min(devicePixelRatio,1.6,1700/innerWidth));R.setSize(innerWidth,innerHeight,false)}
onresize();let last=0;offset=1
function frame(t){let dt=min(.1,(t-last)/1000);last=t;let n=Math.ceil(dt*90);for(let j=0;j<n&&state==='run';j++)step(dt/n);render(t,dt);requestAnimationFrame(frame)}
frame(0)
function fallback(){
let canvas=$('c'),g=canvas.getContext('2d'),w,H
function rect(x,y,a,b,k){g.fillStyle=k;g.fillRect(x,y,a,b)}
function poly(k,...a){g.fillStyle=k;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function circle(x,y,r,k){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=k;g.fill()}
function jeep(x,y,u,i){
g.save();g.translate(x,y);g.scale(u,u)
g.save();g.scale(1,.18);circle(0,0,1.7,'#36190988');g.restore()
g.translate(0,-.03);g.rotate(i?0:-vx*.009)
let k=['#333445','#ed9225','#389bd3','#c53822'][i],b='#19151b'
rect(-1.1,-.5,2.2,.11,b);rect(-.9,-2.05,1.8,1.1,'#685547');rect(-.83,-1.98,1.66,.81,'#e2b880')
for(let l of [-1,1]){rect(l-.26,-1.05,.52,1.05,b);for(let m=0;m<8;m++)rect(l-.255,-.98+m*.12+(s%1)*.12,.51,.052,'#352b28');rect(l*.85-.075,-2.15,.15,1.1,b);rect(l*1.02-.19,-1.23,.38,.57,k)}
rect(-.95,-2.22,1.9,.17,b);rect(-.91,-2.22,1.82,.048,'#69636b');rect(-1,-1.26,2,.6,k);rect(-1.08,-.74,2.16,.14,b);rect(-.96,-1.2,1.92,.43,b)
for(let l of [-1,1])for(let j=0;j<4;j++)rect(l*.8-.1,-1.16+j*.09,.2,.065,j===3?'#ffbe77':'#ff4b22')
for(let j=0;j<24;j++){let a=j*PI/12;circle(.43*sin(a),-1.62+.43*cos(a),.079,b)}
for(let [r,k] of [[.45,'#241f20'],[.32,'#817775'],[.29,b],[.1,'#595054']])circle(0,-1.62,r,k)
g.font='italic bold .155px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('R • 0'+(i+1),0,-.91)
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
