
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const film=$('#film'),stage=$('#stage'),caps=$$('.cap'),altB=$('#alt b'),alt=$('#alt'),hint=$('#hint'),dim=$('#dim'),frEl=$('#fr');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* v12 (макет): наклон телефона двигает камеру. Только Android; iPhone и компьютер как в v11 */
const TL={ks:1,tx:0,ty:0,vx:0,vy:0,w:0,k:1,F:1,DN:4,DF:45,m:.667,D:0,on:false,x:0,y:0,rx:0,ry:0,g0:null,b0:null};
if(!calm&&/Android/i.test(navigator.userAgent)&&'DeviceOrientationEvent' in window)addEventListener('deviceorientation',e=>{if(e.beta==null||e.gamma==null)return;
 const a=((screen.orientation&&screen.orientation.angle)||window.orientation||0)%360;
 if(a===90){TL.rx=e.beta;TL.ry=-e.gamma}else if(a===270||a===-90){TL.rx=-e.beta;TL.ry=e.gamma}else{TL.rx=e.gamma;TL.ry=e.beta}
 TL.on=true});
const tilt=(dt,mv)=>{if(!TL.on)return;if(TL.g0===null){TL.g0=TL.rx;TL.b0=TL.ry}
 /* этап 6: при прокрутке ноль быстро подстраивается под то, как держат телефон (около 0,6 с), и камера возвращается в положение по сценарию; в паузе ноль не сдвигается, поворот держится */
 TL.F+=((mv?.25:1)-TL.F)*(1-Math.exp(-dt*(mv?6:2)));
 if(mv){const z=1-Math.exp(-dt/.6);TL.g0+=(TL.rx-TL.g0)*z;TL.b0+=(TL.ry-TL.b0)*z}
 /* этап 12: мягкая кривая без упора (0,9 хода при наклоне 25°), фильтр дрожания руки, затем пружина с лёгким перелётом */
 const f=1-Math.exp(-dt*12);TL.tx+=(Math.tanh((TL.rx-TL.g0)/25*1.5)*TL.F-TL.tx)*f;TL.ty+=(Math.tanh((TL.ry-TL.b0)/25*1.5)*TL.F-TL.ty)*f;
 const K=38,C=9.5,h=Math.min(dt,.05);TL.vx+=((TL.tx-TL.x)*K-TL.vx*C)*h;TL.vy+=((TL.ty-TL.y)*K-TL.vy*C)*h;TL.x+=TL.vx*h;TL.y+=TL.vy*h};
let R;
try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('flat')}
if(R){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
T.ColorManagement.enabled=true;if('legacyMode'in T.ColorManagement)T.ColorManagement.legacyMode=false;
R.outputEncoding=T.sRGBEncoding;
stage.prepend(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,900);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
const add=(g,m,x=0,y=0,z=0,par=S,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;

/* небо, свет, время суток */
const skyU={a:{value:new T.Color},b:{value:new T.Color},s:{value:new T.Color},d:{value:V(0,1,0)}};
const sky=add(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 a,b,s,d;void main(){vec3 n=normalize(v);vec3 c=mix(b,a,smoothstep(-.02,.55,n.y));float k=max(dot(n,normalize(d)),0.);c+=s*(pow(k,6.)*.28+pow(k,180.)*.9);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}),0,0,0,S,0);
S.fog=new T.Fog(0xffffff,90,620);
const hemi=new T.HemisphereLight(0xffffff,0x8a7a66,.7),sun=new T.DirectionalLight(0xffffff,1.3);
S.add(hemi,sun,sun.target);
const C=h=>new T.Color(h);
const day=[{p:0,a:C('#62b6dc'),b:C('#cfeaf2'),s:C('#ffe2b0'),l:C('#fff0d8'),i:1.15,h:.62,d:V(-.75,.62,.7)},
{p:.45,a:C('#2f8fc8'),b:C('#c4e6f2'),s:C('#fff3d0'),l:C('#fffaf0'),i:1.2,h:.66,d:V(-.45,.95,.75)},
{p:.88,a:C('#4b86b4'),b:C('#f6cfa6'),s:C('#ffb070'),l:C('#ffd9ac'),i:1.1,h:.55,d:V(-.9,.5,.65)},
{p:1,a:C('#35548a'),b:C('#f79a72'),s:C('#ff7a3c'),l:C('#ff9c66'),i:.75,h:.42,d:V(-1,.26,.5)}];

/* горы и город */
{const g=new T.PlaneGeometry(1100,560,120,56);g.rotateX(-Math.PI/2);const P=g.attributes.position,col=[];
const n=(x,z)=>Math.abs(Math.sin(x*.021+1.3)+.6*Math.sin(x*.047+z*.02)+.35*Math.sin(x*.11-z*.06)+.25*Math.sin(z*.09+x*.05));
for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i)-260;const k=ss(-150,-400,z)+.8*ss(-220,-460,x);const h=clamp(k,0,1.2)*(46+38*n(x,z))*(1+.06*rnd());P.setY(i,h-1.2);P.setX(i,x+(rnd()-.5)*5);P.setZ(i,z);
const c=h>82?C('#f4f8fa'):h>60?C('#93a9b3'):h>22?C('#5d7f74'):C('#a3b58c');col.push(c.r,c.g,c.b)}
g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();add(g,M('#fff',{vertexColors:true,flatShading:true}),0,0,0,S,0)}
add(new T.PlaneGeometry(1100,700),M('#a9b892'),0,-.9,370,S,0).rotation.x=-Math.PI/2;
add(box(60,.1,40),M('#b9bcb8'),0,-.05,12);add(box(240,.12,9),M('#59646a'),0,-.04,22);
for(let i=-14;i<15;i++)add(box(3,.02,.22),M('#fff'),i*8,.04,22,S,0);
{const cols=['#e7e0d3','#d8c2ad','#c8d3d6','#d99a78','#f0ece2','#b9c4c4'],I=new T.InstancedMesh(box(1,1,1),M('#fff'),230),m=new T.Matrix4;let k=0;
while(k<230){const x=(rnd()-.5)*420,z=-130+rnd()*400;if(Math.abs(x)<26&&z>-26&&z<44)continue;if(Math.abs(z-22)<14)continue;if(z>0&&Math.hypot(x,z)<62)continue;const h=5+rnd()*rnd()*26;m.makeScale(9+rnd()*13,h,9+rnd()*11);m.setPosition(x,h/2-.5,z);I.setMatrixAt(k,m);I.setColorAt(k++,C(cols[rnd()*6|0]))}S.add(I)}
{const N=150,t=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),M('#5f8f54',{flatShading:true}),N),m=new T.Matrix4;let k=0;
while(k<N){const x=(rnd()-.5)*120,z=-20+rnd()*75;if(Math.abs(x)<11&&z<6)continue;if(Math.abs(z-22)<6)continue;const s=1.2+rnd()*1.4;m.makeScale(s,s*(1.3+rnd()*.9),s);m.setPosition(x,s*1.6,z);t.setMatrixAt(k,m);t.setColorAt(k++,C(['#5c8f50','#7aa653','#46794c'][rnd()*3|0]))}t.castShadow=true;S.add(t)}
for(let i=0;i<9;i++){const g=new T.Group;g.position.set(-15+i*3.7+(i>4?2:0),0,8.4);S.add(g);const c=M(['#e8e8e6','#b3372c','#2d3f4a','#d9d4c8','#3d6f95'][i%5],{roughness:.35});add(box(1.75,.6,4.1),c,0,.55,0,g);add(box(1.5,.55,2.1),M('#22313a',{roughness:.2}),0,1.08,-.1,g)}

/* дом */
const W=16,FH=3,NF=12,TF=7,H=NF*FH,ty=TF*FH;
const wall=M('#f1e7d8'),band=M('#d4674a'),dark=M('#8d9498'),room=M('#fbf3e6',{roughness:1});
add(box(W,ty,10),wall,0,ty/2,-5);add(box(W,H-ty-FH,10),wall,0,(H+ty+FH)/2,-5);
add(box(W-.7,FH,6),room,0,ty+1.5,-7);add(box(W,.04,4),M('#b98a5c'),0,ty+.02,-2);add(box(W,.04,3.6),room,0,ty+FH-.02,-2.2,S,0);
const gWall=M('#f1e7d8',{transparent:true});let ghostW;
{const part=(a,b,m)=>{const sh=new T.Shape([[a,0],[b,0],[b,FH],[a,FH]].map(v=>new T.Vector2(...v)));for(let i=0;i<5;i++){const x=-6.4+i*3.2;if(x>a&&x<b)sh.holes.push(new T.Path([[x-.76,.94],[x-.76,2.36],[x+.76,2.36],[x+.76,.94]].map(v=>new T.Vector2(...v))))}return add(new T.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false}),m,0,ty,-.35)};
part(-8,.9,wall);part(5.4,8,wall);ghostW=part(.9,5.4,gWall);ghostW.userData.dyn=1}
/* перегородка между комнатами: на ней, между двумя окнами, висит внутренний блок */
add(box(.14,FH,3.66),M('#e6d6bf'),1.58,ty+1.5,-2.17);
/* v10: торцы этажа альпиниста сплошные, того же цвета, что весь дом */
for(const x of[-7.83,7.83])add(box(.34,FH,9.65),wall,x,ty+1.5,-5.175);
add(box(2.2,.7,.9),M('#3f7f8f'),4.6,ty+.4,-3.3);add(box(2.2,.8,.25),M('#3f7f8f'),4.6,ty+.9,-3.8);
add(box(1.6,1,.05),M('#e0a24e'),.35,ty+1.8,-3.96);
for(let f=1;f<=NF;f++)add(box(W+.14,.2,.16),band,0,f*FH-.02,.02);
for(const x of[-8,8])add(box(.5,H,.24),band,x,H/2,.02);
add(box(W+.3,.7,.35),wall,0,H+.35,-.05);add(box(W+.5,.1,.55),dark,0,H+.72,-.05);add(box(W+.3,.7,.35),wall,0,H+.35,-9.9);for(const x of[-7.95,7.95])add(box(.35,.7,10),wall,x,H+.35,-5);
add(box(W-.4,.06,9.6),M('#7c8487'),0,H+.03,-5);
add(box(5,2.6,3.4),wall,-4.4,H+1.3,-6.6);add(box(5.3,.16,3.7),dark,-4.4,H+2.65,-6.6);
for(const x of[1.4,3.8]){add(box(.9,1.5,.9),M('#b8694e'),x,H+.75,-4.6);add(box(1.1,.12,1.1),dark,x,H+1.55,-4.6)}
/* окна */
const steel=M('#9aa4a8',{metalness:.5,roughness:.4});
const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,50,128);g.addColorStop(0,'#bfe3ef');g.addColorStop(.45,'#6fa9c0');g.addColorStop(.46,'#4b8199');g.addColorStop(1,'#2d596e');c.fillStyle=g;c.fillRect(0,0,64,128)}
const gt=new T.CanvasTexture(cv);gt.encoding=T.sRGBEncoding;
const gl=M('#fff',{map:gt,roughness:.15}),gLit=M('#fff',{map:gt,roughness:.2,emissive:'#ffbf6b',emissiveIntensity:0}),fr=M('#fffdf8',{roughness:.5});
const win=(x,y,a,b)=>{const g=new T.Group;g.position.set(x,y,0);S.add(g);add(box(1.5,1.4,.04),a,0,0,.02,g).castShadow=false;
for(const[w,h,X,Y]of[[1.72,.11,0,.75],[1.72,.11,0,-.75],[.11,1.5,-.8,0],[.11,1.5,.8,0],[.09,1.4,.17,0]])add(box(w,h,.12),b,X,Y,.06,g);add(box(1.9,.06,.26),b,0,-.83,.12,g);return g};
let sash;const gGl=gl.clone(),gFr=fr.clone();gGl.transparent=gFr.transparent=true;
function openWin(x,y){const g=win(x,y,gl,fr);g.remove(g.children[0]);add(box(.87,1.4,.04),gl,-.315,0,.02,g).castShadow=false;
sash=new T.Group;sash.position.set(.745,0,0);g.add(sash);add(box(.46,1.3,.03),gl,-.265,0,.0,sash).castShadow=false;
for(const[w,h,X,Y]of[[.53,.07,-.265,.665],[.53,.07,-.265,-.665],[.07,1.4,-.035,0],[.07,1.4,-.495,0]])add(box(w,h,.07),fr,X,Y,0,sash);add(box(.025,.13,.05),steel,-.495,0,.05,sash)}
for(let f=0;f<NF;f++)for(let i=0;i<5;i++){const x=-6.4+i*3.2,y=f*FH+1.65;f===TF?(i===2?openWin(x,y):i===3?win(x,y,gGl,gFr).userData.dyn=1:win(x,y,gl,fr)):win(x,y,rnd()<.42?gLit:gl,fr);
if(i===0&&f>0){/* v10: балкон и на этаже альпиниста */add(box(2.6,.14,1.1),dark,x,f*FH+.12,.55);add(box(2.6,.85,.07),band,x,f*FH+.6,1.07);for(const s of[-1.27,1.27])add(box(.07,.85,1.05),band,x+s,f*FH+.6,.55)}}

/* неподвижные детали склеиваются по материалу: вместо сотен объектов остаётся около десятка */
function bake(){S.updateMatrixWorld(true);const by=new Map;S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.isShaderMaterial||o.material.vertexColors)return;for(let q=o;q;q=q.parent)if(q.userData.dyn)return;(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(o)});
for(const[m,l]of by){if(l.length<2)continue;const P=[],N=[],U=[],I=[];const v=new T.Vector3,nm=new T.Matrix3;for(const o of l){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,b=P.length/3;nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+b);else for(let i=0;i<p.count;i++)I.push(i+b);o.removeFromParent();g.dispose()}
const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);add(g,m)}}

/* наружный блок */
const cream=M('#f7f7f2',{roughness:.45}),blk=M('#1d2a31'),cop=M('#d9783a',{metalness:.55,roughness:.3});
const LV=M('#cfd4d2'),VL=M('#dfe2de'),BM=M('#a9b6bb',{side:T.DoubleSide,roughness:.5}),BL=(()=>{const h=new T.Shape();h.moveTo(.035,-.03);h.bezierCurveTo(.09,-.075,.15,-.1,.195,-.07);h.quadraticCurveTo(.222,.02,.18,.105);h.bezierCurveTo(.13,.11,.07,.06,.03,.035);h.closePath();return new T.ShapeGeometry(h,10)})();
function outdoor(){const g=new T.Group;add(box(.82,.56,.3),cream,0,0,0,g);add(new T.CylinderGeometry(.235,.235,.02,40),blk,-.12,0,.152,g).rotation.x=Math.PI/2;
const fan=new T.Group;fan.position.set(-.12,0,.19);g.add(fan);for(let i=0;i<3;i++){const a=new T.Group;a.rotation.z=i*Math.PI*2/3;fan.add(a);const b=add(BL,BM,0,0,0,a,0);b.rotation.x=.16}
add(new T.CylinderGeometry(.052,.052,.035,24),steel,0,0,.002,fan).rotation.x=Math.PI/2;
for(const r of[.1,.17,.24])add(new T.TorusGeometry(r,.005,6,40),cream,-.12,0,.222,g,0);for(let i=0;i<4;i++)add(box(.48,.007,.007),cream,-.12,0,.222,g,0).rotation.z=i*.785;
for(let i=0;i<6;i++)add(box(.15,.012,.01),LV,.3,.16-i*.045,.152,g,0);add(box(.06,.2,.16),VL,.43,-.1,0,g);
for(const x of[-.25,.25])add(box(.06,.04,.36),blk,x,-.3,0,g);g.userData.fan=fan;S.add(g);return g}
{const o=outdoor();o.position.set(-1.6,4*FH+1,.34);const q=outdoor();q.position.set(4.8,2*FH+1,.34)}sash.userData.dyn=1;bake();
const unit=outdoor(),UX=1.6,UY=ty+1.02,UZ=.34;
const br=[1.85,1.35].map(x=>{const g=new T.Group;g.position.set(x,UY-.33,0);S.add(g);add(box(.05,.42,.03),steel,0,-.17,.02,g);add(box(.05,.04,.52),steel,0,0,.27,g);const d=add(box(.035,.035,.56),steel,0,-.17,.22,g);d.rotation.x=-.72;const b=add(new T.CylinderGeometry(.02,.02,.035,6),M('#e6b92f',{metalness:.5,roughness:.35}),0,-.07,.05,g);b.rotation.x=Math.PI/2;g.userData.b=b;return g});
/* внутренний блок */
const ind=new T.Group,IY=ty+2.33,IZ=-.98;ind.position.set(1.76,IY,IZ);S.add(ind);add(box(.2,.29,.86),cream,0,0,0,ind);{const l=add(box(.11,.018,.78),LV,.07,-.15,0,ind);l.rotation.z=-.5;add(box(.01,.02,.05),M('#1677ff',{emissive:'#1677ff'}),.104,-.07,.32,ind)}
/* трасса внутри комнаты: от отверстия в стене до внутреннего блока */
const inn=[[-.035,cop,.013],[.035,M('#f4f4ee'),.026],[0,blk,.011]].map(([o,m,a])=>add(new T.TubeGeometry(new T.CatmullRomCurve3([V(2.22+o,UY+.5,-.1),V(2.22+o,UY+.5,-.34),V(2.2+o,UY+.56,-.42),V(2.14+o,IY-.12+o,-.44),V(2.04+o*.5,IY-.02+o,-.46),V(1.9,IY-.01+o,-.52),V(1.8,IY-.01+o,-.6)]),40,a,8),m));
/* холодный воздух: слева направо, в правую комнату */
const airM=new T.MeshBasicMaterial({color:'#1a86ff',transparent:true,opacity:0,depthWrite:false}),air=[0,1,2,3,4,5].map(i=>{const z=IZ-.34+i*.136,k=(i%3)*.16;const g=new T.TubeGeometry(new T.CatmullRomCurve3([V(1.86,IY-.16,z),V(2.25,IY-.36-k*.3,z),V(2.95,IY-.62-k,z),V(3.8,IY-.8-k*1.1,z),V(4.7,IY-.72-k,z)]),48,.028,6),m=add(g,airM);m.userData.n=g.index.count/36;return m});
/* трасса: уже выведена из стены и согнута вниз */
const TX=2.22,TY=UY+.5,iso=M('#f4f4ee',{roughness:.95}),tubes=[[-.035,cop,.013,iso,.031],[.035,cop,.01,iso,.027],[0,blk,.011,null,0]].map(([o,m,a,n,c],j)=>({o,j,c:add(new T.BufferGeometry,m),r:a,i:n&&add(new T.BufferGeometry,n),R:c,dz:j===2?.045:0}));
add(new T.CylinderGeometry(.085,.085,.012,24),M('#fffdf8'),TX,TY,.004).rotation.x=Math.PI/2;
let tk=-1;const tip=k=>V(mix(TX,2.07,k),mix(TY-.64,UY-.1,k),mix(.14,.34,k));
const layTrack=k=>{if(Math.abs(k-tk)<.002)return;tk=k;for(const t of tubes){const o=t.o,e=tip(k);const c=new T.CatmullRomCurve3([V(TX+o,TY,-.15),V(TX+o,TY,.05),V(TX+o,TY-.035,.105+t.dz),V(TX+o,TY-.12,.13+t.dz),V(TX+o+.05*k,TY-.34,mix(.135,.2,k)+t.dz),V(mix(TX+o,2.19+o*.4,k),mix(TY-.54,UY-.07+o,k),mix(.14,.31,k)+t.dz*(1-k)),V(mix(e.x+o,2.045,k),e.y+o*k*1.1-(t.j===2?.05*(1-k):0),e.z+t.dz*(1-k))]);
t.c.geometry.dispose();t.c.geometry=new T.TubeGeometry(c,60,t.r,8);if(t.i){t.i.geometry.dispose();const g=t.i.geometry=new T.TubeGeometry(c,60,t.R,12);g.setDrawRange(0,52*72)}}};
/* альпинист */
/* ткань куртки рисуется на текстуре: лайм, тёмные вставки, сегментированная светоотражающая лента */
const LIME='#b9f20d',CH='#1f2a2e',SIL='#eef3f1',TEAL='#0b8a7c';
const cloth=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=LIME;x.fillRect(0,0,w,h);const poly=(col,...p)=>{x.fillStyle=col;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
const tape=(wd,...p)=>{const ln=(col,lw,ds)=>{x.strokeStyle=col;x.lineWidth=lw;x.setLineDash(ds);x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()};x.lineJoin='miter';ln(CH,wd+8,[]);ln(SIL,wd,[wd*.95,wd*.22])};fn(x,poly,tape);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;const m=M('#fff',{map:t,roughness:.75,emissive:'#fff',emissiveMap:t,emissiveIntensity:.14});m.userData.re=()=>{x.setLineDash([]);fn(x,poly,tape);t.needsUpdate=true};return m};
const flatV=g=>{g.computeBoundingBox();const a=g.boundingBox.min.y,b=g.boundingBox.max.y,P=g.attributes.position,u=g.attributes.uv;for(let i=0;i<P.count;i++)u.setY(i,(P.getY(i)-a)/(b-a));return g};
/* спина в центре холста */
const jacket=cloth(1024,640,(x,poly,tape)=>{
 for(const c of[256,768])poly(CH,[c-62,640],[c-34,400],[c-70,250],[c+70,250],[c+34,400],[c+62,640]);
 poly(CH,[0,0],[1024,0],[1024,215],[900,215],[768,262],[512,196],[256,262],[124,215],[0,215]);
 poly(CH,[0,585],[1024,585],[1024,640],[0,640]);
 x.strokeStyle=TEAL;x.lineWidth=10;x.beginPath();[[0,232],[124,232],[256,279],[512,213],[768,279],[900,232],[1024,232]].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
 tape(30,[262,330],[400,286],[512,390],[624,286],[762,330]);
 tape(30,[0,500],[1024,500]);tape(26,[90,232],[90,500]);tape(26,[934,232],[934,500]);
 poly(TEAL,[418,560],[606,560],[590,580],[434,580]);
 x.fillStyle='#fff';x.textAlign='center';x.font='800 74px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';x.fillText('ALATAU ALP',512,176)});
if(document.fonts)document.fonts.load('800 74px "Sofia Sans Extra Condensed"','ALATAU').then(()=>jacket.userData.re()).catch(()=>{});
const hv=M(LIME),navy=M('#22343d'),refl=M('#f2f5f2',{emissive:'#dfe6e2',emissiveIntensity:.35}),skin=M('#d9a37f'),glove=M('#2b2b2b'),helm=M('#ffffff',{roughness:.3});
const cg=new T.Group;S.add(cg);
const up=V(0,1,0),d=V(0,0,0);
const span=(o,a,b)=>{o.position.copy(a).add(b).multiplyScalar(.5);d.copy(b).sub(a).normalize();o.quaternion.setFromUnitVectors(up,d)};
/* рукав или штанина: одна сплошная оболочка, которая плавно гнётся в суставе */
const NS=34,NR=14;
function limb(mat,prof,par,fl=.1){const g=new T.BufferGeometry,n=(NS+1)*(NR+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=[],ix=[];
 for(let i=0;i<=NS;i++)for(let j=0;j<=NR;j++){uv.push(j/NR,i/NS);if(i<NS&&j<NR){const a=i*(NR+1)+j,c=a+NR+1;ix.push(a,a+1,c,a+1,c+1,c)}}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const uvA=g.attributes.uv.array,B_=V(0,0,0),m=add(g,mat,0,0,0,par);m.frustumCulled=false;const p0=V(0,0,0),p2=V(0,0,0),c=V(0,0,0),tn=V(0,0,0),N=V(0,0,0),d1=V(0,0,0),d2=V(0,0,0);
 const rad=v=>{let i=0;while(i<prof.length-2&&v>prof[i+1][0])i++;const[a,x]=prof[i],[b,y]=prof[i+1];return mix(x,y,ss(a,b,v))};

 const PRE=9,CP=[],TP=[],NP=[],BD=[];for(let i=0;i<=NS;i++){CP.push(V(0,0,0));TP.push(V(0,0,0));NP.push(V(0,0,0));BD.push(0)}const d0=V(0,0,0);
 const fil=(a,e,b,da,db,f,t,i)=>{const w=1-t;p0.copy(e).addScaledVector(da,-f);p2.copy(e).addScaledVector(db,f);CP[i].copy(p0).multiplyScalar(w*w).addScaledVector(e,2*w*t).addScaledVector(p2,t*t);TP[i].copy(da).multiplyScalar(w).addScaledVector(db,t).normalize()};
 /* c0: точка внутри корпуса, от неё рукав плавно выходит через плечо к локтю */
 m.userData.lay=(a,e,b,B,c0)=>{d1.copy(e).sub(a);d2.copy(b).sub(e);const l1=d1.length(),l2=d2.length();d1.normalize();d2.normalize();let l0=0,f0=0;const K0=c0?PRE:0;if(c0){d0.copy(a).sub(c0);l0=d0.length();d0.normalize();f0=Math.min(.075,l0*.8)}let mid=0,best=9;
  for(let i=0;i<=NS;i++){const q=i<K0?-l0+(l0+f0)*i/K0:mix(c0?f0:0,l1+l2,(i-K0)/(NS-K0));BD[i]=0;
   if(q<-f0){CP[i].copy(a).addScaledVector(d0,q);TP[i].copy(d0)}
   else if(c0&&q<f0)fil(c0,a,e,d0,d1,f0,(q+f0)/(2*f0),i);
   else if(q<l1-fl){CP[i].copy(a).addScaledVector(d1,q);TP[i].copy(d1)}
   else if(q>l1+fl){CP[i].copy(e).addScaledVector(d2,q-l1);TP[i].copy(d2)}
   else{const t=(q-l1+fl)/(2*fl);fil(a,e,b,d1,d2,fl,t,i);BD[i]=Math.sin(t*Math.PI)}
   if(Math.abs(q-l1)<best){best=Math.abs(q-l1);mid=i}NP[i].x=q/(l1+l2)}
  const vs=NP.map(n=>n.x);NP[mid].crossVectors(B,TP[mid]).normalize();
  for(let i=mid+1;i<=NS;i++)NP[i].copy(NP[i-1]).addScaledVector(TP[i],-NP[i-1].dot(TP[i])).normalize();for(let i=mid-1;i>=0;i--)NP[i].copy(NP[i+1]).addScaledVector(TP[i],-NP[i+1].dot(TP[i])).normalize();
  let k=0;for(let i=0;i<=NS;i++){const v=vs[i],R0=rad(Math.max(0,v))*(i===0?0:1),bend=BD[i],N=NP[i],c=CP[i];B_.crossVectors(TP[i],N);
   for(let j=0;j<=NR;j++){const th=(j/NR*2-1)*Math.PI,cs=Math.cos(th),sn=Math.sin(th),x=N.x*cs+B_.x*sn,y=N.y*cs+B_.y*sn,z=N.z*cs+B_.z*sn,R_=R0*(1+bend*(cs>0?.13*cs:.06*cs));
    uvA[(i*(NR+1)+j)*2+1]=clamp(v);pos[k]=c.x+x*R_;nor[k++]=x;pos[k]=c.y+y*R_;nor[k++]=y;pos[k]=c.z+z*R_;nor[k++]=z}}
  if(c0)g.attributes.uv.needsUpdate=true;g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};return m}
/* кисть: ладонь, четыре пальца из двух рядов фаланг (каждый ряд одним объектом) и большой палец. sg: -1 левая, 1 правая */
const FL=[.030,.035,.037,.033],fingerRow=d=>{const P=[],N=[],I=[];FL.forEach((l,i)=>{const h=d?l*.9:l,g=new T.CapsuleGeometry(d?.0118:.0125,h,3,8);g.translate(-.036+i*.024,h/2,0);const b=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const q of g.index.array)I.push(q+b)});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g},FR=[fingerRow(0),fingerRow(1)];
function hand(mat,par,sg){const g=new T.Group;g.scale.setScalar(1.12);par.add(g);const pl=add(new T.CapsuleGeometry(.03,.03,6,14),mat,0,.012,0,g);pl.scale.set(1.58,1,.82);
 const a=new T.Group,b=new T.Group;a.position.y=.044;g.add(a);add(FR[0],mat,0,0,0,a);b.position.y=.035;a.add(b);add(FR[1],mat,0,0,0,b);
 const t=new T.Group;t.position.set(.034,-.004,sg*.006);g.add(t);add(new T.CapsuleGeometry(.0155,.05,5,10),mat,0,.034,0,t);add(new T.CylinderGeometry(.04,.046,.045,14),mat,0,-.04,0,g);
 /* curl: 0 ладонь открыта, 1 кулак. th: 0 прижат, .5 отставлен, 1 поднят вверх */
 g.userData.pose=(curl,th)=>{a.rotation.x=sg*curl*1.5;b.rotation.x=sg*curl*1.75;t.rotation.z=-mix(.15,1.5,th);t.rotation.x=sg*.5*curl*(1-th);t.scale.setScalar(mix(1,1.05,ss(.6,1,th)))};g.userData.pose(.8,.1);return g}
const helmM=M('#ffffff',{roughness:.3}),crM=M('#15181a',{roughness:.45});
function helmet(g){const hs=add(new T.SphereGeometry(.14,22,14,0,6.3,0,1.65),helmM,0,.05,0,g);hs.scale.set(.95,.95,1.1);add(new T.CylinderGeometry(.15,.155,.018,24),helmM,0,.045,-.02,g);const c=add(new T.TorusGeometry(.1375,.0065,8,28,2.5),crM,0,.052,0,g);c.rotation.order='YXZ';c.rotation.y=Math.PI/2;c.rotation.z=.32;c.scale.set(1.1,.95,3.6)}
/* игрушечная голова: скруглённый цилиндр, глаза-точки, улыбка. Смотрит в сторону -z */
const HG=new T.LatheGeometry([[0,-.108],[.06,-.108],[.083,-.1],[.1,-.082],[.106,-.058],[.106,.062],[.1,.088],[.082,.106],[.055,.114],[0,.116]].map(a=>new T.Vector2(...a)),28),eyeM=M('#17181b',{roughness:.3}),mouM=M('#7c2f28');
function head(sk,par,y){const g=new T.Group;g.position.set(0,y,-.01);g.rotation.order='YXZ';par.add(g);add(HG,sk,0,0,0,g);
 for(const x of[-.036,.036]){const e=add(new T.SphereGeometry(.0135,12,10),eyeM,x,.016,-.0985,g);e.scale.set(1,1.25,.5);const b=add(new T.CapsuleGeometry(.0042,.022,3,6),eyeM,x,.046,-.0985,g);b.rotation.z=Math.PI/2+(x>0?-.16:.16)}
 const m=add(new T.TorusGeometry(.036,.0052,6,16,Math.PI*.72),mouM,0,-.022,-.1035,g);m.rotation.z=Math.PI*1.14;return g}
const sleeve=cloth(512,512,(x,poly,tape)=>{poly(CH,[0,512],[512,512],[512,396],[384,360],[256,396],[128,360],[0,396]);x.strokeStyle=TEAL;x.lineWidth=7;x.beginPath();[[0,386],[128,350],[256,386],[384,350],[512,386]].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();
 tape(20,[0,322],[128,298],[256,322],[384,298],[512,322]);poly(CH,[196,272],[226,284],[286,284],[316,272],[322,220],[290,176],[222,176],[190,220]);tape(20,[0,128],[512,128]);poly(CH,[0,0],[512,0],[512,62],[0,62])});
const pants=cloth(512,512,(x,poly,tape)=>{poly('#22343d',[0,0],[512,0],[512,512],[0,512]);poly('#2f444e',[170,300],[342,300],[356,236],[322,188],[190,188],[156,236]);tape(22,[0,120],[512,120])});
const AP=[[0,.09],[.12,.084],[.34,.068],[.5,.06],[.62,.06],[.86,.047],[1,.044]],LP=[[0,.108],[.15,.106],[.38,.09],[.5,.08],[.64,.078],[.9,.058],[1,.056]];
const tan=M('#e0a552');const A=[0,1].map(()=>({m:limb(sleeve,AP,cg),h:null}));A.forEach((a,i)=>a.h=hand(skin,cg,i?1:-1));/* v9: руки цвета лица *//* часы живут на манжете рукава и поворачиваются вместе с предплечьем, а не с кистью */
{const g=A[0].w=new T.Group;cg.add(g);const b=add(new T.CylinderGeometry(.052,.053,.024,18),eyeM,0,0,0,g);const c=add(new T.CylinderGeometry(.034,.034,.016,20),eyeM,0,0,.053,g);c.rotation.x=Math.PI/2;const q=add(new T.CylinderGeometry(.027,.027,.004,20),M('#e9fbff',{emissive:'#7fdcff',emissiveIntensity:.35}),0,0,.0625,g);q.rotation.x=Math.PI/2};
const boot=()=>{const g=new T.Group;cg.add(g);const a=add(new T.CapsuleGeometry(.056,.15,6,14),glove,0,0,-.02,g);a.rotation.x=Math.PI/2;a.scale.set(1,1,.85);add(new T.CylinderGeometry(.062,.06,.12,16),glove,0,.055,.055,g);add(new T.CylinderGeometry(.064,.064,.014,16),hv,0,.09,.055,g);return g};
const L=[0,1].map(()=>({m:limb(pants,LP,cg,.12),h:boot()}));
/* напарник в комнате */
const mate=new T.Group;mate.rotation.order='YXZ';mate.rotation.y=Math.PI;S.add(mate);const mSk=M('#d9a37f'),mBl='#2f6ea8';
{const b=add(new T.CapsuleGeometry(.17,.36,10,24),M(mBl),0,.03,0,mate);b.scale.set(1.14,1,.8);{const P=b.geometry.attributes.position;for(let i=0;i<P.count;i++)P.setX(i,P.getX(i)*(1+.12*ss(-.3,.7,P.getY(i)/.35)));b.geometry.computeVertexNormals()}add(new T.CylinderGeometry(.054,.066,.14,14),mSk,0,.4,0,mate);add(new T.CapsuleGeometry(.155,.3,8,20),M(mBl),0,-.2,0,mate).scale.set(1.14,1,.8);const lg=new T.Group;mate.add(lg);mate.userData.lg=lg;for(const x of[-.1,.1])add(new T.CapsuleGeometry(.09,.8,6,12),M('#2a3338'),x,-.8,0,lg)}
const mHead=head(mSk,mate,.53);helmet(mHead);
const mSlv=cloth(64,256,(x,poly)=>{poly('#d9a37f',[0,0],[64,0],[64,256],[0,256]);poly(mBl,[0,256],[64,256],[64,150],[0,150]);poly('#24588a',[0,158],[64,158],[64,148],[0,148])});
const MA=[0,1].map(()=>({m:limb(mSlv,[[0,.084],[.2,.075],[.4,.064],[.43,.05],[.6,.05],[.88,.036],[1,.034]],cg),h:null}));MA.forEach((a,i)=>a.h=hand(mSk,cg,i?-1:1));
const body=new T.Group;cg.add(body);
{const t=add(flatV(new T.CapsuleGeometry(.165,.3,10,32)).rotateY(Math.PI),jacket,0,.28,0,body);t.scale.set(1.2,1,.82);{const P=t.geometry.attributes.position;for(let i=0;i<P.count;i++){const v=P.getY(i)/.315,k=1+.1*ss(-.3,.7,v)-.07*Math.exp(-((v+.45)**2)*9);P.setX(i,P.getX(i)*k)}t.geometry.computeVertexNormals()}add(new T.CylinderGeometry(.078,.098,.07,20),M(CH),0,.5,0,body);const w=add(new T.CapsuleGeometry(.16,.06,8,18),navy,0,.02,0,body);w.scale.set(1.18,1,.9);
add(new T.TorusGeometry(.18,.022,8,24),blk,0,.08,0,body).rotation.x=Math.PI/2;
for(const[x,c]of[[.2,'#d9b13b'],[-.2,'#b9c2c5'],[.12,'#b9c2c5']])add(new T.TorusGeometry(.035,.008,6,14),M(c,{metalness:.6,roughness:.3}),x,.0,.12,body);
add(new T.CylinderGeometry(.055,.06,.1,12),skin,0,.57,0,body);const hd=head(skin,body,.7);body.userData.h=hd;const he_=new T.Group;hd.add(he_);body.userData.he=he_;
helmet(he_);}
const seat=add(box(.56,.035,.26),M('#a8713f'),0,0,0,cg);
const desc=add(box(.07,.15,.045),M('#d6322a',{metalness:.3,roughness:.4}),0,0,0,cg),grab=add(box(.06,.1,.045),M('#e6b92f',{metalness:.4,roughness:.4}),0,0,0,cg);
const drv=new T.Group;cg.add(drv);add(new T.CylinderGeometry(.034,.034,.15,16),M('#d0121f'),0,0,.03,drv).rotation.x=Math.PI/2;add(box(.042,.13,.05),blk,0,-.08,.07,drv);add(box(.06,.045,.09),M('#d0121f'),0,-.16,.07,drv);const bit=add(new T.CylinderGeometry(.012,.012,.12,6),steel,0,0,-.1,drv);bit.rotation.x=Math.PI/2;
const vac=new T.Group;cg.add(vac);{const gr=M('#25292c',{roughness:.55,side:T.DoubleSide}),R_=.132;add(new T.CylinderGeometry(R_,R_,.34,32,1,true),gr,0,0,0,vac);add(new T.CylinderGeometry(R_,R_,.012,32),gr,0,-.165,0,vac);for(const y of[.17,-.165]){const q=add(new T.TorusGeometry(R_,.008,8,36),M('#3a4044'),0,y,0,vac);q.rotation.x=Math.PI/2}
const h=add(new T.TorusGeometry(R_,.007,8,28,Math.PI),M('#8f999d',{metalness:.6,roughness:.35}),0,.165,0,vac);h.rotation.x=-.5;h.scale.y=.85;add(box(.2,.028,.03),blk,.13,.15,-.02,vac).rotation.z=.35}
/* верёвки */
const cyl=new T.CylinderGeometry(1,1,1,7),rope=m=>add(cyl,m,0,0,0,S),rw=M('#ffffff'),rs=M('#e0322a'),rb=M('#2b6fb0',{transparent:true}),blkR=M('#22313a',{transparent:true});
const r1=[0,1,2,3].map(()=>rope(rw)),r2=[0,1,2,3].map(()=>rope(rs)),ru=[0].map(()=>rope(rb)),sl=[0,1,2,3].map(()=>rope(blkR));
const seg=(o,a,b,r=.011)=>{const l=a.distanceTo(b);o.visible=l>.01;if(!o.visible)return;span(o,a,b);const R_=Math.max(r,o.position.distanceTo(cam.position)*.0011);o.scale.set(R_,l,R_)};
for(const x of[2.4,2.8])add(box(.26,.06,.72),M('#1d2a31'),x,H+.78,-.04);
const anc=[[1.4,H+.8,-4.15],[3.8,H+.8,-4.15]].map(a=>{add(new T.TorusGeometry(.07,.016,8,18),steel,...a);add(box(.94,.07,.94),blk,a[0],a[1],-4.6);return V(...a)});
const bx_=V(0,0,0),bz_=V(0,0,0),mt=new T.Matrix4;
const dirMix=(a,m,b,w)=>{const k=1-w;return a.clone().multiplyScalar(k*k).addScaledVector(m,2*k*w).addScaledVector(b,w*w).normalize()},q1=new T.Quaternion;
const face=(h,f,hint)=>{bx_.copy(hint).addScaledVector(f,-hint.dot(f));if(bx_.lengthSq()<.02)bx_.set(0,0,-1).addScaledVector(f,f.z);bx_.normalize();bz_.crossVectors(bx_,f);mt.makeBasis(bx_,f,bz_);return h.setFromRotationMatrix(mt)};
/* over: жест поверх рабочей позы. Поворачиваются плечо и предплечье, а не тянется кисть, поэтому локоть не скачет */
const ik=(o,a,b,l1,l2,pole,c0,over)=>{const v=b.clone().sub(a);let D=v.length();const mx=(l1+l2)*.985;if(D>mx){v.multiplyScalar(mx/D);D=mx}const n=v.clone().normalize(),k=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-k*k));const pl=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();const e=a.clone().addScaledVector(n,k).addScaledVector(pl,h),hh=a.clone().add(v);
 let u=e.clone().sub(a).normalize(),f=hh.sub(e).normalize();const q=o.h?o.h.quaternion:q1;face(q,f,up);
 if(over&&over.w>0){const f0=f;u=dirMix(u,over.um,over.u,over.w);f=dirMix(f0,over.fm,over.f,over.w);q.slerp(face(new T.Quaternion,f,over.hint),over.w)}
 e.copy(a).addScaledVector(u,l1);const w=e.clone().addScaledVector(f,l2);const B=V(0,0,0).crossVectors(u,f);if(B.lengthSq()<1e-4)B.crossVectors(n,pl);o.m.userData.lay(a,e,w,B.normalize().negate(),c0);if(o.h)o.h.position.copy(w).addScaledVector(f,.03);if(o.w){o.w.position.copy(w).addScaledVector(f,-.034);o.w.quaternion.copy(q)}return w};

/* подписи в сцене */
const tags=[['рабочая верёвка',()=>V(2.05,H+.79,-2.3),.085,.125,1],['страховочная верёвка',()=>V(3.35,H+.79,-2.6),.085,.125,0],['внутренний блок',()=>V(1.66,IY+.08,IZ+.43),.672,.7,1]].map(([t,f,a,b,l])=>{const e=document.createElement('div');e.className='tag'+(l?' l':'');e.textContent=t;stage.append(e);return{e,f,a,b,l}});

/* сценарий: камера */
const K=[[0,[-19,15,40],[0,23.5,0],40],[.085,[-1.6,5.6,4.8],[2.4,1.1,-1.4],42,1],[.232,[-1.6,5.6,4.8],[2.4,1.1,-1.4],42,1],[.258,[-.6,22.55,2.5],[2.1,21.5,.4],38],[.336,[-.6,22.55,2.5],[2.1,21.5,.4],38],[.36,[-1.05,22.55,2.45],[1.63,21.5,.4],38],[.466,[-1.05,22.55,2.45],[1.63,21.5,.4],38],[.5,[.5,22.9,4.7],[.95,22,.3],42],[.53,[.4,22.9,4.7],[1,22,.3],42],[.6,[-.6,22.8,4.4],[1.65,21.9,.3],41],[.628,[-.5,22.7,4],[1.75,21.8,.3],40],[.648,[1.5,23.4,2.7],[2.2,21.85,.3],40],[.662,[1.6,23.4,2.75],[2.2,21.87,.3],40],[.68,[4.5,23.35,4.0],[2.2,22.5,-.1],40],[.698,[1.85,22.75,5.7],[1.62,22.15,.3],40],[.735,[1.8,22.65,5.6],[1.62,22.15,.3],40],[.85,[-2.2,1.8,7.5],[1.8,.4,.3],44,1],[1,[-3.6,2.2,10],[1.7,.4,.2],44,1]].map(([p,a,b,f,r])=>({p,a:V(...a),b:V(...b),f,r}));
const sceneP=[[-1,.03],[.262,.425],[.47,.628],[.678,.748]];/* v10: последняя надпись вместе с запуском вентилятора (.66) */
const YW=ty+.22;
/* [точка сценария, сколько прокруток колеса до неё]. Одна прокрутка = U пикселей */
/* Скорость: телефон 140 px на прокрутку, компьютер 150 px (в 1,5 раза медленнее прежних 100) */
const U=matchMedia('(pointer:coarse)').matches?140:150;
/* v11: темп выровнен под колесо мыши. Число после точки сценария — сколько щелчков колеса на участок.
   Ключевые моменты 2–3 щелчка, переезды 1–2. Всего около 21 щелчка */
const WP=[[0,0],[.085,1.5],[.255,2.5],[.34,3],[.425,2],[.466,.5],[.53,2],[.632,3],[.662,1.5],[.688,1.5],[.698,.5],[.735,1.5],[1,1.5]];{let a=0;for(const w of WP)w[2]=a+=w[1]}const NT=WP[WP.length-1][2];
const warp=v=>{let i=1;while(i<WP.length-1&&v>WP[i][2])i++;const a=WP[i-1],b=WP[i];return mix(a[0],b[0],clamp((v-a[2])/(b[2]-a[2])))};
const STG=[[0,'общий план'],[.085,'спуск'],[.25,'кронштейн 1'],[.336,'кронштейн 2'],[.466,'приём блока'],[.53,'блок на кронштейны'],[.628,'трасса'],[.662,'прозрачная стена'],[.688,'палец вверх'],[.735,'спуск вниз']];
const py=p=>p<.735?mix(35,YW,ss(.088,.25,p)):mix(YW,YW-2*FH,ss(.74,1,p));
const px=p=>{let x=2.5;x=mix(x,2.15,ss(.25,.275,p));x=mix(x,1.66,ss(.336,.36,p));x=mix(x,1.16,ss(.466,.5,p));x=mix(x,1.98,ss(.53,.57,p));x=mix(x,2.46,ss(.566,.61,p));x=mix(x,2.6,ss(.628,.646,p));x=mix(x,2.66,ss(.665,.685,p));return x};
/* пауза прокрутки: u идёт 0 -> 1 (середина), затем тем же путём назад; при прокрутке назад ускоренно */
const ID={clip:null,u:0,dir:0,hold:0,still:0,n:0,fast:false},held=[0,0];
const DUR={down:1.9,sides:2.4,scratch:1.6,watch:1.4,wave:1.5,stretch:6,look:1.1},HOLD={down:1.4,sides:.4,scratch:1.8,watch:1.6,wave:2,stretch:0,look:.3};/* v10: взгляд в камеру держится 0,3 с */
const ORDER=['down','look','wave','watch','stretch','look','scratch','sides'];
/* v9: взгляд в камеру только если хватает поворота головы (до 75°) и корпуса */
let lookOK=false;const HMAX=1.3;
/* жесты руками и потягивание только когда в руках ничего нет; голову поворачивать можно всегда */
const can=c=>c==='look'?lookOK:c==='down'||c==='sides'||held[0]<.02&&held[1]<.02;
const inMeet=p=>p>.66&&p<.745;
function idle(dt,moved,p){if(calm)return;ID.still=moved?0:ID.still+dt;
 if(!ID.clip){if(ID.still>=5&&p>.04&&!inMeet(p)){let c=ORDER[ID.n++%ORDER.length];while(!can(c))c=ORDER[ID.n++%ORDER.length];ID.clip=c;ID.u=0;ID.dir=1;ID.hold=0;ID.fast=false}return}
 if(moved)ID.fast=true;
 if(ID.clip==='stretch'){/* не отматывается: доходит до ближайшего ровного положения */const a=ID.u;ID.u+=dt/DUR.stretch*(ID.fast?1.5:1);if(ID.u>=1||ID.fast&&a<.5&&ID.u>=.5)fin();return}
 if(moved)ID.dir=-1;
 if(ID.dir>0){ID.u=Math.min(1,ID.u+dt/DUR[ID.clip]);if(ID.u===1&&(ID.hold+=dt)>HOLD[ID.clip])ID.dir=-1}else{ID.u-=dt/(ID.fast?(ID.clip==='down'||ID.clip==='sides'?.45:.65):DUR[ID.clip]);if(ID.u<=0)fin()}}
const fin=()=>{ID.clip=null;ID.u=0;ID.still=ID.fast?0:1.5};
let DT=.016,SW=calm?0:1;
let QK=1,vw=1,vh=1,tall=false;
const HD=document.querySelector('.site-header');let HH=0;
const size=()=>{HH=HD?HD.offsetHeight:0;document.documentElement.style.setProperty('--hh',HH+'px');vw=stage.clientWidth;vh=stage.clientHeight;film.style.height=(NT*U+innerHeight)+'px';tall=vw<=760;R.setPixelRatio(Math.min(devicePixelRatio||1,tall?1.6:1.5)*QK);R.setSize(vw,vh,false);cam.aspect=vw/vh};
if(window.ResizeObserver&&HD)new ResizeObserver(()=>{if(HD.offsetHeight!==HH)size()}).observe(HD);
const mixV=(a,b,t)=>a.clone().lerp(b,t);
/* этап 11/12: страховка: альпинист (вся фигура) остаётся в кадре; поля узкие; если он уже у края по сценарию, запас 4% */
const TLB=new T.Box3(),TLC=[...Array(8)].map(()=>new T.Vector3()),TLV=new T.Vector3();
const tlExt=()=>{let a=9,b=-9,c=9,d=-9;for(const v of TLC){TLV.copy(v).project(cam);a=Math.min(a,TLV.x);b=Math.max(b,TLV.x);c=Math.min(c,TLV.y);d=Math.max(d,TLV.y)}return[a,b,c,d]};
const TLP=new T.Vector3(),TLQ=new T.Vector3(),TLT=new T.Vector3(),TLU=new T.Vector3(0,1,0);
const tlLook=(at,k)=>{/* этап 12: облёт вокруг точки: на общем плане это здание, рядом с альпинистом — его грудь */
 cam.position.copy(TLQ);const w=TL.w;body.getWorldPosition(TLP);TLP.y+=.25;TLP.lerpVectors(at,TLP,w);
 const ya=TL.x*mix(.07,.245,w)*k,pi=-TL.y*mix(.052,.157,w)*k,d=at.clone().sub(cam.position),ax=TLU.clone().cross(d).normalize();
 const o=cam.position.clone().sub(TLP).applyAxisAngle(TLU,ya).applyAxisAngle(ax,pi),g=at.clone().sub(TLP).applyAxisAngle(TLU,ya).applyAxisAngle(ax,pi);
 cam.position.copy(TLP).add(o);TLT.copy(TLP).add(g);cam.lookAt(TLT);cam.rotateZ(TL.x*.035*k*(.4+.6*w));cam.updateMatrixWorld()};
const tiltCam=at=>{TL.k=1;if(!(TL.x||TL.y)){TL.ks=1;return}TLQ.copy(cam.position);
 TLB.makeEmpty();for(const o of[body,seat,A[0].h,A[1].h,L[0].h,L[1].h])TLB.expandByObject(o);for(const o of[A[0].m,A[1].m,L[0].m,L[1].m])TLB.expandByObject(o,true);
 const n=TLB.min,x=TLB.max;let i=0;for(const a of[n.x,x.x])for(const b of[n.y,x.y])for(const c of[n.z,x.z])TLC[i++].set(a,b,c);
 const d0=tlExt(),L_=tall?[-.97,.97,-.84,.95]:[-.97,.97,-.95,.95],e_=.04,lim=[Math.min(L_[0],d0[0]-e_),Math.max(L_[1],d0[1]+e_),Math.min(L_[2],d0[2]-e_),Math.max(L_[3],d0[3]+e_)];
 const ok=k=>{tlLook(at,k);const e=tlExt();return e[0]>=lim[0]&&e[1]<=lim[1]&&e[2]>=lim[2]&&e[3]<=lim[3]};
 let ka=1;if(!ok(1)){let lo=0,hi=1;for(let j=0;j<7;j++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m}ka=lo}
 /* страховка без рывка: допустимая доля хода меняется плавно (около 0,15 с) */
 TL.ks+=(ka-TL.ks)*(1-Math.exp(-DT*7));TL.k=Math.min(1,TL.ks);tlLook(at,TL.k)};
window.__tlBox=()=>TLB;
function draw(p,t,cp=p){
 /* время суток */
 const dp=Math.min(p,.45);let i=0;while(i<day.length-2&&dp>day[i+1].p)i++;const a=day[i],b=day[i+1],k=clamp((dp-a.p)/(b.p-a.p));
 skyU.a.value.copy(a.a).lerp(b.a,k);skyU.b.value.copy(a.b).lerp(b.b,k);skyU.s.value.copy(a.s).lerp(b.s,k);S.fog.color.copy(skyU.b.value);
 sun.color.copy(a.l).lerp(b.l,k);sun.intensity=mix(a.i,b.i,k);hemi.intensity=mix(a.h,b.h,k);hemi.color.copy(skyU.b.value).lerp(C('#fff'),.5);const sdv=mixV(a.d,b.d,k).normalize();skyU.d.value.copy(sdv);
 
 /* камера */
 const eye=V(0,0,0),at=V(0,0,0);let fov=0,wt=0;for(let j=-10;j<=10;j++){const q=clamp(cp+j*.0055),w=11-Math.abs(j);let i=0;while(i<K.length-2&&q>K[i+1].p)i++;const c0=K[i],c1=K[i+1],e=clamp((q-c0.p)/(c1.p-c0.p)),h=py(clamp(p+j*.0055));eye.addScaledVector(V(0,0,0).lerpVectors(c0.a,c1.a,e).add(V(0,c0.r?h*(1-e):0,0)).add(V(0,c1.r?h*e:0,0)),w);at.addScaledVector(V(0,0,0).lerpVectors(c0.b,c1.b,e).add(V(0,c0.r?h*(1-e):0,0)).add(V(0,c1.r?h*e:0,0)),w);fov+=mix(c0.f,c1.f,e)*w;wt+=w}eye.multiplyScalar(1/wt);at.multiplyScalar(1/wt);fov/=wt;
 {const D=eye.distanceTo(at),w=SW*D;eye.add(V(Math.sin(t*.53)+.5*Math.sin(t*1.13+1),.8*Math.sin(t*.71+2)+.4*Math.sin(t*1.37),.5*Math.sin(t*.43)).multiplyScalar(.0187*w));at.add(V(Math.sin(t*.61+.7),Math.sin(t*.47+2.1),0).multiplyScalar(.0048*w))}
 const pull=tall?1.12+.2*ss(.665,.69,cp)*(1-ss(.735,.77,cp))+.2*ss(.47,.5,cp)+0:1;cam.position.copy(at).add(eye.sub(at).multiplyScalar(pull));TL.D=cam.position.distanceTo(at);cam.fov=fov*(tall?1.22:1);/* v12: поворот вокруг камеры; этап 8: полная амплитуда ±20° по обеим осям рядом с альпинистом, 10% на общем плане и на финальном спуске */TL.w=ss(.02,.11,cp)*(1-ss(.74,.82,cp));cam.lookAt(at);
 const he=1-ss(.03,.07,cp);
 if(tall)cam.setViewOffset(vw,vh,0,vh*mix(.17,-.205,he),vw,vh);else cam.setViewOffset(vw,vh,-vw*.15,0,vw,vh);
 cam.updateMatrixWorld();sky.position.copy(cam.position);
 sun.target.position.copy(at);sun.position.copy(at).addScaledVector(sdv,70);
 /* окно, напарник, блок */
 sash.rotation.y=-1.72*Math.max(ss(.468,.495,p)*(1-ss(.632,.652,p)),ss(.66,.678,p)*(1-ss(.735,.75,p)));
 const o1=ss(.485,.53,p),o2=ss(.53,.57,p),o3=ss(.566,.61,p),o4=ss(.61,.632,p);
 unit.visible=p>.466;const swing=calm?0:Math.sin(t*1.4)*.02*o2*(1-o3);
 unit.position.set(mix(mix(.46,1.2,o2),UX,o3)+swing,mix(mix(UY+.37,UY+.3,o2),UY+.12,o3)-.12*o4,mix(mix(mix(-1.25,.78,o1),.72,o2),.6,o3)-(.6-UZ)*o4);unit.rotation.y=-Math.PI/2*(1-o2);
 const run=ss(.66,.667,p);unit.userData.fan.rotation.z-=calm?0:run*13*DT;
 const ra=ss(.495,.52,p)*(1-ss(.632,.65,p)),top=unit.position.clone().add(V(0,.62,0));rb.opacity=blkR.opacity=ra;
 [...ru,...sl].forEach(o=>{o.visible=false;o.castShadow=ra>.6});
 if(ra>.01){seg(ru[0],V(UX,H+.8,.32),top);for(let j=0;j<4;j++)seg(sl[j],top,V(j%2?.36:-.36,.28,j>1?.1:-.1).applyEuler(unit.rotation).add(unit.position),.008)}
 const xr=ss(.662,.676,p)*(1-ss(.728,.74,p)),op=xr<.01;gWall.opacity=mix(1,.14,xr);gGl.opacity=mix(1,.12,xr);gFr.opacity=mix(1,.3,xr);gWall.depthWrite=gGl.depthWrite=gFr.depthWrite=op;
 ind.visible=xr>.005;inn.forEach(o=>o.visible=ind.visible);airM.opacity=.85*ss(.45,1,xr);air.forEach((o,i)=>{o.visible=airM.opacity>.01;const q=calm?.75:((t*.5+i*.27)%1.5),n=o.userData.n,a=Math.floor(clamp(q-.5)*n)*36,b=Math.floor(clamp(q)*n)*36;o.geometry.setDrawRange(a,b-a)});
 const gm=ss(.668,.69,p)*(1-ss(.728,.742,p)),ok=ss(.688,.7,p)*(1-ss(.72,.73,p)),pump=calm?0:Math.sin(t*5)*.016*ok;
 mate.visible=p>.466&&p<.652||p>.655&&p<.75;const back=ss(.535,.57,p);
 if(p<.655){mate.position.set(.42,ty+1.28,clamp(unit.position.z-1.1,-1.95,-.52)-back*.9);mate.rotation.x=0;mHead.rotation.set(0,0,0)}
 else{const go=ss(0,.55,gm),ln=ss(.4,1,gm);mate.position.set(mix(.36,.44,go),ty+mix(1.28,1.21,ln),mix(-1.5,-.2,go)+.305*ln);mate.rotation.x=-.75*ln;const hf=1-ss(.718,.732,p);mHead.rotation.set(.62*ln*hf,1.02*ln*hf,0)}
 mate.rotation.y=Math.PI+.06*gm;mate.userData.lg.visible=p<.655||gm<.3;mate.updateMatrixWorld(true);
 const mz=ss(.47,.49,p)*(1-back);
 for(let j=0;j<2;j++){const sx=j?.195:-.195,a0=mate.localToWorld(V(-sx,.215,0)),c0=mate.localToWorld(V(-sx*.35,.2,0)),e=unit.position.clone().add(V(j?.17:-.17,-.12,-.36)),rest=a0.clone().add(V(sx*.15,-.62,-.04));let tgt=mixV(rest,e,p<.655?mz:0);const k=j?ok:0;if(p>.655){tgt=mixV(a0.clone().add(V(sx*-.3,-.3,.22)),j?a0.clone().add(V(.1,-.3,.26)):V(.27,ty+.96,.2),gm);if(j)tgt=mixV(tgt,V(1.34,ty+1.46+pump,.5),ok)}
  ik(MA[j],a0,tgt,.36,.35,p<.655?V(sx*2,-.8,0):j?V(.1,-1,.25):V(-1,-.1,.35),c0);/* v9: кисть продолжает предплечье, большой палец вверх */MA[j].h.userData.pose(mix(.55,1,k),k);MA[j].m.visible=MA[j].h.visible=mate.visible}
 /* трасса подключается одним движением */
 const tc=ss(.645,.662,p);layTrack(tc);
 /* альпинист */
 const Y=py(p),X=px(p)+(calm?0:Math.sin(t*.9)*.012),Z=mix(.95,.74,ss(.225,.255,p)*(1-ss(.735,.75,p))),P=V(X,Y,Z);

 const bk=j=>{const a=j?.338:.255,f=(x,y)=>ss(a+x,a+y,p);return{reach:f(0,.011),c:f(.012,.034),free:f(.064,.074),lin:f(.008,.02),up:f(.022,.044),s:clamp((p-a-.047)/.011),dn:f(.06,.076),lout:f(.077,.085),hid:p<a+.011}},B=[bk(0),bk(1)];
 const wu=ss(.49,.51,p)*(1-ss(.628,.64,p)),wp=ss(.629,.644,p)*(1-ss(.68,.693,p)),wd=ss(.248,.26,p)*(1-ss(.425,.44,p));
 const work=ss(.248,.262,p)*(1-ss(.735,.745,p));
 /* взгляд во время паузы */
 const iu=ID.clip?ID.u:0,cl=ID.clip;let ly=0,lx=0;if(cl==='down'){ly=ss(0,.5,iu);lx=ss(.5,1,iu)}else if(cl==='sides')ly=ss(0,.38,iu)-1.9*ss(.48,1,iu);
 const gw=c=>cl===c?iu*iu*(3-2*iu):0,scr=gw('scratch'),wat=gw('watch'),wav=gw('wave'),str=cl==='stretch'?Math.sin(iu*Math.PI*2)*Math.sin(Math.min(1,iu*6,(1-iu)*6)*Math.PI/2):0;
 const toCam=cam.position.clone().sub(P),yc=clamp(Math.atan2(-toCam.x,-toCam.z),-2.5,2.5)*wav,pc=Math.atan2(toCam.y-.7,Math.hypot(toCam.x,toCam.z));
 const lean=mix(.4,.14,Math.max(held[0],held[1]))*lx;
 const ry=yc*.34+.75*ok,itch=scr>.9&&!calm?Math.sin(t*13)*(scr-.9)*10:0;
 body.position.copy(P);body.rotation.order='YXZ';body.rotation.set(.16-.14*wd-.06*lx-.06*wat,ry+yc*.26+.38*ly+.1*lx+.45*ok+.22*wat+.9*wu*(1-.8*ly),.3*str+lean);
 const hd=body.userData.h;hd.rotation.set(mix(mix(.08,-.12,wd),.2,ok)*(1-wav)-.41*lx-.2*scr-.5*wat+clamp(pc,-.5,.55)*.8*wav,mix(0,.45,wp*.6)+.95*ly-.06*lx+.5*ok+yc*.4+.2*wat-.12*scr,.2*str);body.userData.he.rotation.x=-.07*scr+itch*.012;
 {/* v9: взгляд в камеру. Сначала, без жеста, считаем, на сколько надо повернуться */
  const lk=gw('look'),free=held[0]<.02&&held[1]<.02,BM=free?1.5:.35,hp=P.clone().add(V(0,.7,0)),dc=cam.position.clone().sub(hp);let rel=Math.atan2(-dc.x,-dc.z)-body.rotation.y;rel=Math.atan2(Math.sin(rel),Math.cos(rel));
  lookOK=Math.abs(rel)<BM+HMAX-.05&&p>.09&&!inMeet(p);
  if(lk>0){const bt=clamp(rel*.6,-BM,BM),ht=clamp(rel-bt,-HMAX,HMAX),pt=clamp(Math.atan2(dc.y,Math.hypot(dc.x,dc.z))-body.rotation.x,-.45,.5);body.rotation.y+=bt*lk;hd.rotation.y=mix(hd.rotation.y,ht,lk);hd.rotation.x=mix(hd.rotation.x,pt,lk)}
  hd.rotation.y=clamp(hd.rotation.y,-HMAX,HMAX)}
 body.updateMatrixWorld(true);const flat_=new T.Euler(.16-.14*wd,ry,0,'YXZ'),J0=(x,y,z)=>V(x,y,z).applyEuler(flat_).add(P),JR=(x,y,z)=>V(x,y,z).applyAxisAngle(up,ry).add(P);
 const J=(x,y,z)=>V(x,y,z).applyEuler(body.rotation).add(P),Jd=(x,y,z)=>V(x,y,z).applyEuler(body.rotation).normalize();
 seat.position.copy(JR(0,-.13,-.02));seat.rotation.y=ry;
 /* сидит как на стуле: бёдра вперёд, голени свободно свисают */
 for(let s=0;s<2;s++){const sg=s?1:-1,w=calm?0:Math.sin(t*1.05+s*1.9)*.035,hip=JR(sg*.092,-.02,-.03),kn=JR(sg*.1,.015,-.47),an=JR(sg*.1,-.415,-.45+w);L[s].m.userData.lay(hip,kn,an,JR(1,0,0).sub(P));L[s].h.position.copy(an).add(V(0,-.045,0));L[s].h.rotation.set(-.22+w,ry,0,'YXZ')}
 /* ведро пристёгнуто слева к поясу */
 vac.position.copy(JR(-.4,-.2,.12));vac.rotation.set(0,ry,calm?0:Math.sin(t*1.1)*.02);
 /* правая рука: кронштейн от правого бедра к стене. левая: шуруповёрт из ведра, один доворот, обратно в ведро */
 const thigh=V(X+.27,Y-.2,Z-.2),bIn=vac.position.clone().add(V(0,-.03,-.075)),bUp=vac.position.clone().add(V(-.02,.52,-.06));let hr=null,hl=null,drvOn=false;
 br.forEach((g,j)=>{const b=B[j],bx=j?1.35:1.85,hold=V(0,-.035,.4),fin=V(bx,UY-.33,0);g.visible=!b.hid;
  const c=b.c,k=1-c,m=V(X-.05,Y+.62,Z-.1),h1=fin.clone().add(hold),hp=thigh.clone().multiplyScalar(k*k).addScaledVector(m,2*k*c).addScaledVector(h1,c*c);
  g.rotation.set(1.25*k,-.5*k*c*2,0);g.position.copy(hp).sub(hold.clone().applyEuler(g.rotation));
  g.userData.b.position.z=mix(.085,.05,b.s);g.userData.b.rotation.y=b.s*9;g.userData.b.visible=b.up>.97;
  const on=b.reach*(1-b.free);if(on>0)hr={w:on,p:hp};
  const lw=b.lin*(1-b.lout);if(lw>0){const q=b.up*(1-b.dn),w=1-q,at=V(bx,UY-.4,.25-.035*b.s);const dp=bIn.clone().multiplyScalar(w*w).addScaledVector(bUp,2*w*q).addScaledVector(at,q*q);drvOn=b.lin>.99&&b.dn<1;drv.position.copy(dp);drv.rotation.set(mix(-1.5,0,ss(.25,.9,q)),0,0);bit.rotation.y=b.s*40;hl={w:lw,p:dp.clone().add(V(0,-.085,.07).applyEuler(drv.rotation))}}});
 drv.visible=drvOn;
 /* верёвки и руки */
 const bx=2.4+(X-2.5)*.25,sx=2.8+(X-2.5)*.25,e1=V(2.4,H+.82,-.3),e2=V(2.4,H+.8,.24),g1=V(2.8,H+.82,-.3),g2=V(2.8,H+.8,.24);
 const ds=J0(0,.3,-.3),gs=J0(.17,.62,-.16);desc.position.copy(ds);grab.position.copy(gs);
 const tail=.3,g0=Math.min(tail,Y-.6);const sway=calm?0:Math.sin(t*.8)*.05;
 seg(r1[0],anc[0],e1);seg(r1[1],e1,e2);seg(r1[2],e2,ds);seg(r1[3],ds,V(X+.16+sway,g0,.6));
 seg(r2[0],anc[1],g1);seg(r2[1],g1,g2);seg(r2[2],g2,gs);seg(r2[3],gs,V(X+.36-sway,Math.min(g0+.5,gs.y),.62));
 const up1=ds.clone().lerp(e2,Math.min(.3/Math.max(.3,e2.distanceTo(ds)),1)),lo=ds.clone().add(V(.06,-.22,.04));
 const lapL=JR(-.13,.13,-.36),lapR=JR(.13,.13,-.36);
 let h0=mixV(up1,lapL,work),h1=mixV(lo,lapR,work);
 if(hl)h0=mixV(h0,hl.p,hl.w);if(hr)h1=mixV(h1,hr.p.clone().add(V(0,-.03,.01)),hr.w);
 const at_=(x,y,z)=>V(x,y,z).applyEuler(unit.rotation).add(unit.position);const gl_=at_(.28,-.3,mix(-.15,.17,o2)),gr_=at_(mix(-.12,.37,o2),-.3,mix(-.13,-.06,o2));gl_.z=Math.max(gl_.z,.5);gr_.z=Math.max(gr_.z,.3);h0=mixV(h0,gl_,wu);h1=mixV(h1,gr_,wu);
 const tp=tip(tc);h0=mixV(h0,tp.clone().add(V(.06,.07,.05)),wp);
 h0=mixV(h0,V(X-.5,Y+.56+pump,Z+.4),ok);
 held[0]=Math.max(hl?hl.w:0,wu,wp,ok);held[1]=Math.max(hr?hr.w:0,wu);
 const poles=[V(-.7,-.7,.35).lerp(V(.2,-1,.35),ok),V(.7,-.7,.35).lerp(V(.15,-.8,-.9),wu*(1-ok))];
 let ov=null;const sw=calm?0:Math.sin(t*6.5);
 if(scr>0)ov={w:scr,um:Jd(-.9,-.45,-.25),u:Jd(-.88,.52,.0),fm:Jd(-.15,.9,-.35),f:Jd(.9,.2+itch*.05,.31+itch*.03),hint:Jd(0,-1,-.2)};
 else if(wat>0)ov={w:wat,um:Jd(-.5,-.75,-.5),u:Jd(-.5,-.42,-.75),fm:Jd(.1,.3,-.95),f:Jd(.62,.5,-.6),hint:Jd(.62,.5,-.6).cross(Jd(0,.62,.78)),};
 else if(wav>0){const c=cam.position.clone().sub(J(-.5,.8,-.1)).normalize(),f=Jd(-.12,1,-.12).applyAxisAngle(c,(-.25+.3*sw)*ss(.6,1,wav));ov={w:wav,um:Jd(-.75,-.6,-.4),u:Jd(-.85,-.22,-.42),fm:Jd(-.3,.5,-.8),f,hint:f.clone().cross(c.clone().negate())}}
 ik(A[0],J(-.2,.44,0),h0,.36,.35,poles[0],J(-.07,.42,0),ov);ik(A[1],J(.2,.44,0),h1,.36,.35,poles[1],J(.07,.42,0));
 if(scr>0)A[0].h.rotateX(itch*.16);
 A[0].h.userData.pose(mix(mix(.7,.42+itch*.14,scr),0,wav),mix(.2,.5,wav));
 A[1].h.userData.pose(.7,.2);if(ok>0)A[0].h.userData.pose(mix(.7,1,ok),mix(.2,1,ok));
 /* подписи */
 tiltCam(at);
 tags.forEach(o=>{const on=ss(o.a,o.a+.012,p)*(1-ss(o.b,o.b+.012,p));o.e.style.opacity=on;if(on>0){const v=o.f().project(cam),w=o.e.offsetWidth,X_=(v.x+1)/2*vw+(o.l?-w-6:6),Y_=(1-v.y)/2*vh-14;o.e.style.transform=`translate(${clamp(X_,6,vw-w-6).toFixed(1)}px,${Y_.toFixed(1)}px)`}});
 const hgt=Math.round(Y);altB.textContent=hgt+' м';altB.style.top=(1-Y/36)*100+'%';alt.style.opacity=ss(.09,.105,p)*(1-ss(.24,.255,p)*(1-ss(.74,.755,p)));
 {let i=0;const pq=warp(NN);while(i<STG.length-1&&pq>=STG[i+1][0])i++;frEl.textContent=NN.toFixed(1)+' · '+STG[i][1]+(TL.on?' · наклон '+(TL.x*mix(4,14,TL.w)*TL.k).toFixed(0)+'° '+(TL.y*mix(3,9,TL.w)*TL.k).toFixed(0)+'°':'')}
 dim.style.opacity=(.4*ss(.8,1,p)).toFixed(3);
 /* v9: «Листайте вниз» гаснет, когда альпинист проезжает третий этаж сверху (ниже 27 м) */
 hint.style.opacity=ss(27,28.2,py(p)).toFixed(3);
 caps.forEach((c,j)=>{const[a,b]=sceneP[j],o=ss(a-.018,a,p)*(1-ss(b,b+.018,p));c.style.opacity=o;c.style.visibility=o>.01?'visible':'hidden';c.style.transform=j?`translateY(${((1-o)*24).toFixed(1)}px)`:''});
 R.render(S,cam);
}
size();let cur=null,on=true,last=0,pg=null,cN=null;
let NN=0;const goal=()=>{NN=clamp((HH-film.getBoundingClientRect().top)/U,0,NT);return warp(NN)};
let slow=0,cnt=0;
const loop=n=>{if(!on)return;requestAnimationFrame(loop);if(n-last<30)return;const raw=n-last,dt=Math.min(.3,raw/1000);last=n;DT=Math.min(dt,.05);
 if(raw<400&&++cnt>20){slow=slow*.95+raw*.05;if(slow>48&&QK>.6&&cnt>80){QK*=.8;cnt=20;slow=36;size()}}
 const g=goal(),moved=pg!==null&&Math.abs(g-pg)>1e-6;pg=g;if(cN===null){cN=NN;cur=g}const mv=moved||Math.abs(NN-cN)>.02;tilt(dt,mv);idle(dt,mv,cur);if(!calm)SW+=((mv?.3:1)-SW)*(1-Math.exp(-dt*1.2));
 const hold=ID.clip==='stretch'?.12:ID.clip?1-.85*ID.u:1;
 /* v11: сглаживание в щелчках колеса: один щелчок проигрывается плавно, при отставании больше 1,5 щелчка (быстрая прокрутка) догоняет быстрее, до 5 раз */
 if(calm)cN=NN;else{const dN=NN-cN,k=5.4*hold*(1+Math.min(4,Math.max(0,Math.abs(dN)-1.5)*.8));cN+=dN*(1-Math.exp(-dt*k))}
 cur=warp(cN);draw(cur,n/1000)};
const ro=new ResizeObserver(size);ro.observe(stage);
const io=new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(loop)}else if(!v)on=false});io.observe(film);
requestAnimationFrame(loop);
window.__TL=TL;window.__film=(p,c,u,t)=>{on=false;ID.clip=c||null;ID.u=u||0;draw(p,t||1.7)};window.__id=ID;window.__R=R;window.__lookOK=()=>lookOK;
}}
