import {isBigFish} from './fishing-rules.js';
import {bigFishMotion,bigFishFailureMotion} from './fishing-tug.js';
// Continuous, deterministic poses. Hook is also the fish's mouth attachment point.
export const CYCLE_SECONDS=9;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
function successPose(age,seed=0){
 const idle={phase:'idle',x:.6,y:.13,z:3.35,pull:0,fish:false,roll:0};
 if(age<0||age>=9)return idle;
 if(age<1){const k=smooth(age);return {...idle,phase:'bite',y:.13-.23*k+Math.sin(age*24)*.06,pull:.1*k};}
 if(age<4.5){const u=(age-1)/3.5,envelope=Math.sin(u*Math.PI);const jump=Math.max(0,Math.sin((age-1)*Math.PI*1.45));return {phase:'fight',x:.6+Math.sin(u*9+seed)*1.15*envelope,y:-.25+jump*1.5,z:3.35+Math.sin(u*7)*1.1*envelope,pull:.1+.25*envelope,fish:jump>.13,roll:Math.sin(age*13)*.18};}
 if(age<5.7){const k=smooth((age-4.5)/1.2);return {phase:'hoist',x:.6,y:-.25+2.55*k,z:3.35-1.25*k,pull:.1+.95*k,fish:k>.07,roll:Math.sin((age-4.5)*Math.PI/1.2)*Math.sin(age*18)*.2};}
 if(age<7.7)return {phase:'display',x:.6+Math.sin((age-5.7)*9)*Math.sin((age-5.7)*Math.PI/2)*.06,y:2.3+Math.sin((age-5.7)*14)*Math.sin((age-5.7)*Math.PI/2)*.06,z:2.1,pull:1.05,fish:true,roll:Math.sin((age-5.7)*22)*.27};
 const k=smooth((age-7.7)/1.3);return {phase:'recast',x:.6,y:2.3-2.17*k,z:2.1+1.25*k,pull:1.05*(1-k),fish:false,roll:0};
}

// Failure plans are fixed at admission. These poses consume no random numbers.
function plannedSuccessPose(age,seed,cycle){const p=successPose(age,seed);return isBigFish(cycle?.spec)?bigFishMotion(age,seed,p):p;}
export function fishingPose(age,seed=0,cycle=null){
 if(!cycle||cycle.outcome==='SUCCESS')return plannedSuccessPose(age,seed,cycle);
 const idle=successPose(-1,seed),end=cycle.duration;
 if(age<0||age>=end)return idle;
 if(age<cycle.failureAt)return plannedSuccessPose(age,seed,cycle);
 if(cycle.outcome==='MISSED'){
  if(age<1.55){const k=smooth((age-cycle.failureAt)/.75),p={...idle,phase:'missed',y:-.1+1.55*k,z:3.35-.6*k,pull:.18+.7*k,fish:false};return isBigFish(cycle.spec)?bigFishFailureMotion(age,cycle,p,plannedSuccessPose(cycle.failureAt,seed,cycle)):p;}
  const k=smooth((age-1.55)/(end-1.55));const p={...idle,phase:'recovery',y:1.45-1.32*k,z:2.75+.6*k,pull:.88*(1-k),fish:false};return isBigFish(cycle.spec)?bigFishFailureMotion(age,cycle,p,plannedSuccessPose(cycle.failureAt,seed,cycle)):p;
 }
 const u=age-cycle.failureAt,start=plannedSuccessPose(cycle.failureAt,seed,cycle),escape=Math.min(1,u/1.05),k=smooth(escape),recover=smooth((u-1.05)/1.15);
 const p={...idle,phase:u<.24?'line_break':u<1.05?'escape':'recovery',pull:u<.24?start.pull*(1-smooth(u/.24)):.12*(1-recover),fish:u<1.05,detached:true,lineIntact:u>=1.2,hookVisible:u>=1.05,floatVisible:u>=1.05,escapeX:start.x+(Math.sin(seed)>=0?1:-1)*2.3*k,escapeY:start.y+.7*Math.sin(escape*Math.PI)-(start.y+.9)*k,escapeZ:start.z+2.1*k,roll:start.roll-.5*k};return isBigFish(cycle.spec)?bigFishFailureMotion(age,cycle,p,start):p;
}
export const fishingCyclePhase=(cycle,age)=>fishingPose(age,cycle.ownerId*.3,cycle).phase;
