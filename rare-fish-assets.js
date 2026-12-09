import * as THREE from 'three';
import {RARE_FISH_ART} from './rare-fish.js';
import {buildFishPuppet} from './fish-puppet.js';
export function createRareFishAsset(spec,{card}){
 const art=RARE_FISH_ART[spec.id];if(!art)return null;
 const root=buildFishPuppet({spec,parts:art.parts,tailAt:art.tailAt,card}),box=new THREE.Box3().setFromObject(root),span=box.max.x-box.min.x;
 root.scale.setScalar(spec.size*.75*2.25/span);root.userData.rareModel=true;root.userData.reference=spec.reference;return root;
}
