import {successSave} from './fishing-fixtures.js';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FISH,FishingGame} from '../game.js';
import {isBigFish} from '../fishing-rules.js';
import {RARE_FISH,RARE_FISH_ART,rareFishIllustration} from '../rare-fish.js';
import {createFishAssetFactory} from '../fish-assets.js';
import {fishPuppetFor} from '../fish-puppet.js';
import {validateOutline} from '../vendor/lib/paperkit-2d.js';
assert.equal(FISH.length,24);assert.equal(RARE_FISH.length,12);assert.deepEqual(FISH.slice(0,12).map(f=>f.name),['Cá diếc','Cá chép','Cá rô','Cá hồi','Cá koi','Cá rồng','Cá bảy màu','Cá trê','Cá lóc hoàng đế','Cá tầm bạch kim','Cá hải tượng đỏ','Long ngư hắc kim']);assert.deepEqual(FISH.slice(0,12).map(f=>f.points),[45,80,60,140,220,400,35,180,320,550,800,1200]);assert.equal(new Set(RARE_FISH.map(f=>f.id)).size,12);
const old=new FishingGame(successSave());old.players[0].catches=[0,5,11];const restored=new FishingGame(old.serialize());assert.deepEqual(restored.players[0].catches.map(i=>FISH[i].name),['Cá diếc','Cá rồng','Long ngư hắc kim']);
const card=(pts,color)=>{const shape=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));return new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color}));};const ellipse=(x,y,rx,ry,n=24)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*rx,y+Math.sin(i/n*Math.PI*2)*ry]);const asset=createFishAssetFactory({card,ellipse});
const identities=new Set();
// Each rare species has a positive slot in its rarity tier, preserving its original within-tier weight.
for(const f of RARE_FISH){const g=new FishingGame(successSave());let seen=false;for(let i=0;i<100000&&!seen;i++)seen=g.rollFish()===f;assert.ok(seen,f.id);}
for(const spec of RARE_FISH){assert.ok(isBigFish(spec));assert.ok(spec.weight>0&&spec.weight<=.25);const art=RARE_FISH_ART[spec.id];identities.add(JSON.stringify(art.parts.map(p=>[p.role,p.pts])));assert.equal(art.reference,spec.reference);for(const p of art.parts)assert.ok(validateOutline(p.pts).ok,`${spec.id} ${p.role}`);
 const a=asset(spec),b=asset(spec),rig=fishPuppetFor(a);assert.equal(rig.tail.name,'fish-tail');assert.ok(rig.head.isGroup&&rig.body.isGroup&&rig.fins.length>=2);rig.tail.rotation.y=.5;assert.ok(Math.abs(fishPuppetFor(b).tail.rotation.y)<1e-12);assert.ok(a.userData.rareModel);assert.ok(a.localToWorld(new THREE.Vector3()).length()<1e-8);const box=new THREE.Box3().setFromObject(b);assert.ok(Math.abs(box.max.x-box.min.x-spec.size*.75*2.25)<1e-5);assert.ok(box.max.y>box.min.y);
 const svg=rareFishIllustration(spec);assert.ok(svg.includes(spec.name)&&svg.includes('clipPath'));assert.ok(!svg.includes('<image')&&!svg.includes('http'));
 const game=new FishingGame(successSave()),cycle=game.beginFishing(0,spec,0);assert.ok(cycle);assert.equal(game.beginFishing(1,RARE_FISH[0],0),null);for(let i=0;i<30;i++)assert.equal(isBigFish(game.rollFish()),false);game.updateFishing(0,cycle.id,7.7);assert.equal(game.players.find(p=>p.id===0).catches.at(-1),FISH.indexOf(spec));game.cancelFishing(0,cycle.id);assert.equal(game.bigFishLocked,false);
}
assert.ok(identities.size>=10,'The two reference palette-variant pairs may share an anatomy; others must differ');assert.ok(RARE_FISH.reduce((n,f)=>n+f.weight,0)<2);assert.equal(rareFishIllustration(FISH[0]),null);console.log('Passed 12 reference species, valid cut outlines, distinct anatomy, animated clone isolation, hook origin, normalized bounds, notebook art, legacy save IDs, weighted availability and global big-fish lock.');
