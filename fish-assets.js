import {isBigFish} from './fishing-rules.js';
import {createRareFishAsset} from './rare-fish-assets.js';
import {buildFishPuppet} from './fish-puppet.js';
export function createFishAssetFactory({card,ellipse}){
 const templates=new Map();
 return function fishAsset(spec){
  if(templates.has(spec))return templates.get(spec).clone(true);
  const rare=createRareFishAsset(spec,{card});if(rare){templates.set(spec,rare);return rare.clone(true);}
  const big=isBigFish(spec),c=spec.color,finColor=big?'#cb9b4f':'#ce9c91';
  const parts=[{role:'body',color:c,pts:[[0,0],[-.18,.2],[-.55,.42],[-1.02,.4],[-1.45,.12],[-1.47,-.12],[-1,-.36],[-.5,-.32],[-.12,-.13]],paint:P=>{P.gradient(c,'#283e4b');P.layer([[-.15,-.08],[-.6,-.22],[-1.32,-.08],[-1,-.31],[-.5,-.3]],'#d9d1a6');P.layer(g=>{for(let row=0;row<3;row++)for(let j=0;j<5;j++){g.fillStyle=(row+j)%2?'#c5b574':'#809d99';g.beginPath();g.ellipse(-.4-j*.18,-.13+row*.14,.075,.065,0,0,Math.PI);g.fill();}});P.rim();}},
   {role:'dorsal',color:finColor,shade:c,z:-.07,pts:[[-.5,.29],[-.65,.7],[-.83,.44],[-1.2,.65],[-1.25,.22]]},
   {role:'lower',color:finColor,shade:c,z:.09,pts:[[-.4,-.09],[-.6,-.48],[-.82,-.21]]},
   {role:'lower',color:finColor,shade:c,z:.04,pts:[[-.9,-.22],[-1.13,-.54],[-1.28,-.18]]},
   {role:'tail',color:finColor,shade:c,pts:[[0,0],[-.6,.45],[-.48,0],[-.6,-.4]],layers:[{pts:[[0,0],[-.55,.36],[-.27,0]],color:'#dbc48a'}]},
   {role:'mouth',color:'#6e5546',shade:'#33444a',z:.09,pts:[[0,0],[-.06,.025],[-.22,-.035],[-.12,-.07],[-.01,-.04]]},
   {role:'eye',color:'#f0d49a',shade:'#dec489',z:.16,pts:ellipse(-.17,.09,.09,.09)},
   {role:'eye',color:'#243c43',shade:'#243c43',z:.19,pts:ellipse(-.15,.09,.045,.055)}];
  if(big)parts.push({role:'detail',color:'#d5bc7b',shade:c,z:.1,pts:[[-.4,.2],[-.7,.45],[-1,.4],[-1.25,.15]]});
  const g=buildFishPuppet({spec,parts,tailAt:[-1.4,0],card});g.scale.setScalar(spec.size*.75);templates.set(spec,g);return g.clone(true);
 };
}
