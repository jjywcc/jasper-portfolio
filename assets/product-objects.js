import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';

const _glbLoader=new GLTFLoader(),_glbCache=new Map();
function _loadGlb(name){
 if(!_glbCache.has(name)){
  _glbCache.set(name,new Promise((resolve,reject)=>{
   _glbLoader.load(`assets/models/${name}.glb?v=v16`,gltf=>resolve(gltf.scene),undefined,reject);
  }).catch(err=>{console.warn('Blender model load failed:',name,err);return null;}));
 }
 return _glbCache.get(name);
}
function _prepClone(obj){
 const c=obj.clone(true);
 c.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true;n.userData.sharedGeometry=true;}});
 return c;
}
function _swapParts(glbName,mapping){
 _loadGlb(glbName).then(scene=>{
  if(!scene)return;
  for(const [nodeName,group] of mapping){
   const src=scene.getObjectByName(nodeName);
   if(!src||!group)continue;
   for(let i=group.children.length-1;i>=0;i--){
    if(!group.children[i].userData.keepOverlay)group.remove(group.children[i]);
   }
   const clone=_prepClone(src);
   clone.position.set(0,0,0);clone.rotation.set(0,0,0);clone.scale.set(1,1,1);
   group.add(clone);
  }
  window.dispatchEvent(new Event('portfolio-asset-ready'));
 });
}
function loadSingleBlenderModel(name,targetGroup,onReady){
 _loadGlb(name).then(scene=>{
  if(!scene||!targetGroup)return;
  for(let i=targetGroup.children.length-1;i>=0;i--){
   if(!targetGroup.children[i].userData.keepOverlay)targetGroup.remove(targetGroup.children[i]);
  }
  const clone=_prepClone(scene);
  targetGroup.add(clone);
  if(onReady)onReady(clone);
  window.dispatchEvent(new Event('portfolio-asset-ready'));
 });
}
// Shared, local product geometry: used both in the portrait map and chapter close-ups.
function createPortfolioProduct(type){
 const root=new T.Group(),components=[];root.userData.components=components;
 const material=(color,metalness=0,roughness=.45)=>new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:metalness>.4?.35:.12,clearcoatRoughness:.3});
 const silver=material(0xa7b3bd,.88,.24),dark=material(0x171c25,.65,.32),gold=material(0xc4934f,.8,.25),blue=material(0x355c87,.4,.34);
 function add(geometry,m,parent=root,x=0,y=0,z=0){const mesh=new T.Mesh(geometry,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function rounded(w,h,d,m,parent=root,x=0,y=0,z=0,r=Math.min(w,h,d)*.18){const a=w/2,b=h/2,s=new T.Shape();s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*Math.min(r,d*.22)),bevelEnabled:true,bevelSegments:4,bevelSize:Math.min(r*.65,d*.20),bevelThickness:Math.min(r,d*.22),curveSegments:10});g.translate(0,0,-(d-2*Math.min(r,d*.22))/2);return add(g,m,parent,x,y,z);}
 function ball(r,m,parent=root,x=0,y=0,z=0){return add(new T.SphereGeometry(r,32,24),m,parent,x,y,z);}
 function ring(r,t,m,parent=root,x=0,y=0,z=0){return add(new T.TorusGeometry(r,t,12,100),m,parent,x,y,z);}
 function tube(points,r,m,parent=root){return add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),40,r,10,false),m,parent);}
 function component(step,position,destination){const g=new T.Group();g.userData.part=step;g.userData.assembled=new T.Vector3(...position);g.userData.exploded=new T.Vector3(...destination);g.position.copy(g.userData.assembled);root.add(g);components.push(g);return g;}
 function lettering(text,w,h,parent,x=0,y=0,z=.1,color='#dce4ec',background=null,size=65){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const ctx=c.getContext('2d');if(background){const g=ctx.createLinearGradient(0,0,c.width,c.height);g.addColorStop(0,background);g.addColorStop(.55,'#304b6b');g.addColorStop(1,'#615575');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<15;i++){ctx.beginPath();ctx.ellipse(690,c.height*.72,130+i*29,50+i*14,-.48,0,Math.PI*2);ctx.strokeStyle='rgba(180,214,245,.10)';ctx.lineWidth=1.5;ctx.stroke();}}ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 '+size+'px sans-serif';[].forEach((t,i,a)=>ctx.fillText(t,512,c.height/2+(i-(a.length-1)/2)*size*1.35));const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.userData.owned=true;return add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),parent,x,y,z);}
 function screw(parent,x,y,z){const head=add(new T.CylinderGeometry(.026,.026,.012,16),silver,parent,x,y,z);head.rotation.x=Math.PI/2;rounded(.029,.004,.003,dark,parent,x,y,z+.008);}
 function frame(w,h,thickness,m,parent,x,y,z){const pts=[],radius=Math.min(w,h)*.22;for(let corner=0;corner<4;corner++){const a0=corner*Math.PI/2;const cx=(corner===0||corner===3?1:-1)*(w/2-radius),cy=(corner<2?1:-1)*(h/2-radius);for(let j=0;j<=12;j++){const a=a0+j/12*Math.PI/2;pts.push([cx+Math.cos(a)*radius,cy+Math.sin(a)*radius,z]);}}// use explicit rounded rectangle points for smooth closed rims
 const curve=new T.CurvePath();const shape=new T.Shape();const a=w/2,b=h/2,r=radius;shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b);const v=shape.getPoints(100).map(p=>new T.Vector3(p.x+x,p.y+y,z));v.push(v[0].clone());return add(new T.TubeGeometry(new T.CatmullRomCurve3(v,true),150,thickness,10,true),m,parent);}
 if(type==='profile'){
  const face=component(0,[0,0,0],[0,0,0]);const image=new T.TextureLoader().load('assets/profile-me.jpg',()=>window.dispatchEvent(new Event('portfolio-asset-ready')));image.colorSpace=T.SRGBColorSpace;image.userData.owned=true;const photo=add(new T.CircleGeometry(.95,100),new T.MeshBasicMaterial({map:image,side:T.DoubleSide}),face,0,0,.055);ring(.98,.025,silver,face);const backing=add(new T.CylinderGeometry(.98,.98,.07,100),dark,face);backing.rotation.x=Math.PI/2;
 } else if(type==='camera'){
  const body=component(0,[0,0,-.10],[-1.15,.15,-.1]);rounded(2.55,1.55,.65,dark,body);rounded(.40,1.42,.74,material(0x3d4b55,0,.8),body,-.98,0,.02);rounded(2.30,.16,.50,silver,body,0,.67,.0);rounded(.65,.27,.42,silver,body,.35,.86,-.05);ball(.065,gold,body,.82,.80,.1);lettering('JASPER',.65,.18,body,-.48,.43,.34,'#dce8ee',null,130);
  const lens=component(1,[.20,0,.40],[.25,.15,1.5]);for(let i=0;i<5;i++){const barrel=add(new T.CylinderGeometry(.53-i*.03,.53-i*.03,.09,80),i%2?dark:silver,lens,0,0,i*.075);barrel.rotation.x=Math.PI/2;}ring(.40,.02,blue,lens,0,0,.35);const glass=ball(.36,new T.MeshPhysicalMaterial({color:0x316d8d,metalness:.42,roughness:.08,clearcoat:1}),lens,0,0,.35);glass.scale.z=.15;
  const film=component(2,[.4,0,-.16],[1.45,.10,.50]);rounded(.90,1.15,.035,material(0xe9e4d6,0,.8),film);rounded(.76,.75,.01,blue,film,0,.10,.03);lettering('PLAY / BUILD',.70,.14,film,0,-.40,.03,'#33485c',null,100);
  const chip=component(3,[0,0,-.22],[.10,-1.15,.65]);rounded(1.60,.70,.05,material(0x24514b,.2,.45),chip);for(let i=0;i<12;i++){rounded(.055,.20,.02,gold,chip,-.65+i*.12,-.25,.05);}rounded(.50,.40,.04,silver,chip,0,0,.06);lettering('AI',.32,.22,chip,0,0,.09,'#233647',null,450);root.rotation.y=-.12;
 } else if(type==='toolkit'){
  const base=component(0,[0,0,-.15],[0,0,-.3]);rounded(2.90,2.30,.25,dark,base);frame(2.72,2.12,.012,silver,base,0,0,.15);const labels=['Python / C#','HTML / CSS / JS','Unity','Teamwork'],colors=[0x4068c6,0x248d89,0xbe8150,0x9362b5];for(let i=0;i<4;i++){const x=i%2?.72:-.72,y=i<2?.55:-.55,key=component(i+1,[x,y,.09],[x*1.3,y*1.3,.65]);rounded(1.19,.88,.22,material(colors[i],.25,.28),key);lettering(labels[i],1.08,.50,key,0,0,.13,'#f3f6fa',null,i===1?130:180);}root.rotation.set(-.06,-.15,-.04);
 } else if(type==='glasses'){
  const front=component(0,[0,0,.12],[0,.18,.65]);for(const x of [-.68,.68]){frame(1.17,.77,.035,dark,front,x,0,.05);rounded(1.11,.70,.025,new T.MeshPhysicalMaterial({color:0x98bcd9,transparent:true,opacity:.18,roughness:.08,metalness:.1,clearcoat:1,side:T.DoubleSide}),front,x,0,.045,.10);screw(front,x<0?-1.19:1.19,.25,.08);}tube([[-.10,.05,.04],[0,.13,.04],[.10,.05,.04]],.025,gold,front);
  const left=component(1,[-1.27,.15,0],[-1.45,.25,-.5]);tube([[0,0,0],[-.02,-.04,-.7],[.07,-.12,-1.4],[.13,-.32,-1.55]],.033,dark,left);rounded(.12,.16,.12,gold,left,0,0,0);
  const right=component(2,[1.27,.15,0],[1.45,-.25,-.5]);tube([[0,0,0],[.02,-.04,-.7],[-.07,-.12,-1.4],[-.13,-.32,-1.55]],.033,dark,right);rounded(.12,.16,.12,gold,right,0,0,0);
  const bridge=component(3,[0,-.04,.12],[0,-.5,.15]);for(const x of [-.16,.16])ball(.055,new T.MeshPhysicalMaterial({color:0xc6bca5,roughness:.32,transparent:true,opacity:.55}),bridge,x,0,-.06);root.rotation.x=-.13;
 } else if(type==='briefcase'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');let seed=53;for(let i=0;i<65536;i++){seed=(seed*1664525+1013904223)>>>0;const a=95+(seed%55);ctx.fillStyle=`rgb(${a},${a},${a})`;ctx.fillRect(i%256,Math.floor(i/256),1,1);}const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(9,6);grain.userData.owned=true;const leather=new T.MeshPhysicalMaterial({color:0x6a3f2a,roughness:.68,bumpMap:grain,bumpScale:.012,clearcoat:.1});
  const back=component(0,[0,0,-.16],[-.6,-.15,-.55]);rounded(2.7,1.85,.10,leather,back,0,0,-.27,.04);rounded(2.48,1.62,.025,material(0x24242a,0,.9),back,0,0,-.20);for(const y of [-.86,.86])rounded(2.68,.10,.61,leather,back,0,y,0,.025);for(const x of [-1.29,1.29])rounded(.10,1.68,.61,leather,back,x,0,0,.025);rounded(1.95,.62,.035,leather,back,0,-.38,-.15);frame(2.56,1.70,.012,material(0xb49a78,0,.8),back,0,0,.33);
  const lid=component(1,[0,0,.22],[-1.65,.7,.85]);rounded(2.64,1.80,.12,leather,lid,0,0,0,.055);frame(2.47,1.62,.012,material(0xc1a17c,0,.7),lid,0,0,.075);for(const x of [-.83,.83]){rounded(.30,.33,.035,gold,lid,x,.52,.09);rounded(.12,.17,.025,dark,lid,x,.52,.12);}lettering('J A S P E R',1.15,.20,lid,0,-.40,.084,'#d3b27e',null,60);
  const device=component(2,[0,.0,.12],[.80,.20,.70]);rounded(1.95,1.12,.08,dark,device);rounded(1.75,.90,.02,blue,device,0,0,.05);for(let i=0;i<7;i++)rounded(.95-(i%3)*.13,.015,.005,material(0x8fa8bb,.2,.5),device,-.18,.25-i*.09,.066);lettering('CARE / CREATE',1.25,.13,device,0,-.32,.07,'#bacddc',null,45);
  const handle=component(3,[0,1.03,0],[0,1.30,0]);tube([[-.52,0,0],[-.48,.38,0],[0,.44,0],[.48,.38,0],[.52,0,0]],.065,leather,handle);for(const x of [-.52,.52])rounded(.22,.14,.20,gold,handle,x,0,0);const notebook=component(1,[-.25,0,0],[-.15,1.05,1.15]);notebook.userData.silent=true;rounded(1.2,1.5,.07,material(0x8c6550,0,.8),notebook);lettering('FIELD NOTES',1,.20,notebook,0,.35,.055,'#d8c4a5',null,110);for(let i=0;i<6;i++)rounded(.75,.012,.01,gold,notebook,0,.1-i*.13,.05);
 const badge=component(2,[.3,-.12,.04],[1.65,-.70,1.0]);badge.userData.silent=true;rounded(.8,1.0,.03,material(0xe9e4da,0,.8),badge);rounded(.64,.22,.01,blue,badge,0,.28,.026);lettering('COMMUNITY\nSUPPORT',.68,.35,badge,0,-.08,.025,'#31465c',null,120);tube([[0,.5,0],[.18,.83,0],[0,1.0,0],[-.18,.83,0],[0,.5,0]],.015,blue,badge);
 const pen=component(3,[.8,.1,.05],[1.50,1.10,.90]);pen.userData.silent=true;rounded(.07,1.25,.07,silver,pen);rounded(.055,.20,.06,blue,pen,0,.48,.03);root.rotation.y=-.20;
 } else if(type==='book'){
  const cloth=material(0x194b60,0,.78),paper=material(0xe5dfcc,0,.83);
  const back=component(0,[0,0,-.12],[-.15,-.04,-.20]);rounded(2.15,2.85,.10,cloth,back);rounded(.16,2.83,.46,cloth,back,-1.0,0,.18);lettering('ARTIFICIAL\nINTELLIGENCE',1.7,.60,back,0,.45,.07,'#c9b68c',null,70);
  const page=component(1,[.03,0,.12],[.2,.0,.45]);rounded(1.94,2.63,.32,paper,page);for(let i=0;i<48;i++)rounded(1.91,.006,.004,material(0xa6a393,0,.85),page,.01,-1.23+i*.052,.166);for(let i=0;i<12;i++)rounded(1.3-(i%4)*.12,.013,.006,material(0x6a777c,0,.8),page,0,.8-i*.14,.18);
  const cover=component(2,[0,0,.35],[-1.15,.10,.9]);rounded(2.15,2.85,.09,cloth,cover);frame(1.90,2.60,.006,gold,cover,0,0,.06);lettering('ARTIFICIAL\nINTELLIGENCE',1.75,.65,cover,0,.40,.06,'#d6bd87',null,70);lettering('SAINT FRANCIS UNIVERSITY',1.8,.18,cover,0,-.85,.06,'#b5c7cc',null,37);
  const marker=component(3,[.6,-.50,.29],[.65,-.65,1.15]);rounded(.14,1.95,.008,material(0xa5654d,0,.9),marker);root.rotation.set(.06,-.28,-.08);
 } else if(type==='prism'){
  const colors=[0x366dd5,0x9c3aa4,0x218f91,0xd67a36],vertices=[[-1.3,-1.1,-1.3],[1.3,-1.1,-1.3],[1.3,-1.1,1.3],[-1.3,-1.1,1.3]],tip=[0,1.55,0];
  const shell=component(0,[0,0,0],[0,0,0]);for(let i=0;i<4;i++){const a=vertices[i],b=vertices[(i+1)%4],geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...tip],3));geo.computeVertexNormals();add(geo,new T.MeshPhysicalMaterial({color:colors[i],metalness:.14,roughness:.23,clearcoat:1,side:T.DoubleSide,transparent:false,opacity:1}),shell);tube([a,tip],.009,material(0xc4d0e0,.65,.3),shell);tube([tip,b],.009,material(0xc4d0e0,.65,.3),shell);const node=component(i+1,[Math.cos(i*Math.PI/2)*.32,-.65+(3-i)*.50,Math.sin(i*Math.PI/2)*.32],[Math.cos(i*Math.PI/2)*.32,-.65+(3-i)*.50,Math.sin(i*Math.PI/2)*.32]);ball(.075,material(colors[i],.3,.25),node);}
  const bottom=add(new T.PlaneGeometry(2.6,2.6),dark,shell,0,-1.1,0);bottom.rotation.x=Math.PI/2;root.rotation.y=.52;
 } else if(type==='laptop'){
  const base=component(0,[0,-.63,.12],[0,-.88,.25]);rounded(3.15,.12,2.05,silver,base);rounded(1.0,.008,.55,material(0x87949e,.6,.4),base,0,.072,.57);for(let row=0;row<5;row++)for(let col=0;col<14;col++)rounded(.16,.022,.125,dark,base,-1.31+col*.20,.078,-.72+row*.19);for(const x of [-1.45,1.45])for(let j=0;j<22;j++)rounded(.035,.005,.013,dark,base,x,.072,-.68+j*.05);for(const x of [-1.25,1.25])for(const z of [-.78,.78])screw(base,x,-.07,z);const keyCanvas=document.createElement('canvas');keyCanvas.width=1024;keyCanvas.height=384;const keyContext=keyCanvas.getContext('2d');keyContext.fillStyle='#becbd5';keyContext.textAlign='center';keyContext.textBaseline='middle';keyContext.font='19px sans-serif';const rows=['1234567890-=<>','QWERTYUIOP[]\\','ASDFGHJKL;:/','ZXCVBNM,.?!','ctrl alt   space  alt ctrl'];for(let row=0;row<5;row++)for(let col=0;col<14;col++)keyContext.fillText((rows[row][col]||''),col*73.14+36, row*76.8+38);const keyTexture=new T.CanvasTexture(keyCanvas);keyTexture.colorSpace=T.SRGBColorSpace;keyTexture.userData.owned=true;const legends=add(new T.PlaneGeometry(2.8,.95),new T.MeshBasicMaterial({map:keyTexture,transparent:true,depthWrite:false}),base,0,.095,-.34);legends.rotation.x=-Math.PI/2;for(const x of [-1.575,1.575])for(let j=0;j<3;j++)rounded(.008,.035,.13,dark,base,x,-.01,-.6+j*.25);root.userData.base=base;
  const lid=component(1,[0,.32,-.70],[-1.35,.9,-.8]);rounded(3.14,1.95,.075,silver,lid);rounded(3.02,1.82,.025,dark,lid,0,0,.05);const display=lettering('Two worlds.\nForest Partners / Hidden Rooms',2.89,1.67,lid,0,0,.068,'#dcecff','#152c40',61);root.userData.display=display;ball(.015,dark,lid,0,.86,.073);lid.rotation.x=-.12;
  const board=component(2,[0,-.68,.02],[.20,-.10,.25]);rounded(2.7,.035,1.65,material(0x1e4540,.28,.5),board);for(let i=0;i<22;i++){rounded(.12,.04,.08,dark,board,-1.15+(i%8)*.31,.04,-.6+Math.floor(i/8)*.44);rounded(.22,.003,.012,gold,board,-1.1+(i%7)*.35,.025,-.52+Math.floor(i/7)*.36);}root.userData.board=board;
  const cpu=component(3,[.15,-.76,-.15],[.15,.55,1.2]);rounded(.72,.07,.68,material(0x285e55,.15,.5),cpu);rounded(.51,.06,.48,silver,cpu,0,.06,0);for(let i=0;i<14;i++){rounded(.022,.023,.04,gold,cpu,-.32+i*.05,0,-.36);rounded(.022,.023,.04,gold,cpu,-.32+i*.05,0,.36);}const cpuTitle=lettering('J / CORE',.39,.15,cpu,0,.094,0,'#243b4c',null,65);cpuTitle.rotation.x=-Math.PI/2;root.userData.cpu=cpu;
  const memory=component(5,[.85,-.73,.18],[1.0,.35,.6]);rounded(.36,.05,.9,material(0x295342,.1,.5),memory);for(let i=0;i<5;i++)rounded(.23,.035,.11,dark,memory,0,.04,-.33+i*.16);root.userData.memory=memory;root.rotation.y=-.14;
 } else if(type==='medals'||type==='trophy'){
  if(type==='trophy'){const g=component(0,[0,0,0],[0,0,0]);const pts=[[0,-.8],[.55,-.8],[.56,-.7],[.17,-.56],[.12,-.1],[.44,.06],[.65,.55],[.69,.95],[.61,1.0]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(pts,96),gold,g);for(const sign of [-1,1])tube([[sign*.57,.7,0],[sign*1,.7,0],[sign*.95,.18,0],[sign*.32,.05,0]],.045,gold,g);rounded(1.25,.20,.90,dark,g,0,-.92,0);}
  else {root.userData.soloAwards=true;const hero=component(0,[0,0,0],[0,0,0]);hero.add(createPortfolioProduct('trophy'));for(let i=0;i<3;i++){const g=component(i+1,[(i+1)*4.8,0,0],[(i+1)*4.8,0,0]);const coin=add(new T.CylinderGeometry(.82,.82,.10,i===0?96:i===1?8:6),i===1?silver:gold,g);coin.rotation.x=Math.PI/2;ring(.71,.020,i===1?silver:gold,g,0,0,.07);ring(.60,.008,gold,g,0,0,.075);for(let n=0;n<60;n++){const a=n/60*Math.PI*2;const stroke=rounded(.012,.06,.006,gold,g,Math.sin(a)*.67,Math.cos(a)*.67,.08);stroke.rotation.z=-a;}lettering(['Σ','φ','◇'][i],.90,.90,g,0,0,.085,'#654b30',null,750);for(const x of [-.18,.18])rounded(.30,1.1,.02,material([0x386287,0x85574b,0x3f7771][i],0,.8),g,x,.95,-.04);}}
 root.rotation.y=-.14;
 }
 if(type==='briefcase'){
  const lid=components.find(o=>o.userData.part===1&&!o.userData.silent),back=components.find(o=>o.userData.part===0);
  if(lid){for(let n=0;n<68;n++){const x=-1.15+n*.0345;rounded(.012,.026,.008,gold,lid,x,.79,.083);rounded(.012,.026,.008,gold,lid,x,-.79,.083);}for(let n=0;n<40;n++){const y=-.70+n*.036;rounded(.026,.012,.008,gold,lid,-1.20,y,.083);rounded(.026,.012,.008,gold,lid,1.20,y,.083);}}
  if(back)for(const x of[-.85,.85]){const hinge=add(new T.CylinderGeometry(.045,.045,.28,28),silver,back,x,-.86,.2);hinge.rotation.z=Math.PI/2;for(let n=0;n<5;n++)ring(.046,.004,dark,back,x-.1+n*.05,-.86,.20).rotation.y=Math.PI/2;}
  const [c0,c1,c2,c3,c4,c5,c6]=components;
  _swapParts('briefcase',[['part_0',c0],['part_1',c1],['part_2',c2],['part_3',c3],['part_4',c4],['part_5',c5],['part_6',c6]]);
 } else if(type==='book'){
  _swapParts('book',components.map((c,i)=>['part_'+i,c]));
 } else if(type==='toolkit'){
  _swapParts('toolkit',components.map((c,i)=>['part_'+i,c]));
 } else if(type==='laptop'){
  if(root.userData.display)root.userData.display.userData.keepOverlay=true;
  _swapParts('laptop',components.map(c=>['part_'+c.userData.part,c]));
 } else if(type==='trophy'){
  _swapParts('trophy',[['part_0',components[0]]]);
 }
 return root;
}

export {createPortfolioProduct,loadSingleBlenderModel};
