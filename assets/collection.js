import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { sections } from './content.js';

const stage=document.querySelector('#scene');
const dialog=document.querySelector('#story-dialog');
const sectionButtons=[...document.querySelectorAll('[data-section]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mod=(n,m)=>((n%m)+m)%m;
let selected=Math.max(0,sections.findIndex(s=>s.id===new URLSearchParams(location.search).get('section')));
let seen=new Set([sections[selected].id]);
try {for(const id of JSON.parse(localStorage.getItem('jasper-explored')||'[]'))if(sections.some(s=>s.id===id))seen.add(id);}catch{}
let target=selected,current=selected,headMode=false,headYaw=0,headPitch=0;
let requestDraw=()=>{};
const summaries=['Get to know the person behind the projects.','An internship, community service, and a few lessons along the way.','The subjects and ideas I’m learning to connect.','The tools I use, and the skills I’m still building.','A cooperative platformer and an interactive 3D mystery.','A few encouraging milestones in my learning journey.'];
function paint(){
 const s=sections[selected];
 document.querySelector('#selected-kicker').textContent=s.kicker.toUpperCase();
 document.querySelector('#selected-title').textContent=s.title;
 document.querySelector('#selected-summary').textContent=summaries[selected];
 document.querySelector('#selected-object').textContent=s.object;
 document.querySelector('#discovered-count').textContent=`${seen.size} / ${sections.length} explored`;
 document.querySelector('#open-story').textContent=`Open ${s.name.toLowerCase()}`;
 sectionButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 document.querySelector('#announcement').textContent=`${s.name} selected. ${seen.size} of ${sections.length} objects explored.`;
 try{localStorage.setItem('jasper-explored',JSON.stringify([...seen]));history.replaceState(null,'',`?section=${s.id}${location.hash}`);}catch{}
}
function choose(index){
 selected=mod(index,sections.length);seen.add(sections[selected].id);
 const base=Math.round(current);
 target=base+mod(selected-mod(base,6)+3,6)-3;
 paint();requestDraw();
}
function step(dir){target=Math.round(target)+dir;selected=mod(target,6);seen.add(sections[selected].id);paint();requestDraw();}
function openStory(){
 const s=sections[selected];
 document.querySelector('#dialog-kicker').textContent=s.kicker.toUpperCase();
 document.querySelector('#dialog-title').textContent=s.title;
 document.querySelector('#dialog-copy').textContent=s.copy;
 document.querySelector('#dialog-extra').textContent=s.extra;
 const link=document.querySelector('#full-story');link.href=s.id+'.html';link.textContent='Read '+s.name.toLowerCase();
 if(!dialog.open)dialog.showModal();
}
sectionButtons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
document.querySelector('#previous').addEventListener('click',()=>step(-1));
document.querySelector('#next').addEventListener('click',()=>step(1));
document.querySelector('#open-story').addEventListener('click',openStory);
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
const modeButton=document.querySelector('#portrait-mode');
modeButton.addEventListener('click',()=>{headMode=!headMode;modeButton.setAttribute('aria-pressed',String(headMode));modeButton.textContent=headMode?'Browse objects':'Rotate portrait';stage.setAttribute('aria-label',headMode?'Portrait rotation mode. Drag to turn the head. Select Browse objects to return.':'3D portfolio. Drag horizontally or use left and right arrow keys to choose an object. Press Enter to open its story.');});
stage.addEventListener('keydown',e=>{if(dialog.open)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();if(headMode){headYaw+=(e.key==='ArrowRight'?1:-1)*.25;requestDraw();}else step(e.key==='ArrowRight'?1:-1);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();openStory();}else if(e.key==='Home'){e.preventDefault();choose(0);}});
paint();

try{
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0x111a15,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.domElement.setAttribute('aria-hidden','true');stage.prepend(renderer.domElement);
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(35,1,.1,60);
 const environment=new RoomEnvironment();const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromScene(environment,.04);scene.environment=envTarget.texture;scene.environmentIntensity=.75;environment.dispose();pmrem.dispose();
 scene.add(new T.HemisphereLight(0xf2f1df,0x566b4c,1.25));
 const key=new T.DirectionalLight(0xfff6e4,3.0);key.position.set(-3,4,6);scene.add(key);
 const fill=new T.DirectionalLight(0xdce8e7,1.5);fill.position.set(4,1,4);scene.add(fill);
 const rim=new T.DirectionalLight(0xd9edb1,1.6);rim.position.set(1,3,-4);scene.add(rim);
 const mat=(color,metalness=0,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const ink=mat('#26332d',.2),cream=mat('#dedfc8'),coral=mat('#e19073'),sage=mat('#9fac7c'),gold=mat('#cdb777',.65,.3),silver=mat('#aebaae',.5,.38),blue=mat('#7bada4');
 function box(g,w,h,d,m,x=0,y=0,z=0){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}
 function ball(g,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const mesh=new T.Mesh(new T.SphereGeometry(r,28,20),m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);g.add(mesh);return mesh;}
 function ring(g,r,t,m,x=0,y=0,z=0){const mesh=new T.Mesh(new T.TorusGeometry(r,t,12,56),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}
 function cyl(g,r1,r2,h,m,x=0,y=0,z=0){const mesh=new T.Mesh(new T.CylinderGeometry(r1,r2,h,40),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}
 function rounded(g,w,h,d,r,m,x=0,y=0,z=0){const s=new T.Shape();const a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:8}),m);mesh.position.set(x,y,z-d/2);g.add(mesh);return mesh;}
 function label(g,text,w,h,color,x,y,z){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const c=canvas.getContext('2d');c.fillStyle=color;c.font='500 56px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,80);const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));mesh.position.set(x,y,z);g.add(mesh);}
 const objects=sections.map((s,i)=>{const root=new T.Group();root.userData.index=i;const g=new T.Group();root.add(g);scene.add(root);
 if(i===0){ring(g,.36,.048,ink,-.42,0,0).scale.y=.88;ring(g,.36,.048,ink,.42,0,0).scale.y=.88;box(g,.2,.042,.075,gold,0,.05,0);box(g,.05,.06,.85,ink,-.76,.09,-.38).rotation.y=-.18;box(g,.05,.06,.85,ink,.76,.09,-.38).rotation.y=.18;g.rotation.set(-.1,-.18,.08);}
 if(i===1){rounded(g,.86,1.12,.08,.07,cream,0,-.16,0);rounded(g,.86,.19,.1,.03,sage,0,.29,.02);ball(g,.13,blue,0,-.02,.08,1,1,.35);box(g,.39,.025,.01,ink,0,-.3,.08);box(g,.28,.02,.01,silver,0,-.4,.08);const rope=ring(g,.31,.023,sage,0,.65,-.04);rope.scale.y=1.3;rounded(g,.12,.2,.09,.025,silver,0,.34,.04);g.rotation.set(0,-.15,.09);label(g,'JASPER',.46,.14,'#334630',0,-.53,.065);}
 if(i===2){rounded(g,1.0,1.28,.20,.045,cream);rounded(g,1.08,1.36,.045,.045,sage,0,0,.15);rounded(g,1.08,1.36,.045,.045,sage,0,0,-.15);box(g,.1,1.36,.35,sage,-.49,0,0);label(g,'FIELD NOTES',.76,.23,'#24372b',0,.15,.20);label(g,'AI / YEAR 2',.6,.15,'#394a2d',0,-.11,.20);g.rotation.set(.06,-.22,-.09);}
 if(i===3){rounded(g,.99,.99,.15,.08,sage);rounded(g,.67,.67,.12,.04,ink,0,0,.12);for(let j=0;j<5;j++){const p=(j-2)*.19;box(g,.055,.19,.07,silver,p,.58,0);box(g,.055,.19,.07,silver,p,-.58,0);box(g,.19,.055,.07,silver,.58,p,0);box(g,.19,.055,.07,silver,-.58,p,0);}label(g,'AI',.46,.34,'#d6ed9a',0,0,.195);g.rotation.set(.08,-.20,.12);}
 if(i===4){ball(g,.58,cream,0,0,0,1.36,.67,.4);ball(g,.33,cream,-.60,-.22,-.02,.72,1.2,.7).rotation.z=-.35;ball(g,.33,cream,.60,-.22,-.02,.72,1.2,.7).rotation.z=.35;box(g,.28,.085,.05,ink,-.38,.02,.23);box(g,.085,.28,.05,ink,-.38,.02,.23);[[.42,.13,coral],[.54,0,gold],[.30,0,blue],[.42,-.13,sage]].forEach(([x,y,m])=>ball(g,.055,m,x,y,.24,1,1,.4));ball(g,.09,ink,-.13,-.18,.25,1,1,.5);ball(g,.09,ink,.13,-.18,.25,1,1,.5);g.rotation.set(.1,-.12,0);}
 if(i===5){cyl(g,.34,.16,.54,gold,0,.2,0);cyl(g,.055,.08,.38,gold,0,-.25,0);cyl(g,.26,.3,.10,gold,0,-.47,0);rounded(g,.73,.14,.53,.025,ink,0,-.59,0);ring(g,.22,.035,gold,-.31,.2,0);ring(g,.22,.035,gold,.31,.2,0);g.rotation.y=-.13;}
 return root;});
 const orbitPoints=[];for(let j=0;j<=150;j++){const a=j/150*Math.PI*2;orbitPoints.push(new T.Vector3(Math.sin(a)*2.6,-1.55+.65*(1-Math.cos(a)),Math.cos(a)*1.45-.8));}
 const orbit=new T.Line(new T.BufferGeometry().setFromPoints(orbitPoints),new T.LineBasicMaterial({color:0x60704e,transparent:true,opacity:.28}));scene.add(orbit);
 const portrait=new T.Group();scene.add(portrait);let headReady=false;
 const maxHeadHeight=3.05;
 const loader=new GLTFLoader();
 loader.load('assets/jasper.glb',gltf=>{const head=gltf.scene;const bounds=new T.Box3().setFromObject(head);const center=bounds.getCenter(new T.Vector3());const size=bounds.getSize(new T.Vector3());head.position.sub(center);const holder=new T.Group();holder.add(head);holder.scale.setScalar(maxHeadHeight/size.y);portrait.add(holder);portrait.position.y=.13;head.traverse(o=>{if(o.isMesh){o.frustumCulled=true;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){m.envMapIntensity=.75;for(const prop of ['map','normalMap','roughnessMap','metalnessMap'])if(m[prop])m[prop].anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);}}});headReady=true;document.querySelector('#portrait-loading').hidden=true;requestDraw();},e=>{if(e.total){document.querySelector('#load-status').textContent=`Loading portrait · ${Math.min(99,Math.round(e.loaded/e.total*100))}%`;}},error=>{console.warn('Portrait loading failed',error);document.querySelector('#portrait-loading').hidden=true;document.querySelector('#scene-fallback').hidden=false;requestDraw();});
 let raf=0,last=0,drag=null;let width=600,height=560;
 function draw(){const mobile=width<500;camera.position.set(0,.12,mobile?8.2:7.8);camera.lookAt(0,.02,0);portrait.rotation.set(headPitch,headYaw+(headMode?0:Math.sin(current*Math.PI/3)*.10),0);portrait.scale.setScalar(mobile?.92:1);const rad=mobile?2.05:2.55;objects.forEach((o,i)=>{const a=(i-current)*Math.PI/3;const near=(Math.cos(a)+1)/2;o.position.set(Math.sin(a)*rad,-1.52+.66*(1-Math.cos(a)),Math.cos(a)*1.45-.8);const scale=.43+near*.15;o.scale.setScalar(scale);o.rotation.set(0,Math.sin(a)*-.35,Math.sin(a)*-.09);});orbit.scale.x=rad/2.6;renderer.render(scene,camera);}
 function tick(now){const dt=Math.min(now-last||16,45);last=now;const delta=target-current;current=reduced.matches?target:current+delta*(1-Math.exp(-dt/110));if(Math.abs(delta)<.0007)current=target;draw();if(current!==target)raf=requestAnimationFrame(tick);else{raf=0;last=0;}}
 requestDraw=()=>{if(!raf)raf=requestAnimationFrame(tick);};
 function resize(){width=stage.clientWidth;height=stage.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();requestDraw();}
 new ResizeObserver(resize).observe(stage);resize();
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(objects,true);if(!hits.length)return null;let node=hits[0].object;while(node&&node.userData.index===undefined)node=node.parent;return node?.userData.index??null;}
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||dialog.open)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:target,yaw:headYaw,pitch:headPitch,moved:false};stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');});
 stage.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;if(headMode){headYaw=drag.yaw+dx*.008;headPitch=T.MathUtils.clamp(drag.pitch+dy*.005,-.4,.4);}else target=drag.start-dx/(width<500?130:205);requestDraw();});
 function end(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;const moved=drag.moved;drag=null;stage.classList.remove('dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);if(headMode)return;if(moved||cancel){target=Math.round(target);selected=mod(target,6);seen.add(sections[selected].id);paint();requestDraw();}else{const index=hit(e);if(index!==null){if(index===selected)openStory();else choose(index);}}}
 stage.addEventListener('pointerup',e=>end(e));stage.addEventListener('pointercancel',e=>end(e,true));
 let wheelSum=0,wheelEnd=0,wheelLocked=false;
 stage.addEventListener('wheel',e=>{if(dialog.open)return;e.preventDefault();clearTimeout(wheelEnd);wheelEnd=setTimeout(()=>{wheelSum=0;wheelLocked=false;},180);if(wheelLocked)return;const value=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;wheelSum+=value*(e.deltaMode===1?16:1);if(Math.abs(wheelSum)>45){step(wheelSum>0?1:-1);wheelLocked=true;wheelSum=0;}},{passive:false});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.querySelector('#portrait-loading').hidden=true;document.querySelector('#scene-fallback').hidden=false;});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestDraw();});
 requestDraw();
}catch(error){console.warn('3D collection unavailable',error);document.querySelector('#portrait-loading').hidden=true;document.querySelector('#scene-fallback').hidden=false;}
