// Shared deterministic large-fish animation track. Positive effort = angler reels
// back / radial range shrinks; negative = fish runs / angler yields forward.
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const START=Math.hypot(.6,3.35),BEARING=Math.atan2(.6,3.35);
export const BIG_FISH_TUG_CONFIG=Object.freeze({times:[1,1.9,3,3.65,4.5],ranges:[START,4.85,3.25,4.2,2.8],backLean:.29,forwardLean:.21});
export function bigFishMotion(age,seed,pose){
 if(pose.phase==='idle')return pose;
 let effort=0,hold=0,lean=0,flex=0;
 if(pose.phase==='fight'){
  const {times,ranges}=BIG_FISH_TUG_CONFIG;let i=0;while(i<times.length-2&&age>times[i+1])i++;
  const u=clamp((age-times[i])/(times[i+1]-times[i])),delta=ranges[i+1]-ranges[i],range=ranges[i]+delta*smooth(u),velocity=delta*6*u*(1-u)/(times[i+1]-times[i]);
  effort=(delta<0?1:-1)*Math.sin(u*Math.PI);hold=.45*smooth((age-4.1)/.4);
  const bearing=BEARING+Math.sin((age-1)*3.1+seed)*.17*Math.sin((age-1)/3.5*Math.PI);
  pose.x=Math.sin(bearing)*range;pose.z=Math.cos(bearing)*range;
  pose.pull=.1+.62*Math.max(0,effort)+.2*hold;
  pose.range=range;pose.radialVelocity=velocity;
  lean=-.035*(1-smooth((age-1)/.18))+BIG_FISH_TUG_CONFIG.backLean*Math.max(0,effort)-BIG_FISH_TUG_CONFIG.forwardLean*Math.max(0,-effort)+.18*hold;
  flex=.025+.02*smooth((age-1)/.2)+.10*Math.abs(effort)+.025*hold;
  pose.lineSag=.025+.02*(1-Math.abs(effort));
 }else if(pose.phase==='hoist'){
  const k=smooth((age-4.5)/1.2);
  // Match the final fight range and pose without a reset at the hoist boundary.
  // The fight's final bearing is BEARING, hence its x is also interpolated.
  pose.x=Math.sin(BEARING)*2.8+(.6-Math.sin(BEARING)*2.8)*k;
  pose.z=Math.cos(BEARING)*2.8+(2.1-Math.cos(BEARING)*2.8)*k;
  pose.pull=.19+.86*k;lean=.081+(.27-.081)*k;hold=.45+.55*k;flex=.05625+.07*Math.sin(k*Math.PI);pose.lineSag=.035;
 }else if(pose.phase==='display'){
  lean=.27+(.10-.27)*smooth((age-5.7)/.45);hold=1-.2*smooth((age-5.7)/.45);flex=.05625;pose.lineSag=.04;
 }else if(pose.phase==='recast'){
  const k=smooth((age-7.7)/1.3);lean=.10*(1-k);hold=.8*(1-k);flex=.05625*(1-k);pose.lineSag=.04+.24*k;
 }else if(pose.phase==='bite'){
  lean=-.035*smooth(age);flex=.025*smooth(age);pose.lineSag=.045;
 }
 const angle=-1.12+.98*pose.pull;pose.rodAngle=pose.phase==='bite'?-.85+(angle+.85)*smooth(age):pose.phase==='recast'?angle+(-.85-angle)*smooth((age-7.7)/1.3):angle;
 pose.bigTug=true;pose.tugEffort=effort;pose.brace=hold;pose.lean=lean;pose.rodFlex=flex;return pose;
}
export function bigFishFailureMotion(age,cycle,pose,start){
 const u=age-cycle.failureAt,k=smooth(u/Math.max(.01,cycle.duration-cycle.failureAt));
 pose.bigTug=true;pose.tugEffort=0;pose.brace=.3*(1-k);pose.lineSag=.08+.20*k;
 const angle=-1.12+.98*pose.pull;pose.rodAngle=cycle.outcome==='MISSED'?angle+(-.85-angle)*k:(start.rodAngle??-.85)+(-.85-(start.rodAngle??-.85))*smooth(u/.7);
 if(cycle.outcome==='MISSED'){pose.lean=(start.lean||0)*(1-smooth(u/.12))+.20*Math.sin(k*Math.PI);pose.rodFlex=(start.rodFlex||0)*(1-k);}
 else{const release=smooth(u/.24);pose.lean=(start.lean||0)*(1-release)-.055*Math.sin(k*Math.PI);pose.rodFlex=(start.rodFlex||0)*(1-release);}
 return pose;
}
