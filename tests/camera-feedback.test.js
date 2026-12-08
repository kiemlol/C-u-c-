import assert from 'node:assert/strict';
import {SmallFishScheduler,CAMERA_CADENCE} from '../camera-small-fish.js';
import {CameraDirector} from '../camera-director.js';
import {FishingGame,FISH} from '../game.js';
import {BotFishingScheduler} from '../bot-fishing.js';
const players=Array.from({length:12},(_,id)=>({id})),actors=new Map(players.map(p=>[p.id,{p,route:[]}])),rigs=new Map(),ctx={actors,rigs};
const selector=new SmallFishScheduler({...CAMERA_CADENCE,SMALL_FISH_INTERVAL_MIN:12,SMALL_FISH_INTERVAL_MAX:12}),counts=new Map();let previous=null;
for(let n=1;n<=120;n++){const t=n*12;for(const p of players)rigs.set(p.id,{a:actors.get(p.id),phase:p.id%2?'fight':'bite',cycle:{id:n*100+p.id,at:t-.5,spec:{size:1}}});const shot=selector.poll(t,ctx,players,true);assert.ok(shot);assert.notEqual(shot.id,previous);counts.set(shot.id,(counts.get(shot.id)||0)+1);previous=shot.id;}
assert.equal(counts.size,12);assert.ok(Math.max(...counts.values())-Math.min(...counts.values())<=2);
const stale=new SmallFishScheduler(CAMERA_CADENCE);for(const r of rigs.values())r.cycle.at=0;assert.equal(stale.poll(100,ctx,players,true),null);
const d=new CameraDirector();for(const r of rigs.values()){r.phase='idle';r.cycle=null;}for(let t=0;t<300;t++)assert.equal(d.tick(t,players,ctx),null);assert.equal(d.request(0,'tour',301),false);assert.equal(d.queue.length,0);d.setMode('FOLLOW',3);assert.equal(d.tick(302,players,ctx).id,3);d.setMode('MANUAL');assert.equal(d.tick(303,players,ctx),null);
const one=new FishingGame(),two=new FishingGame(),allowed=FISH.filter(f=>f.size<1.9);for(let i=0;i<1000;i++){let r=two.random()*allowed.reduce((sum,f)=>sum+f.weight,0),expected=allowed.at(-1);for(const f of allowed){r-=f.weight;if(r<0){expected=f;break;}}assert.equal(one.rollFish({smallOnly:true}),expected);}
// Bot scheduling excludes the self-player, idle walkers and busy rigs. Camera RNG never enters it.
const game={players,me:0,paused:false},botCtx={actors,busy:()=>false},bots=new BotFishingScheduler(),starts=[];
actors.get(1).route=[1];for(let t=0;t<120;t+=.1)bots.update(t,game,botCtx,(id,smallOnly)=>{starts.push({id,t,smallOnly});return true;});assert.ok(starts.length>40);assert.ok(starts.every(s=>s.id!==0&&s.id!==1));assert.equal(new Set(starts.map(s=>s.id)).size,10);const full=starts.filter(s=>!s.smallOnly);for(let i=1;i<full.length;i++)assert.ok(full[i].t-full[i-1].t>=7-1e-6);
const snapshot=starts.length;game.paused=true;bots.update(200,game,botCtx,()=>{throw Error('Paused scheduler started fishing')});assert.equal(starts.length,snapshot);bots.reset();assert.equal(bots.starts.size,0);assert.equal(bots.nextFull,7);
console.log('Passed random small-fish coverage across 12 players, no empty Auto tours, weighted extra-small catches and fair bot scheduling.');
