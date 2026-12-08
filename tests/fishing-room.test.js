import {successSave} from './fishing-fixtures.js';
import assert from 'node:assert/strict';
import {FishingGame,FISH} from '../game.js';import {isBigFish} from '../fishing-rules.js';import {CameraDirector} from '../camera-director.js';
const game=new FishingGame(successSave()),big=FISH.find(isBigFish),small=FISH.find(f=>!isBigFish(f)),rareSmall=FISH.find(f=>f.rarity!=='Phổ biến'&&!isBigFish(f));
const a=game.beginFishing(0,big,1);assert.ok(a);assert.equal(game.bigFishOwnerId,0);assert.equal(game.bigFishCycleId,a.id);assert.equal(game.beginFishing(1,big,1),null);assert.equal(game.beginFishing(2,big,1),null);
for(let i=0;i<1000;i++)assert.equal(isBigFish(game.rollFish()),false);
for(const id of [1,2]){const c=game.beginFishing(id,small,1);assert.ok(c);const before=game.players.find(p=>p.id===id).score;game.updateFishing(id,c.id,9);assert.equal(game.players.find(p=>p.id===id).score,before+small.points);game.endFishing(id,c.id);}
for(const mode of ['MANUAL','FOLLOW','OVERVIEW','AUTO']){const d=new CameraDirector();d.setMode(mode,0);assert.equal(game.bigFishOwnerId,0);}
assert.equal(game.endFishing(1,a.id),false);assert.equal(game.endFishing(0,a.id+1),false);assert.ok(game.bigFishLocked);game.endFishing(0,a.id);assert.equal(game.bigFishLocked,false);assert.ok(Array.from({length:1000},()=>game.rollFish()).some(isBigFish));
const next=game.beginFishing(1,big,10);assert.ok(next);game.cancelFishing(1,next.id);assert.ok(!game.bigFishLocked);const reset=game.beginFishing(0,big,11);game.resetFishing();const newer=game.beginFishing(0,big,0);assert.ok(newer.id>reset.id);assert.equal(game.endFishing(0,reset.id),false);assert.ok(game.bigFishLocked);game.players=game.players.filter(p=>p.id!==0);game.sweepFishing();assert.equal(game.bigFishLocked,false);
assert.equal(game.beginFishing(-1,big,12),null);assert.equal(game.bigFishLocked,false);
// New two-tier rolls stay independent of camera RNG.
const one=new FishingGame(successSave()),two=new FishingGame(successSave()),director=new CameraDirector();for(let i=0;i<1000;i++){director.tick(i,two.players);assert.equal(one.rollFish(),two.rollFish());}assert.equal(one.seed,two.seed);
// Small/rare-small events cannot directly enter the priority queue.
const d=new CameraDirector({SMALL_FISH_INTERVAL_MIN:30,SMALL_FISH_INTERVAL_MAX:30,IDLE_TOUR_INTERVAL_MIN:1000,IDLE_TOUR_INTERVAL_MAX:1000}),players=[{id:0},{id:1}],actors=new Map(players.map(p=>[p.id,{p,route:[],pos:{y:0},target:{y:0}}])),rigs=new Map(),ctx={actors,rigs};
for(let i=0;i<100;i++)assert.equal(d.request(i%2,'fish',i*.1),false);assert.equal(d.queue.length,0);
function cycles(t){for(const p of players){const a=actors.get(p.id);rigs.set(p.id,{a,phase:'bite',cycle:{at:t,id:t+p.id,spec:rareSmall}});}}
cycles(30);for(let t=0;t<30;t++)assert.equal(d.tick(t,players,ctx),null);const picked=d.tick(30,players,ctx);assert.equal(picked.kind,'fish');assert.equal(d.queue.length,0);const first=picked.id;for(const r of rigs.values())r.phase='recast';assert.equal(d.tick(38,players,ctx),null);for(let t=39;t<46;t++)assert.equal(d.tick(t,players,ctx),null);cycles(60);assert.notEqual(d.tick(60,players,ctx).id,first);
rigs.get(0).cycle={id:300,at:60,spec:big};rigs.get(0).phase='bite';d.request(0,'big-fish',60,{cycleId:300,cycleAt:60});assert.equal(d.shot.kind,'big-fish');d.request(1,'gift',61,{points:500});assert.equal(d.tick(61,players,ctx).id,0);rigs.get(0).phase='recast';assert.equal(d.tick(68,players,ctx).kind,'big-fish');
console.log('Passed single big-fish ownership, synchronous admission, weighted filtering, release/reset/orphans, RNG independence, small-fish cadence, overview hold and big priority.');
const retry=new CameraDirector({SMALL_FISH_INTERVAL_MIN:30,SMALL_FISH_INTERVAL_MAX:30,IDLE_TOUR_INTERVAL_MIN:1000,IDLE_TOUR_INTERVAL_MAX:1000});for(const r of rigs.values())r.cycle=null;assert.equal(retry.tick(30,players,ctx),null);cycles(40);assert.equal(retry.tick(40,players,ctx),null);assert.ok(retry.smallFish.nextAt>=70);assert.equal(retry.queue.length,0);
const randomIntervals=new CameraDirector();let base=0;const intervals=[];for(let i=0;i<100;i++){const value=randomIntervals.smallFish.nextAt-base;assert.ok(value>=12&&value<=20);intervals.push(value);base=randomIntervals.smallFish.nextAt;randomIntervals.smallFish.schedule(base);}assert.ok(new Set(intervals).size>90);
