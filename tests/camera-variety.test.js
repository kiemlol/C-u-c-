import assert from 'node:assert/strict';
import {OverviewRoam} from '../camera-overview-roam.js';
import {RiverOverviewPath} from '../camera-overview-path.js';
import {CameraDirector} from '../camera-director.js';
import {WideViewProjection} from '../camera-wide-view.js';
import {CameraMotion} from '../camera-motion.js';
import {FishingGame} from '../game.js';
const players=Array.from({length:24},(_,id)=>({id})),actors=new Map(players.map(p=>[p.id,{p,route:[],pos:{x:0,y:0,z:p.id*6},target:{y:0}}]));
const roam=new OverviewRoam(),seen=new Set();let z=0,previous=null;
for(let i=0;i<100;i++){const visit=roam.tick(1,actors,{force:true,fromZ:z,low:0,high:138});assert.ok(visit);assert.ok(Math.abs(visit.z-z)>12);assert.notEqual(visit.id,previous);assert.ok(visit.z>=0&&visit.z<=138);seen.add(visit.id);previous=visit.id;z=visit.z;}assert.ok(seen.size>=20);
const clock=roam.elapsed,serial=roam.serial;for(let i=0;i<100;i++)assert.equal(roam.tick(1,actors,{allowed:false}),null);assert.equal(roam.elapsed,clock);assert.equal(roam.serial,serial);
assert.equal(new OverviewRoam().tick(30,new Map([[0,{p:{id:0},route:[],pos:{z:1}}]]),{fromZ:0}),null);roam.reset();assert.equal(roam.serial,0);assert.equal(roam.visits.size,0);
const path=new RiverOverviewPath();path.update(0,0,138,24);path.relocate(110,2.8);const at=path.center;path.update(1/60,0,138,24);assert.equal(path.center,at);path.update(1,0,138,24,false);assert.ok(path.arrivalHold>2);
// The target changes quickly, but the physical camera keeps its existing spring state and wide lens.
const motion=new CameraMotion(0,2,0,110),goal={x:0,y:2,z:0,distance:110,yaw:0,pitch:49*Math.PI/180,fov:28,transitionDuration:1.2};for(let i=0;i<300;i++)motion.update(goal,1/60);goal.z=25;motion.update(goal,1/60);const velocity=motion.z.velocity;goal.z=120;motion.update(goal,1/60);assert.notEqual(motion.z.velocity,0);assert.ok(Math.abs(motion.z.velocity-velocity)<=900/60+1e-6);let last=motion.position[2].value;for(let i=0;i<180;i++){motion.update(goal,1/60);assert.ok(Math.abs(motion.position[2].value-last)<=260/60+.01);assert.ok(Math.abs(motion.distance.value-110)<1e-6);assert.ok(Math.abs(motion.fov.value-28)<.01);last=motion.position[2].value;}assert.ok(Math.abs(motion.z.value-120)<1);
const rigs=new Map(),ctx={actors,rigs};function fresh(id,t){rigs.set(id,{a:actors.get(id),phase:'bite',cycle:{id:id+t*100,at:t,spec:{size:1}}});}
const d=new CameraDirector({FISH_CHAIN_CHANCE:1,FISH_CHAIN_MAX:1});fresh(0,10);d.smallFish.nextAt=10;assert.equal(d.tick(10,players,ctx).id,0);rigs.get(0).phase='display';fresh(1,16);assert.equal(d.tick(16,players,ctx).id,0,'Do not leave a still-valid showcase');rigs.get(0).phase='recast';fresh(1,17.5);const chain=d.tick(17.8,players,ctx);assert.equal(chain.id,1);assert.equal(chain.chainDepth,1);assert.equal(d.overviewMove,null);assert.equal(d.flowStats.chains,1);
rigs.get(1).phase='recast';fresh(2,25.2);assert.equal(d.tick(25.5,players,ctx),null);assert.equal(d.overviewMove.fromId,1);assert.equal(d.overviewMove.serial,1);assert.ok(d.overviewHoldUntil>=33.5&&d.overviewHoldUntil<=37.5);
const cut=new CameraDirector({FISH_CHAIN_CHANCE:0});fresh(0,10);cut.smallFish.nextAt=10;assert.equal(cut.tick(10,players,ctx).id,0);rigs.get(0).phase='recast';fresh(1,17.5);assert.equal(cut.tick(17.8,players,ctx),null);assert.equal(cut.overviewMove.fromId,0);cut.setMode('MANUAL');assert.equal(cut.tick(30,players,ctx),null);
const one=new FishingGame(),two=new FishingGame();for(let i=0;i<500;i++){roam.tick(1,actors,{force:true,fromZ:i%130});assert.equal(one.rollFish(),two.rollFish());}
console.log('Passed wide-region randomness, paused/manual ownership, held lens and spring continuity, direct fish chains, protected showcase, chain cap and gameplay RNG independence.');

// Verify physical range, not merely the zoom spring's nominal distance.
const w=new WideViewProjection(),m=new CameraMotion(0,2,0,110),g={x:0,y:2,z:0,distance:110,yaw:0,pitch:49*Math.PI/180,fov:28,transitionDuration:1.2};for(let i=0;i<300;i++)m.update(g,1/60);
const target={x:m.x.value,y:m.y.value,z:m.z.value,set(x,y,z){this.x=x;this.y=y;this.z=z;}},position={x:m.position[0].value,y:m.position[1].value,z:m.position[2].value};const range=w.begin(position,target,m);g.z=120;
for(let i=0;i<180;i++){w.prepare(m,true);m.update(g,1/60);position.x=m.position[0].value;position.y=m.position[1].value;position.z=m.position[2].value;target.set(m.x.value,m.y.value,m.z.value);w.apply(target,position,m,1/60);assert.ok(Math.abs(Math.hypot(position.x-target.x,position.y-target.y,position.z-target.z)-range)<1e-9);}
const visible={...w.look},visibleVelocity={...w.velocity};w.prepare(m,false);for(const k of ['x','y','z']){assert.equal(m[k].value,visible[k]);assert.equal(m[k].velocity,visibleVelocity[k]);}assert.equal(w.active,false);w.reset();assert.equal(w.initialized,false);console.log('Passed physical no-zoom range and continuous look-at handoff.');
