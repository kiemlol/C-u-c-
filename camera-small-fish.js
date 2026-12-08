import {isBigFish} from './fishing-rules.js';
export const CAMERA_CADENCE={SMALL_FISH_INTERVAL_MIN:30,SMALL_FISH_INTERVAL_MAX:50,SMALL_FISH_MAX_DURATION:8,OVERVIEW_MIN_DURATION:15,IDLE_TOUR_INTERVAL:90};
export class SmallFishScheduler{
 constructor(config){this.config=config;this.seed=0x736f6e67;this.lastId=null;this.retryUntil=null;this.schedule(0);}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 schedule(t){this.nextAt=t+this.config.SMALL_FISH_INTERVAL_MIN+this.random()*Math.max(0,this.config.SMALL_FISH_INTERVAL_MAX-this.config.SMALL_FISH_INTERVAL_MIN);this.retryUntil=null;}
 poll(t,ctx,players,allowed){if(t<this.nextAt)return null;if(!allowed||!ctx){this.schedule(t);return null;}if(this.retryUntil!==null&&t>this.retryUntil){this.schedule(t);return null;}
  const candidates=[];for(const p of players){const r=ctx.rigs.get(p.id),a=ctx.actors.get(p.id);if(r?.cycle&&!isBigFish(r.cycle.spec)&&a&&!a.route.length&&(r.phase==='bite'||(r.phase==='fight'&&t-r.cycle.at<=2.2)))candidates.push(r);}
  if(!candidates.length){if(this.retryUntil===null)this.retryUntil=t+4;if(t>=this.retryUntil)this.schedule(t);else this.nextAt=t+.5;return null;}
  const other=candidates.filter(r=>r.a.p.id!==this.lastId),available=other.length?other:candidates;
  const pool=available.some(r=>r.phase==='bite')?available.filter(r=>r.phase==='bite'):available;
  const r=pool[Math.floor(this.random()*pool.length)];this.lastId=r.a.p.id;this.schedule(t);return {id:r.a.p.id,kind:'fish',cycleAt:r.cycle.at,cycleId:r.cycle.id,priority:3,started:t,until:t+this.config.SMALL_FISH_MAX_DURATION,expires:t+this.config.SMALL_FISH_MAX_DURATION};
 }
}
