// Split the former long local overview hold with more frequent wide visits.
// This clock runs only in overview; fish/join/gift shots keep their own timings.
export const OVERVIEW_ROAM_CONFIG={intervalMin:4,intervalMax:6,minTravel:16,retry:1,arrivalHold:.5};
// Wide visits are navigation requests, never character shots. Own camera-only RNG.
export class OverviewRoam{
 constructor(config={}){this.config={...OVERVIEW_ROAM_CONFIG,...config};this.reset();}
 reset(){this.seed=0x77696465;this.elapsed=0;this.serial=0;this.lastId=null;this.visits=new Map();this.current=null;this.inFlight=false;this.schedule();}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 schedule(){this.nextAt=this.elapsed+this.config.intervalMin+this.random()*(this.config.intervalMax-this.config.intervalMin);}
 tick(dt,actors,{allowed=true,ready=true,force=false,fromId=null,fromZ=0,low=-Infinity,high=Infinity}={}){
  if(!allowed)return null;this.elapsed+=Math.max(0,dt);if(!force&&(this.elapsed<this.nextAt||!ready))return null;
  let minZ=Infinity,maxZ=-Infinity;for(const a of actors.values())if(!a.route.length&&Number.isFinite(a.pos.z)){minZ=Math.min(minZ,Math.max(low,Math.min(high,a.pos.z)));maxZ=Math.max(maxZ,Math.max(low,Math.min(high,a.pos.z)));}const threshold=Math.min(this.config.minTravel,Math.max(.75,(maxZ-minZ)*.35));
  const candidates=[];for(const a of actors.values()){if(a.route.length||!Number.isFinite(a.pos.z)||a.p.id===fromId)continue;const z=Math.max(low,Math.min(high,a.pos.z));if(Math.abs(z-fromZ)>=threshold)candidates.push(a);}
  if(!candidates.length){this.nextAt=this.elapsed+this.config.retry;return null;}
  const others=candidates.filter(a=>a.p.id!==this.lastId),available=others.length?others:candidates;
  const least=Math.min(...available.map(a=>this.visits.get(a.p.id)||0)),pool=available.filter(a=>(this.visits.get(a.p.id)||0)===least),a=pool[Math.floor(this.random()*pool.length)];
  const z=Math.max(low,Math.min(high,a.pos.z));this.lastId=a.p.id;this.visits.set(a.p.id,(this.visits.get(a.p.id)||0)+1);this.schedule();this.inFlight=true;
  return this.current={serial:++this.serial,id:a.p.id,z,fromZ,afterEvent:force,at:this.elapsed};
 }
}
