export const OVERVIEW_PATH_CONFIG={speed:.9,minLength:26,maxLength:38,turnDistance:4,contextPadding:1};
// State advances only while overview is actually selected; interruptions never reset it.
export class RiverOverviewPath{
 constructor(config={}){this.config={...OVERVIEW_PATH_CONFIG,...config};this.center=null;this.direction=1;this.velocity=0;this.distanceTravelled=0;this.low=0;this.high=0;this.length=28;this.arrivalHold=0;}
 update(dt,lo,hi,count,active=true){
  if(!Number.isFinite(lo)||!Number.isFinite(hi)){lo=-24;hi=-4;}
  this.count=count;const range=Math.max(0,hi-lo);this.length=Math.min(this.config.maxLength,Math.max(this.config.minLength,this.config.minLength+count*.3));
  const inset=Math.min(this.length/2,range/2),smallTravel=Math.min(3,range*.2+1);
  if(count<=6)this.length=Math.min(this.length,Math.max(20,range+16));
  this.low=range>this.length?lo+inset:(lo+hi)/2-smallTravel;this.high=range>this.length?hi-inset:(lo+hi)/2+smallTravel;
  if(this.center===null)this.center=this.low;
  if(!active||dt<=0)return this;if(this.arrivalHold>0){this.arrivalHold=Math.max(0,this.arrivalHold-dt);return this;}
  let remaining=Math.min(dt,1);while(remaining>1e-8){const h=Math.min(remaining,1/120),edge=this.direction>0?this.high:this.low,gap=Math.max(0,this.direction*(edge-this.center));
   if(gap<.15&&Math.abs(this.velocity)<.12)this.direction*=-1;
   const near=this.direction>0?this.high-this.center:this.center-this.low;
   const desired=this.direction*this.config.speed*Math.min(1,Math.max(.04,near/this.config.turnDistance));
   this.velocity+=(desired-this.velocity)*(1-Math.exp(-h*2));const before=this.center;this.center+=this.velocity*h;
   // Moving population bounds are approached continuously rather than resetting progress.
   if(this.center<this.low)this.direction=1;if(this.center>this.high)this.direction=-1;
   this.distanceTravelled+=Math.abs(this.center-before);remaining-=h;
  }return this;
 }
 get contextPadding(){const k=Math.max(0,Math.min(1,((this.count||1)-8)/16));return this.config.contextPadding*(1+.2*k*k*(3-2*k));}
 relocate(z,hold=2.8){this.center=Math.max(this.low,Math.min(this.high,z));this.velocity=0;this.arrivalHold=hold;}
 resumeNear(z,force=false){if(this.center!==null&&(force||Math.abs(z-this.center)>this.length)){this.center=Math.max(this.low,Math.min(this.high,z));this.velocity=0;}}
 reset(){Object.assign(this,new RiverOverviewPath(this.config));}
}
