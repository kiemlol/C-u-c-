import {SmallFishScheduler,CAMERA_CADENCE} from './camera-small-fish.js';
import {isBigFish} from './fishing-rules.js';
export const MODES={AUTO:'AUTO',OVERVIEW:'OVERVIEW',FOLLOW:'FOLLOW',MANUAL:'MANUAL'};
export const PHASE_SHOTS={bite:'FISH_BITE',fight:'FISH_FIGHT',hoist:'FISH_HOIST',display:'FISH_SHOWCASE'};
const PRIORITY={'big-fish':7,gift:6,promotion:5,join:4,fish:3,tour:2};
export class CameraDirector{
 constructor(config={}){this.config={...CAMERA_CADENCE,giftThreshold:350,minHold:1.2,cooldown:1.5,maxQueue:24,giftCooldown:8,...config};this.mode='AUTO';this.shot=null;this.queue=[];this.lastId=null;this.nextTour=this.config.IDLE_TOUR_INTERVAL;this.overviewSince=0;this.smallFish=new SmallFishScheduler(this.config);this.reason='OVERVIEW';this.seed=42;this.exposure=new Map();this.lastSwitch=-99;this.lastGift=new Map();this.giftBursts=new Map();this.followId=null;this.lastTickMode='AUTO';}
 get auto(){return this.mode==='AUTO';}set auto(v){this.mode=v?'AUTO':'OVERVIEW';}
 setMode(mode,id=null){if(!Object.values(MODES).includes(mode))throw Error('Unknown camera mode');this.mode=mode;this.followId=id;}
 request(id,kind,t,data={}){
  if(!PRIORITY[kind]||kind==='fish')return false;
  if(kind==='tour'&&(!this.auto||this.shot||t-this.overviewSince<this.config.OVERVIEW_MIN_DURATION))return false;
  if(kind==='gift'){let burst=this.giftBursts.get(id);if(!burst||t-burst.at>3)burst={at:t,points:0};burst.points+=data.points??this.config.giftThreshold;this.giftBursts.set(id,burst);if(burst.points<this.config.giftThreshold)return false;data={...data,points:burst.points};burst.points=0;}
  const duplicate=this.shot?.id===id&&this.shot.kind===kind?this.shot:this.queue.find(e=>e.id===id&&e.kind===kind);
  if(duplicate){duplicate.points=(duplicate.points||0)+(data.points||0);if(kind==='gift')duplicate.until=Math.max(duplicate.until,Math.min(duplicate.started+8,t+3));return true;}
  if(kind==='gift'&&t-(this.lastGift.get(id)??-99)<this.config.giftCooldown)return false;
  const e={id,kind,priority:PRIORITY[kind],started:t,until:t+(kind==='tour'?8:10),expires:t+(kind==='big-fish'||kind==='fish'?9:30),...data};
  const protectedShow=this.shot?.kind==='big-fish'||(this.shot?.state==='FISH_SHOWCASE'&&kind!=='big-fish');
  const urgent=kind==='big-fish'&&this.shot?.kind!=='big-fish';
  if(this.auto&&(!this.shot||(!protectedShow&&e.priority>this.shot.priority&&(urgent||t-this.lastSwitch>=this.config.minHold)))){this.activate(e,t);}else{this.queue.push(e);this.queue.sort((a,b)=>b.priority-a.priority||a.started-b.started);this.queue.length=Math.min(this.queue.length,this.config.maxQueue);}
  return true;
 }
 activate(e,t){e.started=t;e.until=t+(e.kind==='gift'?4:e.kind==='tour'?6:e.kind==='fish'?this.config.SMALL_FISH_MAX_DURATION:10);this.shot=e;this.lastId=e.id;this.lastSwitch=t;if(e.kind==='gift')this.lastGift.set(e.id,t);}
 valid(e,t,ctx){if(t>e.expires)return false;if(!ctx)return this.shot===e?t<e.until:t<e.expires;const a=ctx.actors.get(e.id);if(!a)return false;const rig=ctx.rigs.get(e.id);
  if((e.kind==='big-fish'||e.kind==='fish')&&this.shot!==e&&rig?.phase==='display'&&t-rig.cycle.at>6.9)return false;
  if(e.kind==='big-fish'||e.kind==='fish')return !!rig?.cycle&&isBigFish(rig.cycle.spec)===(e.kind==='big-fish')&&rig.cycle.at===(e.cycleAt??rig.cycle.at)&&(e.cycleId===undefined||rig.cycle.id===e.cycleId)&&(!!PHASE_SHOTS[rig.phase]||(e.kind==='big-fish'&&rig.phase==='recast'))&&(e.kind!=='fish'||t<e.until);
  if(e.kind==='join')return a.route.length>0||t-(e.settledAt??t)<1.5;
  if(e.kind==='promotion'){if(a.route.length===0)return t-(e.settledAt??t)<2;return t-e.started<5||Math.abs(a.pos.y-a.target.y)<1.5;}
  return t<e.until;
 }
 tick(t,players,ctx){
  if(this.lastTickMode!==this.mode){if(this.mode==='AUTO'){this.overviewSince=t;if(this.shot?.kind==='fish'||this.shot?.kind==='tour')this.shot=null;this.queue=this.queue.filter(e=>e.kind!=='fish'&&e.kind!=='tour');}this.lastTickMode=this.mode;}
  if(this.mode==='MANUAL'||this.mode==='OVERVIEW')return null;
  if(this.mode==='FOLLOW'){const p=players.find(p=>p.id===this.followId);return p?{id:p.id,kind:'follow',state:PHASE_SHOTS[ctx?.rigs.get(p.id)?.phase]||'IDLE_TOUR'}:null;}
  if(this.shot){const a=ctx?.actors.get(this.shot.id);if(a&&!a.route.length&&this.shot.settledAt===undefined)this.shot.settledAt=t;
   if(!this.valid(this.shot,t,ctx)){this.shot=null;this.overviewSince=t;this.nextTour=Math.max(this.nextTour,t+this.config.IDLE_TOUR_INTERVAL);}
  }
  this.queue=this.queue.filter(e=>players.some(p=>p.id===e.id)&&this.valid(e,t,ctx));
  const candidate=this.queue[0];if(candidate&&(!this.shot||(candidate.priority>this.shot.priority&&this.shot.kind!=='big-fish'&&(this.shot.state!=='FISH_SHOWCASE'||candidate.kind==='big-fish')&&(candidate.kind==='big-fish'||t-this.lastSwitch>this.config.minHold)))){if(!this.shot||candidate.kind==='big-fish'||candidate.id===this.shot.id||t-this.lastSwitch>=this.config.cooldown)this.activate(this.queue.shift(),t);}
  const lowAllowed=!this.shot&&t-this.overviewSince>=this.config.OVERVIEW_MIN_DURATION;
  const small=this.smallFish.poll(t,ctx,players,lowAllowed);if(small)this.activate(small,t);
  if(!this.shot&&lowAllowed&&t>=this.nextTour&&players.length){const sorted=players.filter(p=>p.id!==this.lastId).sort((a,b)=>(this.exposure.get(a.id)||0)-(this.exposure.get(b.id)||0)||a.id-b.id),p=sorted[0]||players[0];this.request(p.id,'tour',t);this.nextTour=t+this.config.IDLE_TOUR_INTERVAL;}

  if(this.shot){const phase=ctx?.rigs.get(this.shot.id)?.phase;this.shot.state=(this.shot.kind==='big-fish'||this.shot.kind==='fish')?(PHASE_SHOTS[phase]||(phase==='recast'?'FISH_SHOWCASE':'FISH_BITE')):({join:'JOIN_FOLLOW',promotion:'RANK_PROMOTION',gift:'GIFT_SPOTLIGHT',tour:'IDLE_TOUR'}[this.shot.kind]);this.exposure.set(this.shot.id,(this.exposure.get(this.shot.id)||0)+Math.max(0,t-(this.previousTime??t)));}
  this.previousTime=t;this.reason=this.shot?.state||'OVERVIEW';return this.shot;
 }
 overview(t){this.shot=null;this.queue=[];this.overviewSince=t;this.nextTour=t+this.config.IDLE_TOUR_INTERVAL;this.reason='OVERVIEW';}
 reset(){const mode=this.mode,followId=this.followId;Object.assign(this,new CameraDirector(this.config));this.mode=mode;this.followId=followId;}
}
