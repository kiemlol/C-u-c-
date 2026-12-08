import {isBigFish,rarityKey,allowsFishingFailure} from './fishing-rules.js';
export const OUTCOMES={SUCCESS:'SUCCESS',MISSED:'MISSED',LINE_BREAK:'LINE_BREAK'};
export function fishingOdds(fish,rod){if(!allowsFishingFailure(fish))return {missed:0,lineBreak:0,success:1,unconditionalBreak:0};const key=rarityKey(fish),missed=rod.missed[key]/100,lineBreak=Math.max(rod.lineBreak[key],isBigFish(fish)?rod.lineBreak.large:0)/100;return {missed,lineBreak,success:(1-missed)*(1-lineBreak),unconditionalBreak:(1-missed)*lineBreak};}
export function rollFishingOutcome(fish,rod,random){const odds=fishingOdds(fish,rod);let outcome=OUTCOMES.SUCCESS,failureAt=null,duration=9,resolveAt=7.7;
 if(random()<odds.missed){outcome=OUTCOMES.MISSED;failureAt=.8;duration=2.8;resolveAt=failureAt;}
 else if(random()<odds.lineBreak){outcome=OUTCOMES.LINE_BREAK;failureAt=1.7+random()*2.6;duration=failureAt+2.2;resolveAt=failureAt;}
 return {outcome,failureAt,duration,resolveAt,odds};}
