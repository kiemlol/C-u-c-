// Ten minutes of fixed-step room logic; uses production admission, RNG, poses and director.
import assert from 'node:assert/strict';import fs from 'node:fs';import {FishingGame} from '../game.js';import {isBigFish} from '../fishing-rules.js';import {CameraDirector} from '../camera-director.js';import {fishingPose,CYCLE_SECONDS} from '../fishing-cycle.js';
const game=new FishingGame();while(game.players.length<24)game.addPlayer('Khách '+game.players.length);const d=new CameraDirector(),actors=new Map(),rigs=new Map();
for(const p of game.players){const a={p,route:[],pos:{y:p.upper?6.3:0,z:-8+Math.floor(p.id/2)*6.4},target:{y:p.upper?6.3:0}};actors.set(p.id,a);rigs.set(p.id,{a,phase:'idle',cycle:null});}
const ctx={actors,rigs},dt=1/60,stats={simulatedSeconds:600,players:24,overviewSeconds:0,smallFishShots:0,bigFishShots:0,tourShots:0,sceneChanges:0,maxConcurrentBigFish:0,totalCatches:0,bigCycles:0,smallCycles:0,failedAttempts:0};let clock=0,lastKey='OVERVIEW';
for(let step=0;step<600*60;step++){const t=step*dt;clock+=dt;
 if(clock>7){clock=0;const p=game.players[Math.floor(game.random()*game.players.length)],a=actors.get(p.id),r=rigs.get(p.id),spec=game.rollFish();const cycle=!a.route.length&&!r.cycle?game.beginFishing(p.id,spec,t):null;if(cycle){r.cycle=cycle;r.phase='bite';cycle.onEnd=()=>{if(r.cycle===cycle)r.cycle=null;};if(isBigFish(spec)){stats.bigCycles++;d.request(p.id,'big-fish',t,{cycleAt:t,cycleId:cycle.id});}else stats.smallCycles++;}else stats.failedAttempts++;}
 for(const [id,r] of rigs){const a=r.a;if(a.route.length&&t>=a.arrival){a.route=[];a.pos.y=a.target.y;d.request(id,'promotion',t);}if(a.route.length&&t>a.arrival-3)a.pos.y=a.target.y;
  if(r.cycle){const c=r.cycle,age=t-c.at;r.phase=fishingPose(age,id*.3).phase;
   if(age>=7.7&&!c.awarded){c.awarded=true;const previous=new Map(game.players.map(p=>[p.id,p.upper]));game.landFish(id,c.spec);stats.totalCatches++;for(const p of game.players)if(previous.get(p.id)!==p.upper){const moving=actors.get(p.id);moving.target.y=p.upper?6.3:0;moving.route=[1];moving.arrival=t+1.3+8+Math.abs(moving.pos.z+10)/3.2;if(p.upper)d.request(p.id,'promotion',t);}}
   if(age>=CYCLE_SECONDS){game.endFishing(id,c.id);r.phase='idle';}}
 }
 const active=[...game.activeFishingCycles.values()].filter(c=>isBigFish(c.spec)).length;assert.ok(active<=1);stats.maxConcurrentBigFish=Math.max(stats.maxConcurrentBigFish,active);
 const shot=d.tick(t,game.players,ctx),key=shot?`${shot.kind}:${shot.id}:${shot.started}`:'OVERVIEW';if(!shot)stats.overviewSeconds+=dt;if(key!==lastKey){stats.sceneChanges++;if(shot?.kind==='fish')stats.smallFishShots++;if(shot?.kind==='big-fish')stats.bigFishShots++;if(shot?.kind==='tour')stats.tourShots++;lastKey=key;}
}
stats.overviewSeconds=Number(stats.overviewSeconds.toFixed(2));stats.overviewPercent=Number((stats.overviewSeconds/6).toFixed(2));stats.sceneChangesPerMinute=stats.sceneChanges/10;assert.equal(stats.maxConcurrentBigFish,1);assert.ok(stats.overviewPercent>60);assert.ok(stats.smallFishShots<=20);fs.mkdirSync('frames',{recursive:true});fs.writeFileSync('frames/room-simulation.json',JSON.stringify(stats,null,2));console.log(JSON.stringify(stats,null,2));
