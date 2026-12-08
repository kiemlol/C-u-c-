import * as THREE from 'three';
import {isBigFish} from './fishing-rules.js';
import {createRareFishAsset} from './rare-fish-assets.js';
export function createFishAssetFactory({card,ellipse}){
 const templates=new Map();
 return function fishAsset(spec){
  if(templates.has(spec))return templates.get(spec).clone(true);
  const rare=createRareFishAsset(spec,{card});if(rare){templates.set(spec,rare);return rare.clone(true);}
  const big=isBigFish(spec),c=spec.color,g=new THREE.Group(),hinge=new THREE.Group();g.add(hinge);
  const outline=[[0,0],[-.18,.2],[-.55,.42],[-1.02,.4],[-1.45,.12],[-1.47,-.12],[-1,-.36],[-.5,-.32],[-.12,-.13]];
  const body=card(outline,c,P=>{P.gradient(c,'#283e4b');P.layer([[-.15,-.08],[-.6,-.22],[-1.32,-.08],[-1,-.31],[-.5,-.3]],'#d9d1a6');P.layer(g=>{for(let row=0;row<3;row++)for(let j=0;j<5;j++){g.fillStyle=(row+j)%2?'#c5b574':'#809d99';g.beginPath();g.ellipse(-.4-j*.18,-.13+row*.14,.075,.065,0,0,Math.PI);g.fill();}});if(big)P.layer([[-.38,.25],[-.6,.32],[-.53,-.1],[-.4,-.17]],'#314952');P.layer(ellipse(-.17,.09,.09,.09),'#f0d49a');P.layer(ellipse(-.15,.09,.045,.055),'#243c43');P.rim();});hinge.add(body);
  const finColor=big?'#cb9b4f':'#ce9c91';const dorsal=card([[-.5,.29],[-.65,.7],[-.83,.44],[-1.2,.65],[-1.25,.22]],finColor);dorsal.position.z=-.09;hinge.add(dorsal);
  const lower=card([[-.65,-.17],[-.9,-.65],[-1.1,-.28]],finColor);lower.position.z=.09;hinge.add(lower);
  const tailPivot=new THREE.Group();tailPivot.position.x=-1.4;
  tailPivot.add(card([[0,0],[-.6,.45],[-.48,0],[-.6,-.4]],finColor,P=>{P.gradient(finColor,c);P.layer([[0,0],[-.55,.36],[-.27,0]],'#dbc48a');P.rim();}));hinge.add(tailPivot);
  if(big){const armor=card([[-.4,.2],[-.7,.45],[-1,.4],[-1.25,.15]],'#d5bc7b');armor.rotation.x=.45;armor.position.z=.1;hinge.add(armor);}
  g.scale.setScalar(spec.size*.75);g.userData.spec=spec;templates.set(spec,g);return g.clone(true);
 };
}
