// Continuous, deterministic poses. Hook is also the fish's mouth attachment point.
export const CYCLE_SECONDS=9;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
export function fishingPose(age,seed=0){
 const idle={phase:'idle',x:.6,y:.13,z:3.35,pull:0,fish:false,roll:0};
 if(age<0||age>=9)return idle;
 if(age<1){const k=smooth(age);return {...idle,phase:'bite',y:.13-.23*k+Math.sin(age*24)*.06,pull:.1*k};}
 if(age<4.5){const u=(age-1)/3.5,envelope=Math.sin(u*Math.PI);const jump=Math.max(0,Math.sin((age-1)*Math.PI*1.45));return {phase:'fight',x:.6+Math.sin(u*9+seed)*1.15*envelope,y:-.25+jump*1.5,z:3.35+Math.sin(u*7)*1.1*envelope,pull:.1+.25*envelope,fish:jump>.13,roll:Math.sin(age*13)*.18};}
 if(age<5.7){const k=smooth((age-4.5)/1.2);return {phase:'hoist',x:.6,y:-.25+2.55*k,z:3.35-1.25*k,pull:.1+.95*k,fish:k>.07,roll:Math.sin((age-4.5)*Math.PI/1.2)*Math.sin(age*18)*.2};}
 if(age<7.7)return {phase:'display',x:.6+Math.sin((age-5.7)*9)*Math.sin((age-5.7)*Math.PI/2)*.06,y:2.3+Math.sin((age-5.7)*14)*Math.sin((age-5.7)*Math.PI/2)*.06,z:2.1,pull:1.05,fish:true,roll:Math.sin((age-5.7)*22)*.27};
 const k=smooth((age-7.7)/1.3);return {phase:'recast',x:.6,y:2.3-2.17*k,z:2.1+1.25*k,pull:1.05*(1-k),fish:false,roll:0};
}
