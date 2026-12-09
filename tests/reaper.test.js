import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FishingGame,FISH} from '../game.js';
import {RODS} from '../fishing-rods.js';
import {normalizeAppearance,validateAppearance} from '../appearance.js';
import {createAnglerModel} from '../angler.js';
import {createRodAssetFactory} from '../rod-assets.js';
import {fishingPose} from '../fishing-cycle.js';
import {successSave} from './fishing-fixtures.js';
assert.deepEqual(normalizeAppearance({}),{skinId:'classic',rodSkinId:'classic'});
assert.deepEqual(normalizeAppearance({skinId:'bad',rodSkinId:'bad'}),{skinId:'classic',rodSkinId:'classic'});
for(const bad of [null,[],3,{skinId:'bad'},{rodSkinId:'bad'}])assert.throws(()=>validateAppearance(bad));
const g=new FishingGame(successSave()),p=g.players[0],score=p.score,xp=p.fishingXP;
assert.equal(g.equipAppearance(p.id,{skinId:'blood-reaper',rodSkinId:'blood-scythe'}),'equipped');
const c=g.beginFishing(p.id,FISH[0],0);assert.ok(c);assert.equal(c.skinSnapshot,'blood-reaper');assert.equal(c.rodSkinSnapshot,'blood-scythe');assert.equal(c.rodSnapshot.id,'bamboo');
assert.equal(g.equipAppearance(p.id,{skinId:'classic',rodSkinId:'classic'}),'pending');assert.equal(p.skinId,'blood-reaper');assert.equal(c.rodSkinSnapshot,'blood-scythe');
g.updateFishing(p.id,c.id,9);assert.equal(p.skinId,'classic');assert.equal(p.rodSkinId,'classic');assert.equal(p.fishingXP,xp+FISH[0].points);assert.equal(p.score,score+FISH[0].points);
g.equipAppearance(p.id,{skinId:'blood-reaper',rodSkinId:'blood-scythe'});
const restored=new FishingGame(JSON.parse(JSON.stringify(g.serialize()))).players[0];assert.equal(restored.skinId,p.skinId);assert.equal(restored.rodSkinId,p.rodSkinId);
const cancelled=g.beginFishing(p.id,FISH[0],10);g.equipAppearance(p.id,{skinId:'classic'});g.cancelFishing(p.id,cancelled.id);assert.equal(p.skinId,'classic');assert.equal(p.fishingXP,xp+FISH[0].points);
const aGame=new FishingGame(successSave()),bGame=new FishingGame(successSave());bGame.equipAppearance(0,{skinId:'blood-reaper',rodSkinId:'blood-scythe'});for(let i=0;i<100;i++)assert.deepEqual(aGame.rollFish(),bGame.rollFish());assert.equal(RODS.length,4);
const card=(pts,color)=>new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)))),new THREE.MeshBasicMaterial({color})),ellipse=(x,y,rx,ry)=>Array.from({length:20},(_,i)=>[x+Math.cos(i/20*Math.PI*2)*rx,y+Math.sin(i/20*Math.PI*2)*ry]),rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],factory=createRodAssetFactory({card,ellipse,rect}),v=new THREE.Vector3(),w=new THREE.Vector3();
for(const rod of RODS){const a=factory(rod.id,'blood-scythe'),b=factory(rod.id,'blood-scythe');assert.equal(a.id,rod.id);assert.notEqual(a.tip,b.tip);assert.equal(a.group.children[0].geometry,b.group.children[0].geometry);assert.equal(a.framingAnchors.length,4);assert.deepEqual(a.tip.position.toArray(),[1.3,-2.02,0]);const rest=b.tip.getWorldPosition(v).clone();a.setFlex(.3);assert.ok(a.tip.getWorldPosition(w).distanceTo(rest)>.05);assert.ok(b.tip.getWorldPosition(w).distanceTo(rest)<1e-9);a.animateFX(.01);b.animateFX(.15);const visible=asset=>asset.group.getObjectByName('scythe-lightning').children.map(o=>o.visible);assert.notDeepEqual(visible(a),visible(b));const state=visible(a);a.animateFX(.01);assert.deepEqual(visible(a),state);}
for(const yaw of [-1.12,1.12]){const a=createAnglerModel({p:{id:2,skinId:'blood-reaper',rodSkinId:'blood-scythe'},card,ellipse,rect});a.group.rotation.y=yaw;for(const spec of [FISH[0],FISH[5]])for(const outcome of ['SUCCESS','MISSED','LINE_BREAK']){const cycle={spec,outcome,failureAt:outcome==='MISSED'?.8:2.3,duration:outcome==='SUCCESS'?9:outcome==='MISSED'?2.8:4.5};for(let age=0;age<cycle.duration;age+=1/30){const pose=fishingPose(age,.6,cycle);a.animate(age,pose.phase,false,yaw);a.poseRod(pose,age);a.rodMount.current.setFlex(pose.rodFlex||0);a.group.updateMatrixWorld(true);a.rodPivot.getWorldPosition(v);a.hands[1].getWorldPosition(w);assert.ok(v.distanceTo(w)<1e-6,`main grip ${age}`);a.rodPivot.localToWorld(v.set(0,.25,0));a.hands[0].getWorldPosition(w);assert.ok(v.distanceTo(w)<1e-6,`support grip ${age}`);}}
const stable={group:a.group,body:a.body,line:a.line,float:a.float,pivot:a.rodPivot};for(const id of ['classic','blood-reaper']){a.setSkin(id,1);a.animate(1,'idle',false,yaw);assert.equal(a.skinId,id);assert.equal(a.group,stable.group);assert.equal(a.body,stable.body);assert.equal(a.line,stable.line);assert.equal(a.float,stable.float);assert.equal(a.rodPivot,stable.pivot);assert.equal(a.rodPivot.parent,a.chest);assert.equal(a.puppet.userData.skinId||'classic',id);}}
console.log('Passed reaper cosmetic migration, validation, deferred swap/cancel/persistence, unchanged stats/RNG, four-tier scythe, shared assets, independent deterministic lightning, blade-tip anchors and both hand grips for success/failure on both banks.');
