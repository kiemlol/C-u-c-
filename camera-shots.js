import * as THREE from 'three';
import {CameraMotion} from './camera-motion.js';
import {fitDistance} from './camera-framing.js';
import {WideViewProjection} from './camera-wide-view.js';
import {OverviewRoam} from './camera-overview-roam.js';
import {RiverOverviewPath} from './camera-overview-path.js';
import {RIVER_END,RIVER_START,UPPER} from './world-config.js';
export const CAMERA_CONFIG={safe:{top:.1,bottom:.22,right:.15,left:.05},giftThreshold:350,manualTimeout:0,nearBlur:0,near:26,far:185};
const PROFILES={OVERVIEW:[0,49,28],JOIN_FOLLOW:[-6,46,27],IDLE_TOUR:[6,48,26],FISH_BITE:[-4,47,26],FISH_FIGHT:[-7,46,27],FISH_HOIST:[-5,44,26],FISH_SHOWCASE:[-3,42,25],RANK_PROMOTION:[-8,50,28],GIFT_SPOTLIGHT:[5,45,25]};
export const SHOT_PROFILES=Object.fromEntries(Object.entries(PROFILES).map(([name,[yaw,pitch,fov]])=>[name,{yaw,pitch,fov,transitionDuration:1.8,shotDuration:name.startsWith('FISH')?null:8}]));
export function createCinematicCamera({H,director,actors,rigs,game,rx,projectLabels,status}){
 const overviewPath=new RiverOverviewPath(),overviewRoam=new OverviewRoam(),wideView=new WideViewProjection();let overviewDistanceLock=null,lastReturnRequest=0,lastPopulation=0,overviewHalf=0;const motion=new CameraMotion(H.target.x,H.target.y,H.target.z),goal={x:0,y:2,z:-12,distance:108,yaw:0,pitch:.84,fov:26},target=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),back=new THREE.Vector3(),fishBox=new THREE.Box3(),world=new THREE.Vector3();
 const pool=Array.from({length:192},()=>new THREE.Vector3()),points=[],safe={...CAMERA_CONFIG.safe},viewport={width:1,height:1,left:0,top:0,cssWidth:1,cssHeight:1},projection={w:0,h:0,x:0,y:0,fov:0};
 const directorContext={actors,rigs};let wasOverview=false;let modeElement=null,previousMode=director.mode;let n=0,lastTime=0,layoutDirty=true,lastCinema=false,lastFollow=null,lastCheck=-1,occluded=false,zoom=0,fitSlack=0,drag=null,lastInput=0;
 const ray=new THREE.Raycaster(),hits=[],occluders=H.hinges.filter(h=>h.size>.5).map(h=>h.group);
 const spec={position:new THREE.Vector3(),lookAt:new THREE.Vector3(),focusTarget:new THREE.Vector3(),distance:108,yaw:0,pitch:48,fov:26,transitionDuration:1.8,shotDuration:null,safeBounds:safe};let lastOverviewZ=null,lastOverviewCameraZ=null;const state={overviewPath,overviewRoam,wideView,spec,motion,goal,viewport,safe,points,metrics:{outside:0,occluded:false,overviewSeconds:0,overviewDistanceIntegral:0,overviewLookAtTravel:0,overviewCameraZTravel:0},config:CAMERA_CONFIG};
 function point(x,y,z){if(n>=pool.length)return;const p=pool[n++];p.set(x,y,z);points.push(p);}
 function body(a){const radius=a.visualRadius||1,height=Math.max(4.3,(a.labelHeight||4.1)+.1);point(a.pos.x-radius,a.pos.y,a.pos.z-1);point(a.pos.x+radius,a.pos.y+height,a.pos.z+1);if(a.skinId==='blood-reaper'){point(a.pos.x-radius,a.pos.y+height,a.pos.z-1.4);point(a.pos.x+radius,a.pos.y+height,a.pos.z-1.4);point(a.pos.x-radius,a.pos.y,a.pos.z+1);}const anchors=a.rodMount?.current.framingAnchors;if(anchors)for(const anchor of anchors){anchor.getWorldPosition(world);point(world.x,world.y,world.z);}}
 function overviewPoints(center,half){
  n=0;points.length=0;const z0=Math.max(RIVER_START,center-half),z1=Math.min(RIVER_END,center+half);
  for(const z of [z0,center,z1]){const y=z<UPPER.front?UPPER.height:0;point((y>0?0:rx(z))-6.8,y,z);point((y>0?0:rx(z))+6.8,y+(y>0?0:4.3),z);}
  for(const actor of actors.values())if(actor.pos.z>=z0&&actor.pos.z<=z1)body(actor);
  if(z0<UPPER.front&&z1>UPPER.front&&center>UPPER.front-8){point(-8,UPPER.height,UPPER.front-1);point(8,UPPER.height,UPPER.front-1);}
 }
 function layout(){overviewDistanceLock=null;const r=H.renderer.domElement.getBoundingClientRect(),board=document.querySelector('.leaderboard').getBoundingClientRect(),cinema=document.body.classList.contains('cinema');Object.assign(viewport,{width:H.frame.w,height:H.frame.h,left:r.left,top:r.top,cssWidth:r.width,cssHeight:r.height});Object.assign(safe,CAMERA_CONFIG.safe);
 if(!cinema&&board.width)safe.right=Math.max(safe.right,1-(board.left-r.left-12)/r.width);safe.right=Math.min(.55,safe.right);layoutDirty=false;lastCinema=cinema;}
 window.addEventListener('resize',()=>layoutDirty=true);
 function manual(){director.setMode('MANUAL');lastInput=lastTime;goal.x=motion.x.value;goal.y=motion.y.value;goal.z=motion.z.value;goal.yaw=motion.yaw.value;goal.pitch=motion.pitch.value;goal.distance=motion.distance.value;}
 const canvas=H.renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;manual();drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};canvas.setPointerCapture(e.pointerId);e.stopImmediatePropagation();},true);
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;lastInput=lastTime;if(drag.pan){goal.x-=dx*.055;goal.z-=dy*.055;goal.x=Math.max(-15,Math.min(15,goal.x));goal.z=Math.max(RIVER_START,Math.min(RIVER_END,goal.z));}else{goal.yaw=Math.max(-.21,Math.min(.21,goal.yaw-dx*.002));goal.pitch=Math.max(.663,Math.min(.96,goal.pitch+dy*.002));}e.stopImmediatePropagation();},true);
 canvas.addEventListener('pointerup',e=>{drag=null;e.stopImmediatePropagation();},true);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{manual();goal.distance=Math.max(26,Math.min(185,goal.distance+e.deltaY*.04));e.preventDefault();},{passive:false});
 window.addEventListener('keydown',e=>{if(director.mode!=='MANUAL'||/INPUT|SELECT/.test(e.target.tagName))return;const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(keys[e.key]){goal.x+=keys[e.key][0];goal.z+=keys[e.key][1];lastInput=lastTime;e.preventDefault();}});
 state.zoom=delta=>{overviewDistanceLock=null;overviewRoam.schedule();if(director.mode==='MANUAL')goal.distance=Math.max(26,Math.min(185,goal.distance+delta));else zoom=Math.max(-10,Math.min(35,zoom+delta));};state.layout=()=>layoutDirty=true;
 H.onRestart(()=>{overviewPath.reset();overviewRoam.reset();wideView.reset();overviewDistanceLock=null;lastReturnRequest=0;lastPopulation=0;wasOverview=false;lastOverviewZ=null;lastOverviewCameraZ=null;Object.assign(state.metrics,{outside:0,occluded:false,overviewSeconds:0,overviewDistanceIntegral:0,overviewLookAtTravel:0,overviewCameraZTravel:0});Object.assign(motion,new CameraMotion(0,2,-16));Object.assign(goal,{x:0,y:2,z:-16,distance:108,yaw:0,pitch:.84,fov:26});zoom=0;fitSlack=0;lastInput=0;lastCheck=-1;occluded=false;director.reset();lastTime=0;lastFollow=null;layoutDirty=true;});
 H.setCameraController((t,dt,ctx)=>{
  lastTime=t;modeElement ||= document.querySelector('#cameraMode');if(modeElement&&modeElement.value!==director.mode)modeElement.value=director.mode;if(layoutDirty||lastCinema!==document.body.classList.contains('cinema'))layout();
  if(director.mode==='MANUAL'&&previousMode!=='MANUAL')lastInput=t;previousMode=director.mode;
  if(director.mode==='MANUAL'&&CAMERA_CONFIG.manualTimeout>0&&t-lastInput>CAMERA_CONFIG.manualTimeout)director.setMode('AUTO');
  const shot=director.tick(t,game.players,directorContext),a=shot&&actors.get(shot.id),rig=a&&rigs.get(a.p.id),mode=shot?.state||'OVERVIEW',isOverview=!a&&director.mode!=='MANUAL',returning=isOverview&&!wasOverview;wasOverview=isOverview;
  n=0;points.length=0;if(!isOverview)overviewDistanceLock=null;
  if(director.mode!=='MANUAL'){
   const profile=SHOT_PROFILES[mode]||SHOT_PROFILES.IDLE_TOUR,bank=a?Math.sign(a.pos.x-(a.pos.y>2?0:rx(a.pos.z))):1;
   goal.yaw=profile.yaw*Math.PI/180*bank;goal.pitch=(profile.pitch+(a&&occluded?4:0))*Math.PI/180;goal.pitch=Math.min(55*Math.PI/180,goal.pitch);goal.fov=profile.fov;
   if(a){body(a);a.group.updateMatrixWorld(true);
    if(rig&&(mode.startsWith('FISH')||rig.cycle)){a.group.localToWorld(world.copy(rig.tip));point(world.x,world.y,world.z);rig.hook.getWorldPosition(world);point(world.x,world.y,world.z);if(rig.fish?.visible){fishBox.setFromObject(rig.fish);for(let i=0;i<8;i++)point(i&1?fishBox.min.x:fishBox.max.x,i&2?fishBox.min.y:fishBox.max.y,i&4?fishBox.min.z:fishBox.max.z);}}
    if(mode==='JOIN_FOLLOW'&&a.route.length){const next=a.route[0];point(a.pos.x+(next.x-a.pos.x)*.25,a.pos.y+1,a.pos.z+(next.z-a.pos.z)*.25);}
    if((mode==='IDLE_TOUR'&&game.players.length>1&&(lastCinema||viewport.width/viewport.height>1))||mode==='RANK_PROMOTION'){point((a.pos.y>2?0:rx(a.pos.z))-6.5,a.pos.y,a.pos.z);point((a.pos.y>2?0:rx(a.pos.z))+6.5,a.pos.y+2,a.pos.z);}
   }else{
    let lo=Infinity,hi=-Infinity;for(const actor of actors.values()){lo=Math.min(lo,actor.pos.z);hi=Math.max(hi,actor.pos.z);}
    overviewPath.update(0,lo,hi,game.players.length,false);
    if(lastPopulation!==game.players.length){overviewDistanceLock=null;lastPopulation=game.players.length;}
    const forced=returning&&director.mode==='AUTO'&&director.overviewMove&&director.overviewMove.serial!==lastReturnRequest;
    if(returning){overviewPath.resumeNear(motion.z.value,true);overviewRoam.inFlight=false;}
    if(overviewRoam.inFlight&&Math.abs(spec.lookAt.z-overviewRoam.current.z)<2){overviewRoam.inFlight=false;overviewPath.arrivalHold=overviewRoam.config.arrivalHold;overviewRoam.current.arrivedAt=overviewRoam.elapsed;}
    const settled=!overviewRoam.inFlight;
    const visit=overviewRoam.tick(dt,actors,{allowed:director.mode==='AUTO',ready:settled,force:!!forced,fromId:forced?director.overviewMove.fromId:null,fromZ:motion.z.value,low:overviewPath.low,high:overviewPath.high});
    if(forced)lastReturnRequest=director.overviewMove.serial;
    if(visit){if(!returning&&overviewDistanceLock===null){overviewDistanceLock=motion.distance.value;wideView.begin(spec.position,spec.lookAt,motion);}overviewPath.relocate(visit.z,0);}
    overviewPath.update(dt,lo,hi,game.players.length,!overviewRoam.inFlight);overviewHalf=overviewPath.length/2;
    overviewPoints(overviewPath.center,overviewHalf);

    goal.yaw=Math.sin(t*.035)*.045;
   }
   fishBox.makeEmpty();for(let i=0;i<points.length;i++)fishBox.expandByPoint(points[i]);fishBox.getCenter(target);
   goal.x=mode==='OVERVIEW'?rx(overviewPath.center):target.x;goal.y=target.y;goal.z=mode==='OVERVIEW'?overviewPath.center:target.z;target.set(goal.x,goal.y,goal.z);
   const aspect=viewport.width/viewport.height,vertical=2*Math.atan(Math.tan(goal.fov*Math.PI/360)/Math.min(1,aspect)/(aspect<1?(H.frame.mag||1):1))*180/Math.PI;
   back.set(Math.sin(goal.yaw)*Math.cos(goal.pitch),Math.sin(goal.pitch),Math.cos(goal.yaw)*Math.cos(goal.pitch));right.set(Math.cos(goal.yaw),0,-Math.sin(goal.yaw));up.crossVectors(back,right);
   let fitted=fitDistance(points,target,right,up,back,vertical,aspect,safe);
   if(isOverview&&overviewDistanceLock!==null){
    // Pan at the existing wide scale. Shorten the river window, never zoom into a player.
    while(fitted>overviewDistanceLock&&overviewHalf>5){overviewHalf=Math.max(5,overviewHalf*.85);overviewPoints(overviewPath.center,overviewHalf);fishBox.makeEmpty();for(const p of points)fishBox.expandByPoint(p);fishBox.getCenter(target);goal.y=target.y;target.set(goal.x,goal.y,goal.z);fitted=fitDistance(points,target,right,up,back,vertical,aspect,safe);}
    // A changed viewport/population can require more room; safety wins over a stale lens lock.
    if(fitted>overviewDistanceLock+.01)overviewDistanceLock=null;
   }
   goal.distance=isOverview&&overviewDistanceLock!==null?overviewDistanceLock:Math.max(CAMERA_CONFIG.near,Math.min(CAMERA_CONFIG.far,fitted*(mode==='OVERVIEW'?overviewPath.contextPadding:1)+zoom+(a?fitSlack:0)));
   state.overviewDistanceLocked=overviewDistanceLock;state.overviewFramingLength=overviewHalf*2;
  }
  wideView.prepare(motion,isOverview&&overviewDistanceLock!==null);
  goal.transitionDuration=Math.hypot(goal.x-motion.x.value,goal.z-motion.z.value)>30?1.2:Math.min(2.5,1+Math.hypot(goal.x-motion.x.value,goal.z-motion.z.value)/20);motion.update(goal,dt);ctx.target.set(motion.x.value,motion.y.value,motion.z.value);ctx.camera.position.set(motion.position[0].value,motion.position[1].value,motion.position[2].value);wideView.apply(ctx.target,ctx.camera.position,motion,dt);ctx.camera.lookAt(ctx.target);
  const aspect=viewport.width/viewport.height,fov=2*Math.atan(Math.tan(motion.fov.value*Math.PI/360)/Math.min(1,aspect)/(aspect<1?(H.frame.mag||1):1))*180/Math.PI,ox=viewport.width*(safe.left-safe.right)/-2,oy=viewport.height*(safe.bottom-safe.top)/2;
  if(projection.w!==viewport.width||projection.h!==viewport.height||projection.x!==ox||projection.y!==oy||Math.abs(projection.fov-fov)>.025){ctx.camera.fov=fov;ctx.camera.setViewOffset(viewport.width,viewport.height,ox,oy,viewport.width,viewport.height);Object.assign(projection,{w:viewport.width,h:viewport.height,x:ox,y:oy,fov});}
  ctx.camera.updateMatrixWorld();ctx.setFocus(wideView.active?ctx.target.x:motion.focusX.value,wideView.active?ctx.target.y:motion.focusY.value,wideView.active?ctx.target.z:motion.focusZ.value);ctx.post.o.focusBand=.55;ctx.post.o.maxBlur=8;ctx.post.o.nearGain=CAMERA_CONFIG.nearBlur;state.lens=ctx.post.o;
  ctx.shadowAt.lerp(ctx.target,1-Math.exp(-dt*2));ctx.fitShadow(ctx.lights,ctx.shadowAt);if(t-lastCheck>.4){lastCheck=t;occluded=false;if(a){world.set(a.pos.x,a.pos.y+3,a.pos.z).sub(ctx.camera.position);ray.far=world.length()-.7;ray.set(ctx.camera.position,world.normalize());hits.length=0;ray.intersectObjects(occluders,true,hits);occluded=hits.length>0;}state.metrics.occluded=occluded;}
  let outside=0;for(let i=0;i<points.length;i++){world.copy(points[i]).project(ctx.camera);const x=(world.x+1)/2,y=(1-world.y)/2;if(x<safe.left||x>1-safe.right||y<safe.top||y>1-safe.bottom)outside++;}state.metrics.outside=outside;if(isOverview){state.metrics.overviewSeconds=(state.metrics.overviewSeconds||0)+dt;state.metrics.overviewDistanceIntegral=(state.metrics.overviewDistanceIntegral||0)+motion.distance.value*dt;if(lastOverviewZ!==null)state.metrics.overviewLookAtTravel=(state.metrics.overviewLookAtTravel||0)+Math.abs(ctx.target.z-lastOverviewZ);if(lastOverviewCameraZ!==null)state.metrics.overviewCameraZTravel=(state.metrics.overviewCameraZTravel||0)+Math.abs(ctx.camera.position.z-lastOverviewCameraZ);lastOverviewZ=ctx.target.z;lastOverviewCameraZ=ctx.camera.position.z;}else{lastOverviewZ=lastOverviewCameraZ=null;}
  if(director.mode!=='MANUAL'&&a&&Math.hypot(goal.x-motion.x.value,goal.z-motion.z.value)<8)fitSlack=Math.max(0,Math.min(35,fitSlack+(outside?outside*dt*3:-dt*2)));lastFollow=a?.p.id;
  Object.assign(spec,{distance:goal.distance,yaw:goal.yaw,pitch:goal.pitch,fov:goal.fov,transitionDuration:goal.transitionDuration,shotDuration:Number.isFinite(shot?.until)?shot.until-shot.started:null});spec.position.copy(ctx.camera.position);spec.lookAt.copy(ctx.target);spec.focusTarget.copy(ctx.post.focus);const titles={OVERVIEW:'Toàn cảnh',JOIN_FOLLOW:'Đón người mới',IDLE_TOUR:'Dạo bến',FISH_BITE:'Cá cắn câu',FISH_FIGHT:'Giằng co',FISH_HOIST:'Kéo cá lên',FISH_SHOWCASE:'Khoe cá',RANK_PROMOTION:'Lên bến thác',GIFT_SPOTLIGHT:'Nhận quà'};const text=director.mode==='MANUAL'?'Manual · kéo để xoay':director.mode==='OVERVIEW'?'Khóa toàn cảnh':`${titles[mode]||mode}${a?' · '+a.p.name:''}`;if(status.textContent!==text)status.textContent=text;
  document.body.classList.toggle('tracking',!!a);projectLabels();
 });return state;
}
