import * as T from './vendor/three.module.js';
import {createPortfolioProduct,loadSingleBlenderModel} from './product-objects.js?v=blender2';

function mountPortfolioRoute(mount,entries){
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
 renderer.setClearColor(0x010309,0);
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.18;
 mount.prepend(renderer.domElement);

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,180);
 scene.add(new T.HemisphereLight(0xc2dcfa,0x050816,1.25));
 const sunLight=new T.DirectionalLight(0xffefd2,3.2);sunLight.position.set(-14,9,12);scene.add(sunLight);
 const cool=new T.DirectionalLight(0x5da4f5,1.5);cool.position.set(10,4,-10);scene.add(cool);
 const world=new T.Group();scene.add(world);

 function mesh(g,m,parent=world,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}

 // Expanded, grander 3D galactic spiral trajectory with generous spacing between planets!
 const positions=[
  [-9.2, 0.20, 4.2],   // Sun / Home
  [-6.8, 0.90,-1.8],   // Earth / Personal Info
  [-2.6, 1.85,-5.2],   // Moon / Education
  [ 2.0, 1.15,-5.8],   // Mercury / Special Skills
  [ 6.6, 0.85,-3.6],   // Mars / Personal Projects (pulled back & up so label never hits Saturn!)
  [ 8.2, 0.65, 1.8],   // Jupiter / Work Experience
  [ 2.6, 1.35, 5.8],   // Saturn / Achievements
  [-3.2, 0.65, 6.2],   // Neptune / Contact
 ];
 const curve=new T.CatmullRomCurve3(positions.map(p=>new T.Vector3(...p)),false,'catmullrom',.48);
 const pathPts=curve.getPoints(420);
 const dashedLine=new T.Line(new T.BufferGeometry().setFromPoints(pathPts),new T.LineDashedMaterial({color:0x68b5e8,transparent:true,opacity:.55,dashSize:.18,gapSize:.14}));
 dashedLine.computeLineDistances();world.add(dashedLine);
 // Subtle luminous continuous guide tube along the orbit + galactic observatory rings
 const tubeGeo=new T.TubeGeometry(curve,240,.022,8,false);
 world.add(new T.Mesh(tubeGeo,new T.MeshBasicMaterial({color:0xc9ae7e,transparent:true,opacity:.26})));
 // Animated starlight pulse packets traveling continuously along the orbital highway
 const pulseCount=14,pulsePackets=[];
 for(let i=0;i<pulseCount;i++){
  const pkt=mesh(new T.SphereGeometry(.065,12,10),new T.MeshBasicMaterial({color:i%2?0x68c4ff:0xf3d8a3,transparent:true,opacity:.85}),world);
  pulsePackets.push({mesh:pkt,offset:i/pulseCount});
 }
 for(const rad of [6.5,10.5,14.5]){
  const gRing=mesh(new T.RingGeometry(rad,rad+.035,128),new T.MeshBasicMaterial({color:0xc9ae7e,transparent:true,opacity:.09,side:T.DoubleSide,depthWrite:false}),world,0,-1.8,0);
  gRing.rotation.x=Math.PI/2;
 }
 // Custom GLSL Fresnel atmosphere shader for luminous planetary rims
 function createAtmosphereMat(hexColor,intensity=.75){
  return new T.ShaderMaterial({
   uniforms:{uColor:{value:new T.Color(hexColor)},uIntensity:{value:intensity}},
   vertexShader:`varying vec3 vNormal;varying vec3 vViewPos;void main(){vNormal=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vViewPos=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform vec3 uColor;uniform float uIntensity;varying vec3 vNormal;varying vec3 vViewPos;void main(){float fresnel=pow(1.0-clamp(dot(normalize(vNormal),normalize(vViewPos)),0.0,1.0),2.6);gl_FragColor=vec4(uColor,fresnel*uIntensity);}`,
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide
  });
 }
 // Subtle asteroid dust ring orbiting outer rim
 const astPos=[];for(let i=0;i<600;i++){const a=i/600*Math.PI*2,rr=11.4+(i%17)*.14;astPos.push(Math.cos(a)*rr,-1.4+(i%7-.5)*.08,Math.sin(a)*rr);}
 const astGeo=new T.BufferGeometry();astGeo.setAttribute('position',new T.Float32BufferAttribute(astPos,3));
 world.add(new T.Points(astGeo,new T.PointsMaterial({color:0xd8be86,size:.06,transparent:true,opacity:.45,depthWrite:false})));

 // True 3D Spiral Milky Way Galaxy (5,500 logarithmic spiral-arm stars rotating beneath the planetary orbit!)
 const galPos=[],galCol=[];
 for(let i=0;i<5500;i++){
  const arm=i%4,rad=1.5+Math.pow(Math.random(),1.45)*21.0;
  const spinAngle=rad*.38+arm*(Math.PI/2)+(Math.random()-.5)*(1.1/(1+rad*.12));
  const y=-2.6+(Math.random()-.5)*(1.6/(1+rad*.18));
  galPos.push(Math.cos(spinAngle)*rad,y,Math.sin(spinAngle)*rad);
  const coreMix=Math.max(0,1-rad/14);
  galCol.push(.42+coreMix*.58,.56+coreMix*.32,.88-coreMix*.22);
 }
 const galGeo=new T.BufferGeometry();
 galGeo.setAttribute('position',new T.Float32BufferAttribute(galPos,3));
 galGeo.setAttribute('color',new T.Float32BufferAttribute(galCol,3));
 const spiralGalaxy=new T.Points(galGeo,new T.PointsMaterial({size:.095,vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending}));
 world.add(spiralGalaxy);

 // Deep multi-colored starfield + subtle orbital dust belt
 const starPos=[],starCol=[];
 for(let i=0;i<2800;i++){
  const a=i*2.399,r=14+(i%113)*.32,y=(Math.sin(i*17.3))*14;
  starPos.push(Math.cos(a)*r,y,Math.sin(a)*r-4);
  const w=i%7===0?[1,.88,.68]:i%5===0?[.66,.86,1]:[.86,.92,1];
  starCol.push(...w);
 }
 const sGeo=new T.BufferGeometry();
 sGeo.setAttribute('position',new T.Float32BufferAttribute(starPos,3));
 sGeo.setAttribute('color',new T.Float32BufferAttribute(starCol,3));
 scene.add(new T.Points(sGeo,new T.PointsMaterial({size:.055,vertexColors:true,transparent:true,opacity:.82,depthWrite:false})));

 function planetTexture(kind){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
  let seed=kind.length*7123;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  if(kind==='Earth'){
   const ocean=x.createLinearGradient(0,0,0,512);ocean.addColorStop(0,'#1b5c92');ocean.addColorStop(.5,'#114474');ocean.addColorStop(1,'#185486');
   x.fillStyle=ocean;x.fillRect(0,0,1024,512);
   const land=[[[.10,.22],[.20,.13],[.32,.17],[.34,.28],[.26,.37],[.22,.48],[.16,.40]],[[.27,.49],[.37,.54],[.40,.66],[.34,.85],[.29,.75]],[[.49,.25],[.61,.17],[.77,.21],[.84,.36],[.72,.46],[.62,.39],[.56,.32]],[[.50,.37],[.63,.40],[.66,.59],[.58,.77],[.51,.61]],[[.79,.68],[.88,.65],[.93,.74],[.87,.83],[.80,.79]]];
   land.forEach((poly,i)=>{x.beginPath();poly.forEach(([a,b],j)=>j?x.lineTo(a*1024,b*512):x.moveTo(a*1024,b*512));x.closePath();x.fillStyle=['#4e8f6b','#589662','#7fa668','#c4ad75','#8fa870'][i];x.fill();});
   x.fillStyle='#e2f2f5';x.fillRect(0,0,1024,18);x.fillRect(0,490,1024,22);
  } else if(kind==='Jupiter'||kind==='Saturn'){
   for(let y=0;y<512;y++){
    const k=Math.sin(y*.11)+.65*Math.sin(y*.27),base=kind==='Jupiter'?[178,132,96]:[194,174,132];
    x.fillStyle=`rgb(${base[0]+k*26},${base[1]+k*20},${base[2]+k*15})`;x.fillRect(0,y,1024,1);
   }
   for(let i=0;i<95;i++){x.strokeStyle='rgba(246,228,196,.15)';x.lineWidth=1+random()*5;x.beginPath();const yy=random()*512;for(let j=0;j<50;j++)x.lineTo(j*22,yy+Math.sin(j*.25+i)*4);x.stroke();}
   if(kind==='Jupiter'){x.fillStyle='#b85d44';x.beginPath();x.ellipse(720,330,68,25,-.12,0,6.283);x.fill();x.strokeStyle='#e2bc8e';x.lineWidth=4;x.stroke();}
  } else if(kind==='Sun'){
   const g=x.createLinearGradient(0,0,1024,512);g.addColorStop(0,'#ffb84d');g.addColorStop(.5,'#ffe08a');g.addColorStop(1,'#f59e0b');
   x.fillStyle=g;x.fillRect(0,0,1024,512);
   for(let i=0;i<220;i++){x.fillStyle=`rgba(255,245,200,${.12+random()*.25})`;x.beginPath();x.arc(random()*1024,random()*512,4+random()*24,0,6.283);x.fill();}
  } else {
   const base={Moon:'#a6acb4',Mercury:'#88827a',Mars:'#c26546',Neptune:'#2563eb'}[kind]||'#697b8e';
   x.fillStyle=base;x.fillRect(0,0,1024,512);
   for(let i=0;i<260;i++){const px=random()*1024,py=random()*512,r=3+random()*20;const g=x.createRadialGradient(px-r*.2,py-r*.2,0,px,py,r);g.addColorStop(0,'rgba(18,20,28,.32)');g.addColorStop(.72,'rgba(18,20,28,.14)');g.addColorStop(.88,'rgba(240,242,235,.22)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 }

 const planetNames=['Sun','Earth','Moon','Mercury','Mars','Jupiter','Saturn','Neptune'];
 const radii=[.78,.86,.56,.52,.68,1.12,.94,.68];
 const glows=[0xfbbf24,0x38bdf8,0xcbd5e1,0xa855f7,0xfb7185,0xf59e0b,0xfcd34d,0x60a5fa];
 const labels=document.createElement('div');labels.className='route-labels';mount.append(labels);

 const stops=entries.map((entry,i)=>{
  const p=curve.getPointAt(i/(entries.length-1)),g=new T.Group();g.position.copy(p);world.add(g);
  const tex=planetTexture(planetNames[i]);
  const planet=mesh(new T.SphereGeometry(radii[i],64,48),new T.MeshStandardMaterial({
   map:tex,roughness:i===0?.4:.86,metalness:0,
   bumpMap:i===0||i===5||i===6?null:tex,bumpScale:.024,
   emissive:i===0?0xf59e0b:0,emissiveIntensity:i===0?.95:0
  }),g);
  planet.rotation.z=.15;planet.rotation.y=i*.8;

  // Earth animated cloud shell
  let clouds=null;
  if(i===1){
   const cc=document.createElement('canvas');cc.width=512;cc.height=256;const cx=cc.getContext('2d');
   for(let k=0;k<110;k++){cx.fillStyle=`rgba(255,255,255,${.12+(k%5)*.08})`;cx.beginPath();cx.ellipse((k*73)%512,(k*41)%256,14+(k%6)*8,3+(k%4)*2,-.12,0,6.283);cx.fill();}
   const ct=new T.CanvasTexture(cc);ct.colorSpace=T.SRGBColorSpace;
   clouds=mesh(new T.SphereGeometry(radii[i]*1.028,48,32),new T.MeshStandardMaterial({map:ct,transparent:true,opacity:.65,depthWrite:false}),g);
  }
  // Sun corona ring
  if(i===0){
   mesh(new T.SphereGeometry(radii[i]*1.22,40,28),new T.MeshBasicMaterial({color:0xfbbf24,transparent:true,opacity:.14,side:T.BackSide,depthWrite:false}),g);
  }
  // Saturn rich multi-band rings
  if(i===6){
   for(const [rIn,rOut,col,op] of [[1.15,1.42,0xd6c396,.68],[1.46,1.76,0xe8d9b4,.52],[1.80,1.98,0x9e9278,.32]]){
    const ring=mesh(new T.RingGeometry(rIn,rOut,128,8),new T.MeshStandardMaterial({color:col,transparent:true,opacity:op,side:T.DoubleSide,roughness:.75}),g);
    ring.rotation.x=-1.08;ring.rotation.y=.22;
   }
  }
  // Fresnel atmospheric rim glow + orbiting moons + rotating astrolabe focus ring
  const glowMat=createAtmosphereMat(glows[i],i===0?1.1:.68);
  const glow=mesh(new T.SphereGeometry(radii[i]*1.11,48,32),glowMat,g);
  const astrolabe=mesh(new T.TorusGeometry(radii[i]*1.32,.012,10,96),new T.MeshStandardMaterial({color:0xd8be86,metalness:.92,roughness:.18,transparent:true,opacity:0}),g);
  astrolabe.rotation.x=Math.PI*.42;
  const moons=[];
  if(i===1){
   const m=mesh(new T.SphereGeometry(.14,20,16),new T.MeshStandardMaterial({color:0xcbd5e1,roughness:.85}),g,radii[i]+.52,.18,0);
   moons.push({mesh:m,dist:radii[i]+.52,speed:.0009,y:.18,phase:0});
  }else if(i===5){
   for(let k=0;k<2;k++){
    const m=mesh(new T.SphereGeometry(.11+k*.03,18,14),new T.MeshStandardMaterial({color:k?0xd8c3a5:0xe5e0d5,roughness:.8}),g);
    moons.push({mesh:m,dist:radii[i]+.48+k*.34,speed:.0011-k*.00035,y:k?-.16:.2,phase:k*2.4});
   }
  }
  const pulseRing=mesh(new T.RingGeometry(radii[i]*1.18,radii[i]*1.28,64),new T.MeshBasicMaterial({color:glows[i],transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}),g);
  pulseRing.rotation.x=Math.PI/2;

  const b=document.createElement('button');
  b.innerHTML='<small>'+planetNames[i]+'</small><span>'+entry.name+'</span>';
  b.setAttribute('aria-label','Fly to '+planetNames[i]+' — '+entry.name);
  b.onclick=()=>travel(i);labels.append(b);

  const marker=new T.Group();marker.position.y=radii[i]+.78;g.add(marker);
  if(i===1){
   const texture=new T.TextureLoader().load('assets/profile-me.jpg',()=>request());texture.colorSpace=T.SRGBColorSpace;
   mesh(new T.CircleGeometry(.34,48),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}),marker);
  }else if(i>1&&i<7){
   const object=createPortfolioProduct(['','','book','toolkit','laptop','briefcase','trophy'][i]);
   object.scale.setScalar(.22);marker.add(object);
  }
  return{p,g,planet,clouds,b,glow,glowMat,astrolabe,moons,pulseRing,marker};
 });

 // Blender orbital spacecraft shuttle + dynamic glowing cyan warp trail!
 const ship=new T.Group();world.add(ship);loadSingleBlenderModel('shuttle',ship);ship.scale.setScalar(.95);
 const trailCount=36,trailPositions=new Float32Array(trailCount*3);
 const trailGeo=new T.BufferGeometry();trailGeo.setAttribute('position',new T.BufferAttribute(trailPositions,3));
 const trailLine=new T.Line(trailGeo,new T.LineBasicMaterial({color:0x38bdf8,transparent:true,opacity:.75}));
 world.add(trailLine);
 window.addEventListener('portfolio-asset-ready',()=>request());

 let selected=1,current=1/(entries.length-1),from=current,destination=current,born=0,duration=0,frame=0,auto=false,arrivalTimer=0,yaw=-.12,targetYaw=-.12,drag=null,pulseBorn=0;
 const panel=document.querySelector('#routeDetails'),title=panel.querySelector('h2'),description=panel.querySelector('p'),visit=panel.querySelector('a'),status=panel.querySelector('[role=status]');

 // Star Atlas Book-Spine & 3D Page-Turn Shimmer Overlay inside the Star Map
 const atlasFrame=document.createElement('div');
 atlasFrame.className='atlas-book-frame';
 atlasFrame.innerHTML='<div class="atlas-spine" aria-hidden="true"></div><div class="atlas-page-sweep" aria-hidden="true"></div><div class="atlas-corner tl">CELESTIAL ATLAS · VOL. I</div><div class="atlas-corner tr">SFU · HONG KONG</div>';
 mount.append(atlasFrame);
 const pageSweep=atlasFrame.querySelector('.atlas-page-sweep');

 function copy(i,arrived){
  let visitedList=[0];try{visitedList=JSON.parse(sessionStorage.getItem('jasper_visited_worlds')||'[0]');}catch{}
  const mapIdx=[ -1, 0, 2, 3, 4, 1, 5, -1 ][i];
  const visitTag=mapIdx>=0?(visitedList.includes(mapIdx)?' · ✓ Explored':' · ○ Unexplored'):'';
  const auDist=['0.0 AU','1.0 AU','1.02 AU','0.39 AU','1.52 AU','5.20 AU','9.54 AU','30.0 AU'][i]||'';
  title.textContent=(i>0&&i<7?i+'. ':'')+entries[i].name;
  description.textContent=planetNames[i]+' ('+auDist+')'+visitTag+' — '+entries[i].description;
  visit.href=entries[i].href;visit.textContent='Enter '+entries[i].name;
  const surprises=['Solar Corona Flare Active ✦','Orbital Satellite Lock · Hong Kong 22.3°N','Lunar Crater Telemetry · AI Foundations','Solar Wind Resonance · 4 Core Skills','Martian Dust Shimmer · Unity 3D Worlds','Galilean Moons Synced · QA Placement','Saturn Diamond Ring Sparkle · Honours','Deep Space Ice Halo · Write a Letter'];
  status.textContent=arrived?surprises[i]||'Orbit reached · Page open.':'Turning atlas page to '+planetNames[i]+'…';
  visit.setAttribute('aria-disabled',String(!arrived));visit.tabIndex=arrived?0:-1;
  stops.forEach((s,k)=>s.b.setAttribute('aria-pressed',String(k===i)));
 }
 function travel(i){
  clearTimeout(arrivalTimer);arrivalTimer=0;
  selected=(i+entries.length)%entries.length;
  from=current;destination=selected/(entries.length-1);
  born=performance.now();pulseBorn=0;
  duration=reducedMotion?0:1800+Math.abs(destination-current)*2600;
  if(pageSweep){pageSweep.classList.remove('is-turning');void pageSweep.offsetWidth;pageSweep.classList.add('is-turning');}
  copy(selected,false);request();
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw);}
 function draw(now=0){
  frame=0;
  const t=duration?Math.min(1,(now-born)/duration):1;
  const q=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  current=from+(destination-from)*q;
  const p=curve.getPointAt(current),tangent=curve.getTangentAt(current);
  ship.position.copy(p).add(new T.Vector3(0,1.05+Math.sin(now*.003)*.08,0));
  const dir=tangent.clone().multiplyScalar(destination<from?-1:1).normalize();
  const targetQ=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir);
  ship.quaternion.slerp(targetQ,.18);
  // Subtle banking roll while flying
  if(t<1)ship.rotateZ(Math.sin(t*Math.PI)*.38*(destination>from?-1:1));

  // Update dynamic warp trail behind spacecraft
  for(let k=0;k<trailCount;k++){
   const u=Math.max(0,Math.min(1,current-(k/(trailCount-1))*.065*(destination>=from?1:-1)*(t<1?1:.15)));
   const tp=curve.getPointAt(u);
   trailPositions[k*3]=tp.x;trailPositions[k*3+1]=tp.y+1.05;trailPositions[k*3+2]=tp.z;
  }
  trailGeo.attributes.position.needsUpdate=true;

  // Rotate the 3D Spiral Milky Way Galaxy gently beneath the planetary system
  spiralGalaxy.rotation.y=now*.000055;
  // Animate orbital highway light packets
  for(const pkt of pulsePackets){
   const u=(pkt.offset+now*.000045)%1;
   pkt.mesh.position.copy(curve.getPointAt(u));
  }

  // Smooth cinematic chase-cam flythrough while flying, gliding back to grand observatory overview on arrival
  yaw+=(targetYaw-yaw)*.10;
  const overviewPos=new T.Vector3(Math.sin(yaw)*25.5,14.2,Math.cos(yaw)*25.5);
  const overviewLook=new T.Vector3(0,.4,.2);
  const chaseBlend=(!reducedMotion&&!drag&&t<1)?Math.sin(t*Math.PI)*.62:0;
  const chasePos=ship.position.clone().addScaledVector(dir,-6.2).add(new T.Vector3(0,2.8,0));
  const chaseLook=ship.position.clone().addScaledVector(dir,2.4);
  camera.position.lerpVectors(overviewPos,chasePos,chaseBlend);
  camera.lookAt(overviewLook.clone().lerp(chaseLook,chaseBlend));
  world.updateMatrixWorld(true);

  stops.forEach((stop,i)=>{
   const focus=i===selected;
   stop.planet.rotation.y+=.0022;
   if(stop.clouds)stop.clouds.rotation.y+=.0032;
   stop.glowMat.uniforms.uIntensity.value=focus?(i===0?1.35:1.05):(i===0?.85:.42);
   stop.astrolabe.material.opacity=focus?.68:0;
   stop.astrolabe.rotation.z=now*.0008;
   stop.astrolabe.rotation.y=now*.0005;
   for(const m of stop.moons){const a=now*m.speed+m.phase;m.mesh.position.set(Math.cos(a)*m.dist,m.y,Math.sin(a)*m.dist);}
   stop.g.scale.setScalar(focus?1.12:1);
   stop.marker.visible=focus&&t===1;
   stop.marker.rotation.y=now*.0012;
   if(focus&&t===1){
    if(!pulseBorn)pulseBorn=now;
    const pt=((now-pulseBorn)%1800)/1800;
    stop.pulseRing.scale.setScalar(1+pt*1.1);
    stop.pulseRing.material.opacity=(1-pt)*.55;
   }else{stop.pulseRing.material.opacity=0;}
   const v=stop.p.clone().add(new T.Vector3(0,-radii[i]-.42,0)).project(camera);
   stop.b.hidden=mount.clientWidth<600&&i!==selected&&i!==selected-1&&i!==selected+1;
   stop.b.style.left=(v.x+1)*mount.clientWidth/2+'px';
   stop.b.style.top=(1-v.y)*mount.clientHeight/2+'px';
  });

  renderer.render(scene,camera);
  if(!reducedMotion||t<1||Math.abs(targetYaw-yaw)>.001)request();
  if(t===1&&!arrivalTimer){
   copy(selected,true);
   if(auto)arrivalTimer=setTimeout(()=>{arrivalTimer=0;travel(selected+1);},2400);
  }
 }

 visit.onclick=e=>{if(visit.getAttribute('aria-disabled')==='true')e.preventDefault();};
 document.querySelector('#routePrevious').onclick=()=>travel(selected-1);
 document.querySelector('#routeNext').onclick=()=>travel(selected+1);
 const tour=document.querySelector('#routeTour');
 tour.onclick=()=>{auto=!auto;tour.textContent=auto?'Stop the flight':'Fly the route';if(auto)travel(selected+1);else{clearTimeout(arrivalTimer);arrivalTimer=0;}};
 tour.textContent='Fly the route';
 mount.onpointerdown=e=>{if(e.target.closest('button'))return;drag={x:e.clientX,yaw:targetYaw};mount.setPointerCapture(e.pointerId);};
 mount.onpointermove=e=>{if(drag){targetYaw=drag.yaw+(e.clientX-drag.x)*.0045;request();}};
 mount.onpointerup=()=>drag=null;mount.onpointercancel=()=>drag=null;
 mount.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();travel(selected+(e.key==='ArrowRight'?1:-1));}};
 function size(){renderer.setSize(mount.clientWidth,mount.clientHeight,false);camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();request();}
 new ResizeObserver(size).observe(mount);size();copy(selected,true);request();
 return{travel};
}

export {mountPortfolioRoute};
