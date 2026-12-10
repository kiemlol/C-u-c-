import * as THREE from 'three';
import {fishingPose} from './fishing-cycle.js';
import {FISH} from './game.js';
import {RIVER_END,UPPER} from './world-config.js';
import {isBigFish} from './fishing-rules.js';
import {createFishAssetFactory} from './fish-assets.js';
import {animateFishPuppet} from './fish-puppet.js';
// Cut outlines point their mouth at the origin; the fish can wriggle without detaching from the hook.
export function createRiverLife({H,card,ellipse,rect,rx,game}){
 const rigs=new Map(),currents=[],falls=[],wild=[],ripples=[];
 const fishAsset=createFishAssetFactory({card,ellipse});
 function ripple(x,y,z,strength=1){let r=ripples.find(r=>!r.on);if(!r){if(ripples.length>32)return;const node=new THREE.Mesh(new THREE.RingGeometry(.35,.4,36),new THREE.MeshBasicMaterial({color:'#e9eed7',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}));node.rotation.x=-Math.PI/2;H.scene.add(node);r={node,on:false};ripples.push(r);}Object.assign(r,{on:true,age:0,strength});r.node.position.set(x,y,z);r.node.visible=true;}
 // Water slips travel down both river levels, falling strokes continue down the waterfall.
 const slip=new THREE.Mesh(new THREE.PlaneGeometry(.65,.055),new THREE.MeshBasicMaterial({color:'#dcebd2',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}));
 for(let i=0;i<200;i++){const node=slip.clone();node.rotation.x=-Math.PI/2;H.scene.add(node);currents.push({node,lane:Math.sin(i*8.3)*2.2,phase:i<40?i/40:(i-40)/160,upper:i<40});}
 const drop=new THREE.Mesh(new THREE.PlaneGeometry(.09,.75),new THREE.MeshBasicMaterial({color:'#e4edda',side:THREE.DoubleSide}));for(let i=0;i<35;i++){const node=drop.clone();node.position.z=-15.1+(i%3)*.025;H.scene.add(node);falls.push({node,x:-2.65+(i%9)*.63,phase:i/35});}
 for(let i=0;i<12;i++){const ambient=(i===0||i===5||i===9)?FISH.filter(f=>f.size<1.1):FISH.slice(0,12),f=ambient[(i*5+1)%ambient.length],node=fishAsset(f);H.scene.add(node);wild.push({node,spec:f,offset:i*4.3,upper:i===0||i===5||i===9,upperZ:-24-(i===5?11:i===9?22:0)});}
 function getRig(a){let r=rigs.get(a.p.id);if(r)return r;
  // Replace the fixed line with an updatable curve anchored at the true rod tip.
  a.line.geometry.dispose();a.line.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(39),3));
  const hook=card([[-.06,0],[.06,0],[.08,-.25],[-.08,-.32],[-.14,-.2],[-.08,-.18],[-.04,-.25],[.03,-.22]],'#af8d57');a.group.add(hook);
  const bait=card(ellipse(0,0,.065,.12),'#ce8a77');hook.add(bait);bait.position.y=-.18;
  const brokenLine=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(39),3)),a.line.material);brokenLine.visible=false;a.group.add(brokenLine);
  r={a,hook,brokenLine,fish:null,cycle:null,tip:new THREE.Vector3(),phase:'idle',hookPos:new THREE.Vector3()};rigs.set(a.p.id,r);return r;
 }
 function cancel(id){const r=rigs.get(id);if(!r?.cycle)return false;game.endFishing(id,r.cycle.id);r.cycle=null;if(r.fish)r.fish.visible=false;return true;}
 function reset(){for(const id of rigs.keys())cancel(id);game.resetFishing();}
 H.onRestart(reset);
 function start(a,t,spec=null,options={}){const r=getRig(a);if(!a.group.parent||a.route.length||r.cycle)return false;
  // Admission is synchronous. Constructing an asset can fail without leaving a lock behind.
  const cycle=game.beginFishing(a.p.id,spec,t,{...options,position:a.pos,moving:a.route.length>0});if(!cycle)return false;
  try{const fish=fishAsset(cycle.spec);if(r.fish)a.group.remove(r.fish);r.fish=fish;a.group.add(fish);r.cycle=cycle;cycle.onEnd=()=>{if(r.cycle===cycle){r.cycle=null;r.phase='idle';r.brokenLine.visible=false;if(r.fish)r.fish.visible=false;a.line.visible=a.float.visible=r.hook.visible=!a.route.length;}};return true;}catch(error){game.endFishing(a.p.id,cycle.id);throw error;}
 }

 function busy(a){return !!rigs.get(a.p.id)?.cycle;}
 function updateActor(a,t,onResolve){const r=getRig(a);if(r.cycle&&game.activeFishingCycles.get(a.p.id)!==r.cycle){r.cycle=null;if(r.fish)r.fish.visible=false;}const cycle=r.cycle,age=cycle?t-cycle.at:-1,pose=fishingPose(age,a.p.id*.3,cycle);r.phase=pose.phase;r.pose=pose;
  const skinId=cycle?.skinSnapshot||a.p.skinId||'classic';if(a.skinId!==skinId)a.setSkin(skinId,t);const rodId=cycle?.rodSnapshot.id||a.p.rodId,rodSkinId=cycle?.rodSkinSnapshot||a.p.rodSkinId||'classic';if(a.rodMount&&(a.rodMount.current.id!==rodId||a.rodMount.current.skinId!==rodSkinId))a.setRod(rodId,t,rodSkinId);a.rodMount.current.animateFX?.(t,pose.phase);
  const visible=!a.moving&&(!a.movementState||a.movementState==='seated');a.poseRod(pose,t);
  a.rodMount?.current.setFlex(pose.rodFlex??(pose.phase==='fight'?Math.sin(age*7)*.025+.03:pose.phase==='line_break'?Math.sin(age*35)*.06:0));
  a.rodPivot.visible=true;a.line.visible=visible&&pose.lineIntact!==false;a.float.visible=visible&&pose.floatVisible!==false;r.hook.visible=visible&&pose.hookVisible!==false;
  a.float.position.set(pose.x,pose.y,pose.z);r.hook.position.copy(a.float.position);r.hookPos.copy(a.float.position);
  // The mounted model supplies a real tip anchor, including its current bend.
  a.group.updateMatrixWorld(true);a.rodMount.current.tip.getWorldPosition(r.tip);a.group.worldToLocal(r.tip);
  const attr=a.line.geometry.attributes.position;for(let j=0;j<13;j++){let u=j/12;attr.setXYZ(j,r.tip.x+(pose.x-r.tip.x)*u,r.tip.y+(pose.y-r.tip.y)*u-Math.sin(u*Math.PI)*(pose.lineSag??(cycle?.07:.28)),r.tip.z+(pose.z-r.tip.z)*u);}attr.needsUpdate=true;a.line.geometry.computeBoundingSphere();
  r.brokenLine.visible=visible&&pose.lineIntact===false;if(r.brokenLine.visible){const snapped=r.brokenLine.geometry.attributes.position,u=age-cycle.failureAt,k=Math.min(1,u/.24),length=.08+.42*(1-k);for(let j=0;j<13;j++){const v=j/12;snapped.setXYZ(j,r.tip.x+(pose.x-r.tip.x)*length*v+Math.sin(u*18)*.08*v,r.tip.y+(pose.y-r.tip.y)*length*v-.25*Math.sin(v*Math.PI),r.tip.z+(pose.z-r.tip.z)*length*v);}snapped.needsUpdate=true;r.brokenLine.geometry.computeBoundingSphere();}
  if(r.fish){r.fish.visible=visible&&pose.fish;if(pose.detached){r.fish.position.set(pose.escapeX,pose.escapeY-.2,pose.escapeZ);if(pose.escapeY<-.15)r.fish.visible=false;}else{r.fish.position.copy(a.float.position);r.fish.position.y-=.2;}r.fish.scale.x=Math.abs(r.fish.scale.x)*(Math.sin(a.group.rotation.y)>=0?-1:1);r.fish.rotation.set(-.26,-a.group.rotation.y,pose.phase==='display'?.04+pose.roll*.18:pose.roll*.25);animateFishPuppet(r.fish,t,pose.detached?'escape':pose.phase,a.p.id*.37);}
  if(cycle){if(pose.phase==='fight'&&Math.sin(age*4.55)>.98&&(!r.lastSplash||t-r.lastSplash>.5)){const p=a.group.localToWorld(a.float.position.clone().setY(.06));ripple(p.x,a.pos.y+.08,p.z);r.lastSplash=t;}if(pose.detached&&!cycle.splashed){const p=a.group.localToWorld(r.hookPos.clone().setY(.06));ripple(p.x,a.pos.y+.08,p.z,1.1);cycle.splashed=true;}const result=game.updateFishing(a.p.id,cycle.id,t);if(result?.justResolved)onResolve?.(a.p.id,cycle);}
 }
 function update(t,dt){game.sweepFishing();for(const [id,cycle] of game.activeFishingCycles)if(rigs.get(id)?.cycle!==cycle)game.endFishing(id,cycle.id);for(const [id,r] of rigs){if(r.cycle&&(!r.a.group.parent||!game.players.some(p=>p.id===id)||game.activeFishingCycles.get(id)!==r.cycle))cancel(id);if(!r.a.group.parent||!game.players.some(p=>p.id===id)){r.brokenLine.geometry.dispose();r.a.line.geometry.dispose();rigs.delete(id);}}for(const c of currents){const u=(c.phase+t*(c.upper?2.3/(UPPER.front-UPPER.back):2.75/(RIVER_END+13)))%1,z=c.upper?UPPER.back+u*(UPPER.front-UPPER.back):-13+u*(RIVER_END+13);const x=c.upper?c.lane*.85:rx(z)+c.lane;c.node.position.set(x,c.upper?6.31:.11,z);c.node.rotation.z=Math.sin(t+c.phase*20)*.12;}
 for(const d of falls)d.node.position.set(d.x,.1+(1-(d.phase+t*.6)%1)*5.8,-15.05);if(Math.floor(t*5)!==Math.floor((t-dt)*5))ripple(Math.sin(t*12)*2.4,.12,-13.6,.65);
 for(const w of wild){const u=(t+w.offset)%21,visible=u<2.1;w.node.visible=visible;if(!visible)continue;const k=u/2.1,z0=w.upper?w.upperZ: -9+(w.offset*3.5%(RIVER_END-15)),x0=w.upper?-1:rx(z0)-1;w.node.position.set(x0+k*2.4,(w.upper?6.28:.14)+Math.sin(k*Math.PI)*(1.3+w.spec.size*.35),z0+k*.65);w.node.rotation.set(0,0,Math.atan2(Math.cos(k*Math.PI)*2.5,2.4));animateFishPuppet(w.node,t,'swim',w.offset);if(k>.92&&!w.splashed){ripple(x0+2.4,w.upper?6.29:.13,z0+.65,1.3);w.splashed=true;}if(k<.1)w.splashed=false;}
 for(const r of ripples)if(r.on){r.age+=dt;const k=r.age/1.1;r.node.visible=k<1;r.node.scale.setScalar((1+k*3)*r.strength);r.node.material.opacity=(1-k)*.6;if(k>=1)r.on=false;}}
 return {start,cancel,reset,busy,updateActor,update,rigs,fishAsset};
}
