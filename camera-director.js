import {SmallFishScheduler,CAMERA_CADENCE} from './camera-small-fish.js';
import {isBigFish,isRareFish,isFeaturedFish} from './fishing-rules.js';
export const MODES={AUTO:'AUTO',OVERVIEW:'OVERVIEW',FOLLOW:'FOLLOW',MANUAL:'MANUAL'};
export const PHASE_SHOTS={bite:'FISH_BITE',fight:'FISH_FIGHT',hoist:'FISH_HOIST',display:'FISH_SHOWCASE',missed:'FISH_BITE',line_break:'FISH_FIGHT',escape:'FISH_FIGHT',recovery:'FISH_FIGHT'};
const fishEvent=e=>['big-fish','rare-fish','fish'].includes(e.kind),featuredEvent=e=>e&&['big-fish','rare-fish'].includes(e.kind);
const PRIORITY={'big-fish':7,'rare-fish':6.5,gift:6,promotion:5,join:4,fish:3,tour:2};
export class CameraDirector{
 constructor(config={}){this.config={...CAMERA_CADENCE,giftThreshold:350,minHold:1.2,cooldown:1.5,maxQueue:24,giftCooldown:8,rareFishCooldown:26,...config};this.mode='AUTO';this.shot=null;this.queue=[];this.lastId=null;this.seed=42;this.nextTour=this.tourInterval();this.overviewSince=0;this.overviewHoldUntil=this.config.OVERVIEW_MIN_DURATION;this.overviewMoveSerial=0;this.overviewMove=null;this.flowStats={chains:0,regionalReturns:0};this.smallFish=new SmallFishScheduler(this.config);this.reason='OVERVIEW';this.exposure=new Map();this.lastSwitch=-99;this.lastGift=new Map();this.lastRareAt=-99;this.giftBursts=new Map();this.followId=null;this.lastTickMode='AUTO';}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 tourInterval(){return this.config.IDLE_TOUR_INTERVAL_MIN+this.random()*(this.config.IDLE_TOUR_INTERVAL_MAX-this.config.IDLE_TOUR_INTERVAL_MIN);}
 get auto(){return this.mode==='AUTO';}set auto(v){this.mode=v?'AUTO':'OVERVIEW';}
 setMode(mode,id=null){if(!Object.values(MODES).includes(mode))throw Error('Unknown camera mode');this.mode=mode;this.followId=id;}
 request(id,kind,t,data={}){
  if(!PRIORITY[kind]||kind==='fish')return false;
  if(kind==='rare-fish'&&(t-this.lastRareAt<this.config.rareFishCooldown||featuredEvent(this.shot)))return false;
  if(kind==='tour'&&(!this.config.IDLE_TOUR_ENABLED||!this.auto||this.shot||t-this.overviewSince<this.config.OVERVIEW_MIN_DURATION))return false;
  if(kind==='gift'){let burst=this.giftBursts.get(id);if(!burst||t-burst.at>3)burst={at:t,points:0};burst.points+=data.points??this.config.giftThreshold;this.giftBursts.set(id,burst);if(burst.points<this.config.giftThreshold)return false;data={...data,points:burst.points};burst.points=0;}
  const duplicate=this.shot?.id===id&&this.shot.kind===kind?this.shot:this.queue.find(e=>e.id===id&&e.kind===kind);
  if(duplicate){duplicate.points=(duplicate.points||0)+(data.points||0);if(kind==='gift')duplicate.until=Math.max(duplicate.until,Math.min(duplicate.started+8,t+3));return true;}
  if(kind==='gift'&&t-(this.lastGift.get(id)??-99)<this.config.giftCooldown)return false;
  const e={id,kind,priority:PRIORITY[kind],started:t,until:t+(kind==='tour'?8:10),expires:t+(kind==='big-fish'||kind==='rare-fish'||kind==='fish'?9:30),...data};
  const protectedShow=(featuredEvent(this.shot)&&kind!=='big-fish')||(this.shot?.state==='FISH_SHOWCASE'&&kind!=='big-fish');
  const urgent=kind==='big-fish'&&this.shot?.kind!=='big-fish';
  if(this.auto&&(!this.shot||(!protectedShow&&e.priority>this.shot.priority&&(urgent||t-this.lastSwitch>=this.config.minHold)))){this.activate(e,t);}else{this.queue.push(e);this.queue.sort((a,b)=>b.priority-a.priority||a.started-b.started);this.queue.length=Math.min(this.queue.length,this.config.maxQueue);}
  return true;
 }
 activate(e,t){e.started=t;e.until=t+(e.kind==='gift'?4:e.kind==='tour'?(e.groupSize>1?this.config.IDLE_TOUR_DURATION_MAX:this.config.IDLE_TOUR_DURATION_MIN+this.random()*(this.config.IDLE_TOUR_DURATION_MAX-this.config.IDLE_TOUR_DURATION_MIN)):e.kind==='fish'?this.config.SMALL_FISH_MAX_DURATION:10);this.shot=e;this.lastId=e.id;this.lastSwitch=t;if(e.kind==='gift')this.lastGift.set(e.id,t);if(e.kind==='rare-fish')this.lastRareAt=t;}
 valid(e,t,ctx){if(e.kind==='tour'&&!this.config.IDLE_TOUR_ENABLED)return false;if(t>e.expires)return false;if(!ctx)return this.shot===e?t<e.until:t<e.expires;const a=ctx.actors.get(e.id);if(!a)return false;const rig=ctx.rigs.get(e.id);
  if(fishEvent(e)){const c=rig?.cycle;if(!c)return false;const matches=e.kind==='big-fish'?isBigFish(c.spec):e.kind==='rare-fish'?!isBigFish(c.spec)&&isRareFish(c.spec):!isFeaturedFish(c.spec);if(!matches||c.at!==(e.cycleAt??c.at)||(e.cycleId!==undefined&&c.id!==e.cycleId))return false;
   if(this.shot!==e&&(!['bite','fight'].includes(rig.phase)||t-c.at>2.2))return false;
   return (!!PHASE_SHOTS[rig.phase]||(featuredEvent(e)&&rig.phase==='recast'))&&(e.kind!=='fish'||t<e.until);
  }
  if(e.kind==='join')return a.route.length>0||t-(e.settledAt??t)<1.5;
  if(e.kind==='promotion'){if(a.route.length===0)return t-(e.settledAt??t)<2;return t-e.started<5||Math.abs(a.pos.y-a.target.y)<1.5;}
  return t<e.until;
 }
 tick(t,players,ctx){
  if(this.lastTickMode!==this.mode){if(this.mode==='AUTO'){this.overviewSince=t;this.overviewHoldUntil=t+this.config.OVERVIEW_MIN_DURATION;if(this.shot?.kind==='fish'||this.shot?.kind==='tour')this.shot=null;this.queue=this.queue.filter(e=>e.kind!=='fish'&&e.kind!=='tour');}this.lastTickMode=this.mode;}
  if(this.mode==='MANUAL'||this.mode==='OVERVIEW')return null;
  if(this.mode==='FOLLOW'){const p=players.find(p=>p.id===this.followId);return p?{id:p.id,kind:'follow',state:PHASE_SHOTS[ctx?.rigs.get(p.id)?.phase]||'IDLE_TOUR'}:null;}
  let completed=null;
  if(this.shot){const a=ctx?.actors.get(this.shot.id);if(a&&!a.route.length&&this.shot.settledAt===undefined)this.shot.settledAt=t;
   if(!this.valid(this.shot,t,ctx)){completed=this.shot;this.shot=null;this.overviewSince=t;this.overviewHoldUntil=t+this.config.OVERVIEW_MIN_DURATION+this.random()*this.config.OVERVIEW_HOLD_JITTER;}
  }
  this.queue=this.queue.filter(e=>players.some(p=>p.id===e.id)&&this.valid(e,t,ctx));
  const candidate=this.queue[0];if(candidate&&(!this.shot||(candidate.priority>this.shot.priority&&(!featuredEvent(this.shot)||candidate.kind==='big-fish')&&(this.shot.state!=='FISH_SHOWCASE'||candidate.kind==='big-fish')&&(candidate.kind==='big-fish'||t-this.lastSwitch>this.config.minHold)))){if(!this.shot||candidate.kind==='big-fish'||candidate.id===this.shot.id||t-this.lastSwitch>=this.config.cooldown)this.activate(this.queue.shift(),t);}
  if(!this.shot&&completed){
   const fishing=fishEvent(completed),chance=completed.kind==='big-fish'?this.config.BIG_FISH_CHAIN_CHANCE:this.config.FISH_CHAIN_CHANCE;
   const next=fishing&&(completed.chainDepth||0)<this.config.FISH_CHAIN_MAX&&this.random()<chance?this.smallFish.pick(t,ctx,players,completed.id):null;
   if(next){next.chainDepth=(completed.chainDepth||0)+1;this.activate(next,t);this.lastLowKind='fish';this.flowStats.chains++;}
   else{this.overviewMove={serial:++this.overviewMoveSerial,fromId:completed.id};this.flowStats.regionalReturns++;}
  }
  const lowAllowed=!this.shot&&t>=this.overviewHoldUntil&&t-this.overviewSince>=this.config.OVERVIEW_MIN_DURATION;
  const tourDue=this.config.IDLE_TOUR_ENABLED&&t>=this.nextTour,smallDue=t>=this.smallFish.nextAt;
  const preferTour=tourDue&&(!smallDue||this.nextTour<=this.smallFish.nextAt||this.lastLowKind==='fish');
  const small=this.smallFish.poll(t,ctx,players,lowAllowed&&!preferTour);if(small){this.activate(small,t);this.lastLowKind='fish';}
  if(this.config.IDLE_TOUR_ENABLED&&!this.shot&&lowAllowed&&(tourDue||((this.smallFish.lastMissAt===t||this.smallFish.retryUntil!==null)&&t-(this.lastTourStarted??0)>=this.config.IDLE_TOUR_INTERVAL_MIN))&&players.length){
   const eligible=players.filter(p=>!ctx||!ctx.actors.get(p.id)?.route.length),others=eligible.filter(p=>p.id!==this.lastId),available=others.length?others:eligible;
   available.sort((a,b)=>(this.exposure.get(a.id)||0)-(this.exposure.get(b.id)||0)||a.id-b.id);
   const least=this.exposure.get(available[0]?.id)||0,pool=available.filter(p=>(this.exposure.get(p.id)||0)<=least+6),p=pool[Math.floor(this.random()*pool.length)];
   if(p){const anchor=ctx?.actors.get(p.id),groupSize=anchor?[...ctx.actors.values()].filter(a=>!a.route.length&&Math.abs(a.pos.z-anchor.pos.z)<7&&Math.abs(a.pos.y-anchor.pos.y)<1).length:1;this.request(p.id,'tour',t,{groupSize});this.lastTourStarted=t;this.lastLowKind='tour';this.nextTour=t+this.tourInterval();}
  }

  if(this.shot){const phase=ctx?.rigs.get(this.shot.id)?.phase;this.shot.state=fishEvent(this.shot)?(PHASE_SHOTS[phase]||(phase==='recast'?'FISH_SHOWCASE':'FISH_BITE')):({join:'JOIN_FOLLOW',promotion:'RANK_PROMOTION',gift:'GIFT_SPOTLIGHT',tour:'IDLE_TOUR'}[this.shot.kind]);this.exposure.set(this.shot.id,(this.exposure.get(this.shot.id)||0)+Math.max(0,t-(this.previousTime??t)));}
  this.previousTime=t;this.reason=this.shot?.state||'OVERVIEW';return this.shot;
 }
 overview(t){this.shot=null;this.queue=[];this.overviewSince=t;this.overviewHoldUntil=t+this.config.OVERVIEW_MIN_DURATION;this.overviewMove=null;this.reason='OVERVIEW';}
 reset(){const mode=this.mode,followId=this.followId;Object.assign(this,new CameraDirector(this.config));this.mode=mode;this.followId=followId;}
}
