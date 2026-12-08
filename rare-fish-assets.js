import * as THREE from 'three';
import {RARE_FISH_ART} from './rare-fish.js';
// Same four animation slots as legacy fish: body, upper fins, lower fins, tail hinge.
export function createRareFishAsset(spec,{card}){
 const art=RARE_FISH_ART[spec.id];if(!art)return null;
 const root=new THREE.Group(),hinge=new THREE.Group(),upper=new THREE.Group(),lower=new THREE.Group(),tail=new THREE.Group();root.add(hinge);upper.name='fish-upper-fins';lower.name='fish-lower-fins';tail.name='fish-tail';tail.position.set(...art.tailAt,0);hinge.rotation.x=-.15;
 function cut(p){const mesh=card(p.pts,p.color,P=>{P.gradient(p.color,p.shade);P.felt(.22);for(const l of p.layers)P.layer(l.pts,l.color);P.rim();},{pxPerUnit:75,edgeWidth:.03});mesh.position.z=p.z;mesh.rotation.x=p.fold;mesh.userData.role=p.role;return mesh;}
 const body=art.parts.find(p=>p.role==='body');hinge.add(cut(body),upper,lower,tail);
 for(const p of art.parts){if(p===body)continue;const group=p.role==='dorsal'?upper:p.role==='lower'?lower:p.role==='tail'?tail:hinge;group.add(cut(p));}
 // Normalize total span while preserving each reference's body/fin proportions.
 const box=new THREE.Box3().setFromObject(hinge),span=box.max.x-box.min.x;root.scale.setScalar(spec.size*.75*2.25/span);root.name=spec.id;root.userData.spec=spec;root.userData.rareModel=true;root.userData.reference=spec.reference;root.userData.mouth=[0,0,0];return root;
}
