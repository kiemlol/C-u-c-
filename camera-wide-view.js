// Keep the real camera-to-look-at range fixed while its physical position spring pans.
// The ordinary two-stage controller can shorten that range even with a fixed zoom value.
export class WideViewProjection{
 constructor(){this.look={x:0,y:0,z:0};this.velocity={x:0,y:0,z:0};this.reset();}
 reset(){this.active=false;this.initialized=false;this.distance=0;for(const k of ['x','y','z'])this.velocity[k]=0;}
 begin(position,target,motion){const x=position.x-target.x,y=position.y-target.y,z=position.z-target.z;this.distance=Math.hypot(x,y,z);this.yaw=Math.atan2(x,z);this.pitch=Math.atan2(y,Math.hypot(x,z));this.baseYaw=motion.yaw.value;this.basePitch=motion.pitch.value;this.active=true;return this.distance;}
 prepare(motion,enabled){if(this.active&&!enabled){
  // Hand off the visible look-at position and its measured velocity, never a zero-velocity reset.
  for(const k of ['x','y','z']){motion[k].value=this.look[k];motion[k].velocity=this.velocity[k];}this.active=false;
 }}
 apply(target,position,motion,dt){if(this.active){const yaw=this.yaw+motion.yaw.value-this.baseYaw,pitch=this.pitch+motion.pitch.value-this.basePitch,c=Math.cos(pitch)*this.distance;target.set(position.x-Math.sin(yaw)*c,position.y-Math.sin(pitch)*this.distance,position.z-Math.cos(yaw)*c);}
  for(const k of ['x','y','z']){if(this.initialized&&dt>0)this.velocity[k]=(target[k]-this.look[k])/dt;this.look[k]=target[k];}this.initialized=true;
 }
}
