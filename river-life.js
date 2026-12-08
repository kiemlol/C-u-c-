import * as THREE from 'three';
import {fishingPose,CYCLE_SECONDS} from './fishing-cycle.js';
import {FISH} from './game.js';
import {RIVER_END} from './world-config.js';
import {isBigFish} from './fishing-rules.js';
// Cut outlines point their mouth at the origin; the fish can wriggle without detaching from the hook.
export function createRiverLife({H,card,ellipse,rect,rx,game}){
 const templates=new Map(),rigs=new Map(),currents=[],falls=[],wild=[],ripples=[];
 function fishAsset(spec){
  if(templates.has(spec))return templates.get(spec).clone(true);
  const big=isBigFish(spec),c=spec.color,g=new THREE.Group(),hinge=new THREE.Group();g.add(hinge);
  const outline=[[0,0],[-.18,.2],[-.55,.42],[-1.02,.4],[-1.45,.12],[-1.47,-.12],[-1,-.36],[-.5,-.32],[-.12,-.13]];
  const body=card(outline,c,P=>{P.gradient(c,'#283e4b');P.layer([[-.15,-.08],[-.6,-.22],[-1.32,-.08],[-1,-.31],[-.5,-.3]],'#d9d1a6');P.layer(g=>{for(let row=0;row<3;row++)for(let j=0;j<5;j++){g.fillStyle=(row+j)%2?'#c5b574':'#809d99';g.beginPath();g.ellipse(-.4-j*.18,-.13+row*.14,.075,.065,0,0,Math.PI);g.fill();}});if(big)P.layer([[-.38,.25],[-.6,.32],[-.53,-.1],[-.4,-.17]],'#314952');P.layer(ellipse(-.17,.09,.09,.09),'#f0d49a');P.layer(ellipse(-.15,.09,.045,.055),'#243c43');P.rim();});hinge.add(body);
  const finColor=big?'#cb9b4f':'#ce9c91';const dorsal=card([[-.5,.29],[-.65,.7],[-.83,.44],[-1.2,.65],[-1.25,.22]],finColor);dorsal.position.z=-.09;hinge.add(dorsal);
  const lower=card([[-.65,-.17],[-.9,-.65],[-1.1,-.28]],finColor);lower.position.z=.09;hinge.add(lower);
  const tailPivot=new THREE.Group();tailPivot.position.x=-1.4;
  tailPivot.add(card([[0,0],[-.6,.45],[-.48,0],[-.6,-.4]],finColor,P=>{P.gradient(finColor,c);P.layer([[0,0],[-.55,.36],[-.27,0]],'#dbc48a');P.rim();}));hinge.add(tailPivot);
  if(big){const armor=card([[-.4,.2],[-.7,.45],[-1,.4],[-1.25,.15]],'#d5bc7b');armor.rotation.x=.45;armor.position.z=.1;hinge.add(armor);}
  g.scale.setScalar(spec.size*.75);g.userData.spec=spec;templates.set(spec,g);return g.clone(true);
 }
 function ripple(x,y,z,strength=1){let r=ripples.find(r=>!r.on);if(!r){if(ripples.length>32)return;const node=new THREE.Mesh(new THREE.RingGeometry(.35,.4,36),new THREE.MeshBasicMaterial({color:'#e9eed7',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}));node.rotation.x=-Math.PI/2;H.scene.add(node);r={node,on:false};ripples.push(r);}Object.assign(r,{on:true,age:0,strength});r.node.position.set(x,y,z);r.node.visible=true;}
 // Water slips travel down both river levels, falling strokes continue down the waterfall.
 const slip=new THREE.Mesh(new THREE.PlaneGeometry(.65,.055),new THREE.MeshBasicMaterial({color:'#dcebd2',transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}));
 for(let i=0;i<200;i++){const node=slip.clone();node.rotation.x=-Math.PI/2;H.scene.add(node);currents.push({node,lane:Math.sin(i*8.3)*2.2,phase:i/200,upper:i<20});}
 const drop=new THREE.Mesh(new THREE.PlaneGeometry(.09,.75),new THREE.MeshBasicMaterial({color:'#e4edda',side:THREE.DoubleSide}));for(let i=0;i<35;i++){const node=drop.clone();node.position.z=-15.1+(i%3)*.025;H.scene.add(node);falls.push({node,x:-2.65+(i%9)*.63,phase:i/35});}
 for(let i=0;i<12;i++){const f=FISH[(i*5+1)%FISH.length],node=fishAsset(f);H.scene.add(node);wild.push({node,spec:f,offset:i*4.3,upper:i===0||i===5});}
 function getRig(a){let r=rigs.get(a.p.id);if(r)return r;
  // Replace the fixed line with an updatable curve anchored at the true rod tip.
  a.line.geometry.dispose();a.line.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(39),3));
  const hook=card([[-.06,0],[.06,0],[.08,-.25],[-.08,-.32],[-.14,-.2],[-.08,-.18],[-.04,-.25],[.03,-.22]],'#af8d57');a.group.add(hook);
  const bait=card(ellipse(0,0,.065,.12),'#ce8a77');hook.add(bait);bait.position.y=-.18;
  r={a,hook,fish:null,cycle:null,tip:new THREE.Vector3(),phase:'idle',hookPos:new THREE.Vector3()};rigs.set(a.p.id,r);return r;
 }
 function cancel(id){const r=rigs.get(id);if(!r?.cycle)return false;game.endFishing(id,r.cycle.id);r.cycle=null;if(r.fish)r.fish.visible=false;return true;}
 function reset(){for(const id of rigs.keys())cancel(id);game.resetFishing();}
 H.onRestart(reset);
 function start(a,t,spec){const r=getRig(a);if(!a.group.parent||a.route.length||r.cycle)return false;
  // Admission is synchronous. Constructing an asset can fail without leaving a lock behind.
  const fish=fishAsset(spec),cycle=game.beginFishing(a.p.id,spec,t);if(!cycle)return false;
  try{if(r.fish)a.group.remove(r.fish);r.fish=fish;a.group.add(fish);r.cycle=cycle;cycle.onEnd=()=>{if(r.cycle===cycle){r.cycle=null;if(r.fish)r.fish.visible=false;}};return true;}catch(error){game.endFishing(a.p.id,cycle.id);throw error;}
 }

 function busy(a){return !!rigs.get(a.p.id)?.cycle;}
 function updateActor(a,t,onLand){const r=getRig(a);if(r.cycle&&game.activeFishingCycles.get(a.p.id)!==r.cycle){r.cycle=null;if(r.fish)r.fish.visible=false;}const cycle=r.cycle,age=cycle?t-cycle.at:-1,pose=fishingPose(age,a.p.id*.3);r.phase=pose.phase;
  const visible=!a.moving;a.rodPivot.rotation.x=-pose.pull;a.rodPivot.rotation.z=cycle&&pose.phase==='fight'?Math.sin(age*7)*.09:0;
  a.line.visible=a.float.visible=a.rodPivot.visible=r.hook.visible=visible;
  a.float.position.set(pose.x,pose.y,pose.z);r.hook.position.copy(a.float.position);r.hookPos.copy(a.float.position);
  // Rod is a child of rodPivot; its local +Y end determines the line origin at every pose.
  a.group.updateMatrixWorld(true);const rod=a.rodPivot.children[0];rod.localToWorld(r.tip.set(.02,3,0));a.group.worldToLocal(r.tip);
  const attr=a.line.geometry.attributes.position;for(let j=0;j<13;j++){let u=j/12;attr.setXYZ(j,r.tip.x+(pose.x-r.tip.x)*u,r.tip.y+(pose.y-r.tip.y)*u-Math.sin(u*Math.PI)*(cycle?.07:.28),r.tip.z+(pose.z-r.tip.z)*u);}attr.needsUpdate=true;a.line.geometry.computeBoundingSphere();
  if(r.fish){r.fish.visible=visible&&pose.fish;r.fish.position.copy(a.float.position);r.fish.position.y-=.2;r.fish.rotation.set(0,-a.group.rotation.y,pose.phase==='display'?.12+pose.roll*.5:pose.roll);r.fish.children[0].rotation.y=Math.sin(t*22)*.15;const tail=r.fish.children[0].children[3];if(tail?.isGroup)tail.rotation.y=Math.sin(t*28)*.5;}
  if(cycle){if(pose.phase==='fight'&&Math.sin(age*4.55)>.98&&(!r.lastSplash||t-r.lastSplash>.5)){const p=a.group.localToWorld(a.float.position.clone().setY(.06));ripple(p.x,a.pos.y+.08,p.z);r.lastSplash=t;}if(age>=7.7&&!cycle.awarded){cycle.awarded=true;onLand(a.p.id,cycle.spec);}if(age>=CYCLE_SECONDS){game.endFishing(a.p.id,cycle.id);r.cycle=null;if(r.fish)r.fish.visible=false;}}
 }
 function update(t,dt){game.sweepFishing();for(const [id,cycle] of game.activeFishingCycles)if(rigs.get(id)?.cycle!==cycle)game.endFishing(id,cycle.id);for(const [id,r] of rigs)if(r.cycle&&(!r.a.group.parent||!game.players.some(p=>p.id===id)||game.activeFishingCycles.get(id)!==r.cycle))cancel(id);for(const c of currents){const u=(c.phase+t*(c.upper?.04:2.75/(RIVER_END+13)))%1,z=c.upper?-28+u*12:-13+u*(RIVER_END+13);const x=c.upper?c.lane*.85:rx(z)+c.lane;c.node.position.set(x,c.upper?6.27:.11,z);c.node.rotation.z=Math.sin(t+c.phase*20)*.12;}
 for(const d of falls)d.node.position.set(d.x,.1+(1-(d.phase+t*.6)%1)*5.8,-15.05);if(Math.floor(t*5)!==Math.floor((t-dt)*5))ripple(Math.sin(t*12)*2.4,.12,-13.6,.65);
 for(const w of wild){const u=(t+w.offset)%21,visible=u<2.1;w.node.visible=visible;if(!visible)continue;const k=u/2.1,z0=w.upper?-25: -9+(w.offset*3.5%(RIVER_END-15)),x0=w.upper?-1:rx(z0)-1;w.node.position.set(x0+k*2.4,(w.upper?6.28:.14)+Math.sin(k*Math.PI)*(1.3+w.spec.size*.35),z0+k*.65);w.node.rotation.set(0,0,Math.atan2(Math.cos(k*Math.PI)*2.5,2.4));w.node.children[0].rotation.y=Math.sin(t*19)*.22;if(k>.92&&!w.splashed){ripple(x0+2.4,w.upper?6.29:.13,z0+.65,1.3);w.splashed=true;}if(k<.1)w.splashed=false;}
 for(const r of ripples)if(r.on){r.age+=dt;const k=r.age/1.1;r.node.visible=k<1;r.node.scale.setScalar((1+k*3)*r.strength);r.node.material.opacity=(1-k)*.6;if(k>=1)r.on=false;}}
 return {start,cancel,reset,busy,updateActor,update,rigs,fishAsset};
}
