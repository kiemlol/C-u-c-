// Analytic critically damped spring, substepped only for acceleration/speed limits.
export class Spring{
 constructor(value=0){this.value=value;this.velocity=0;}
 step(goal,dt,{omega=7,maxSpeed=160,maxAcceleration=800,deadZone=0}={}){
  if(Math.abs(goal-this.value)<deadZone)goal=this.value;
  let remaining=Math.max(0,Math.min(dt,1));while(remaining>1e-8){const h=Math.min(remaining,1/120),x=this.value-goal,e=Math.exp(-omega*h),c=this.velocity+omega*x;
   const analytic=(this.velocity-omega*c*h)*e,dv=Math.max(-maxAcceleration*h,Math.min(maxAcceleration*h,analytic-this.velocity));
   const v=Math.max(-maxSpeed,Math.min(maxSpeed,this.velocity+dv));
   this.value+=Math.abs(v-analytic)<1e-8?(x+c*h)*e-x:(this.velocity+v)*.5*h;this.velocity=v;remaining-=h;
  }return this.value;
 }
}
export function nearestAngle(current,goal){return current+Math.atan2(Math.sin(goal-current),Math.cos(goal-current));}
export class CameraMotion{
 constructor(x=0,y=2,z=-12,distance=108){this.x=new Spring(x);this.y=new Spring(y);this.z=new Spring(z);this.distance=new Spring(distance);this.yaw=new Spring(0);this.pitch=new Spring(48*Math.PI/180);this.fov=new Spring(26);this.focusX=new Spring(x);this.focusY=new Spring(y);this.focusZ=new Spring(z);this.position=[new Spring(x),new Spring(y+distance*.743),new Spring(z+distance*.669)];}
 update(goal,dt){const travel=Math.hypot(goal.x-this.x.value,goal.z-this.z.value),fast=travel>30,opts={omega:fast?8:6/(goal.transitionDuration||1.5),maxSpeed:fast?220:85,maxAcceleration:fast?900:280,deadZone:.03};
  this.x.step(goal.x,dt,opts);this.y.step(goal.y,dt,opts);this.z.step(goal.z,dt,opts);this.distance.step(goal.distance,dt,{omega:6,maxSpeed:150,maxAcceleration:500});this.yaw.step(nearestAngle(this.yaw.value,goal.yaw),dt,{omega:4,maxSpeed:.22,maxAcceleration:.5});this.pitch.step(goal.pitch,dt,{omega:4,maxSpeed:.2,maxAcceleration:.5});this.fov.step(goal.fov,dt,{omega:4,maxSpeed:8,maxAcceleration:20});
  const cp=Math.cos(this.pitch.value),d=this.distance.value,yaw=this.yaw.value;
  this.position[0].step(this.x.value+Math.sin(yaw)*cp*d,dt,{omega:12,maxSpeed:260,maxAcceleration:1400});this.position[1].step(this.y.value+Math.sin(this.pitch.value)*d,dt,{omega:12,maxSpeed:260,maxAcceleration:1400});this.position[2].step(this.z.value+Math.cos(yaw)*cp*d,dt,{omega:12,maxSpeed:260,maxAcceleration:1400});
  this.focusX.step(goal.x,dt,{omega:4});this.focusY.step(goal.y,dt,{omega:4});this.focusZ.step(goal.z,dt,{omega:4});
 }
}
