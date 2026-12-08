import {successSave} from './fishing-fixtures.js';
import assert from 'node:assert/strict';
import {fishingPose,CYCLE_SECONDS} from '../fishing-cycle.js';
import {FishingGame,FISH} from '../game.js';
assert.equal(CYCLE_SECONDS,9);assert.equal(fishingPose(.3).phase,'bite');assert.equal(fishingPose(2).phase,'fight');assert.equal(fishingPose(5).phase,'hoist');assert.equal(fishingPose(6).phase,'display');assert.equal(fishingPose(8).phase,'recast');assert.equal(fishingPose(9).phase,'idle');
const fight=Array.from({length:350},(_,i)=>fishingPose(1+i*.01));assert.ok(Math.max(...fight.map(p=>p.x))>1);assert.ok(Math.min(...fight.map(p=>p.x))<.2);assert.ok(Math.max(...fight.map(p=>p.z))>3.6);assert.ok(Math.min(...fight.map(p=>p.z))<3);assert.ok(fight.some(p=>p.y>1)&&fight.some(p=>!p.fish));
for(let t=0;t<9;t+=.01){const a=fishingPose(t),b=fishingPose(t+.001);assert.ok(Math.abs(a.x-b.x)<.04);assert.ok(Math.abs(a.y-b.y)<.3);assert.ok(Math.abs(a.z-b.z)<.04);}
const game=new FishingGame(successSave()),me=game.join('Mây'),fish=game.rollFish();assert.equal(me.score,0);const c=game.beginFishing(me.id,fish,0);game.updateFishing(me.id,c.id,7.7);assert.equal(me.score,fish.points);assert.equal(FISH.length,24);assert.ok(FISH.some(f=>f.size<1)&&FISH.some(f=>f.size>2));console.log('Passed cycle phases, 2s display, continuous hook motion, directional pulls, jumping/diving and deferred scoring.');
