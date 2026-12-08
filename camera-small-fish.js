import {isFeaturedFish} from './fishing-rules.js';
export const CAMERA_CADENCE={SMALL_FISH_INTERVAL_MIN:12,SMALL_FISH_INTERVAL_MAX:20,SMALL_FISH_MAX_DURATION:8,OVERVIEW_MIN_DURATION:8,OVERVIEW_HOLD_JITTER:4,FISH_CHAIN_CHANCE:.45,BIG_FISH_CHAIN_CHANCE:.3,FISH_CHAIN_MAX:2,IDLE_TOUR_ENABLED:false,IDLE_TOUR_INTERVAL_MIN:20,IDLE_TOUR_INTERVAL_MAX:30,IDLE_TOUR_DURATION_MIN:6,IDLE_TOUR_DURATION_MAX:8,SMALL_FISH_PENDING_LIMIT:24,SMALL_FISH_RETRY_WINDOW:6};
export class SmallFishScheduler{
 constructor(config){this.config=config;this.seed=0x736f6e67;this.lastId=null;this.appearances=new Map();this.retryUntil=null;this.schedule(0);}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 schedule(t){this.nextAt=t+this.config.SMALL_FISH_INTERVAL_MIN+this.random()*Math.max(0,this.config.SMALL_FISH_INTERVAL_MAX-this.config.SMALL_FISH_INTERVAL_MIN);this.retryUntil=null;this.pendingSince=null;}
 poll(t,ctx,players,allowed){if(t<this.nextAt)return null;if(this.pendingSince===null)this.pendingSince=this.nextAt;
  if(t-this.pendingSince>this.config.SMALL_FISH_PENDING_LIMIT){this.lastMissAt=t;this.schedule(t);return null;}
  if(!allowed){this.retryUntil=null;return null;}
  if(this.retryUntil!==null&&t>this.retryUntil){this.lastMissAt=t;this.schedule(t);return null;}

  const picked=this.pick(t,ctx,players);if(picked)return picked;
  if(this.retryUntil===null)this.retryUntil=t+this.config.SMALL_FISH_RETRY_WINDOW;if(t>=this.retryUntil){this.lastMissAt=t;this.schedule(t);}else this.nextAt=t+.5;return null;
 }
 pick(t,ctx,players,excludeId=null){
  const candidates=[];for(const p of players){if(p.id===excludeId)continue;const r=ctx?.rigs.get(p.id),a=ctx?.actors.get(p.id);if(r?.cycle&&t>=r.cycle.at&&t-r.cycle.at<=2.2&&!isFeaturedFish(r.cycle.spec)&&r.cycle.outcome!=='MISSED'&&a&&!a.route.length&&(r.phase==='bite'||r.phase==='fight'))candidates.push(r);}
  if(!candidates.length)return null;
  const other=candidates.filter(r=>r.a.p.id!==this.lastId),available=other.length?other:candidates;
  const least=Math.min(...available.map(r=>this.appearances.get(r.a.p.id)||0));
  const pool=available.filter(r=>(this.appearances.get(r.a.p.id)||0)===least);
  // Favor early bites without excluding fresh fights on other players. No self-player special case.
  let pick=this.random()*pool.reduce((sum,r)=>sum+(r.phase==='bite'?2:1),0),r=pool.at(-1);for(const candidate of pool){pick-=candidate.phase==='bite'?2:1;if(pick<0){r=candidate;break;}}
  this.lastId=r.a.p.id;this.appearances.set(this.lastId,(this.appearances.get(this.lastId)||0)+1);this.schedule(t);return {id:r.a.p.id,kind:'fish',cycleAt:r.cycle.at,cycleId:r.cycle.id,priority:3,started:t,until:t+this.config.SMALL_FISH_MAX_DURATION,expires:t+this.config.SMALL_FISH_MAX_DURATION};
 }
}
