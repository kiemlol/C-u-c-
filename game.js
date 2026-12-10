import {FISH} from './fish-catalog.js';
import {validateAppearance} from './appearance.js';
export {FISH};
import {ROOM_CAPACITY,migrateUpperSlots} from './world-config.js';
import {isBigFish,rarityKey,fishingZoneAt} from './fishing-rules.js';
import {DEFAULT_FISHING_BALANCE,validateFishingBalance,migrateFishingBalance,rodSnapshot,selectFishingFish,extraCastIsSmallOnly,freezeDeep} from './fishing-balance.js';
import {migrateFishingPlayer,unlockFishingRods} from './fishing-rods.js';
import {rollFishingOutcome,OUTCOMES} from './fishing-outcomes.js';
import {fishingCyclePhase} from './fishing-cycle.js';
const initial=[['Linh Mây',1850,'#d8b385'],['Cáo Nhỏ',1620,'#cba38c'],['Minh Anh',1340,'#b3c2a4'],['Mộc Miên',920,'#bec9ac'],['Gió Hạ',780,'#b7c7c6'],['An Nhiên',650,'#d6c294'],['Bông Gòn',540,'#c8a9b1'],['Khoai Tây',460,'#a5b7cc'],['Mèo Lười',380,'#cbb894'],['Trà Đào',290,'#cfaaa2'],['Nắng Mai',210,'#c9c89c'],['Mít Nhỏ',150,'#9bb8a3']];
export class FishingGame{
 constructor(saved){
  try{this.fishingBalance=migrateFishingBalance(saved?.fishingBalance);}catch{this.fishingBalance=DEFAULT_FISHING_BALANCE;}
  this.players=saved?.players?.length?saved.players:initial.map(([name,score,color],id)=>({id,name,score,color,catches:[]}));
  this.players.forEach(p=>migrateFishingPlayer(p,FISH,this.fishingBalance));
  this.nextId=Math.max(...this.players.map(p=>p.id))+1;this.me=saved?.me??null;this.threshold=saved?.threshold??1000;Object.assign(this,migrateUpperSlots(saved));this.seatingRevision=0;
  this.seed=Number.isInteger(saved?.rngSeed)?saved.rngSeed>>>0:824;this.paused=saved?.paused??false;this.activeFishingCycles=new Map();this.nextFishingCycleId=0;this.bigFishOwnerId=null;this.bigFishCycleId=null;this.fishingContextProvider=null;this.recalculate();
 }
 random(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296;}
 recalculate(){const previous=this._seatingSignature;this.players.sort((a,b)=>b.score-a.score||a.id-b.id);this.players.forEach((p,i)=>{p.rank=i+1;p.upper=i<this.slots&&p.score>=this.threshold;});this._seatingSignature=this.slots+':'+this.players.filter(p=>p.upper).map(p=>p.id).sort((a,b)=>a-b).join(',')+':'+this.players.map(p=>p.id).sort((a,b)=>a-b).join(',');if(previous!==this._seatingSignature)this.seatingRevision++;}
 addPlayer(name){name=String(name).trim();if(!name||name.length>18)throw Error('Tên người chơi phải có 1–18 ký tự.');if(this.players.length>=ROOM_CAPACITY)throw Error('Bến đã đủ '+ROOM_CAPACITY+' người.');const p=migrateFishingPlayer({id:this.nextId++,name,score:0,color:'#6e9986',catches:[]},FISH,this.fishingBalance);this.players.push(p);this.recalculate();return p;}
 removePlayer(id){const i=this.players.findIndex(p=>p.id===id);if(i<0)return false;this.cancelFishing(id);this.players.splice(i,1);if(this.me===id)this.me=null;this.recalculate();return true;}
 join(name){name=name.trim();if(!name)throw Error('Nhập tên của bạn để chọn chỗ câu nhé.');if(this.me!==null)return this.players.find(p=>p.id===this.me);const p=this.addPlayer(name);this.me=p.id;return p;}
 points(id,amount){const p=this.players.find(p=>p.id===id);if(!p)throw Error('Không tìm thấy người chơi.');p.score=Math.max(0,p.score+amount);this.recalculate();return p;}
 get bigFishLocked(){return this.bigFishOwnerId!==null;}
 location(id,context={}){const actual=this.fishingContextProvider?this.fishingContextProvider(id):context;if(!actual||actual.exists===false||actual.moving)return null;return fishingZoneAt(actual.position);}
 rollFish({smallOnly=false,playerId=null,zone,rodId}={}){this.sweepFishing();const p=this.players.find(p=>p.id===playerId);return selectFishingFish(FISH,()=>this.random(),{smallOnly,locked:this.bigFishLocked,zone:zone||this.location(playerId)||'LOWER_RIVER',rodId:rodId||p?.rodId||'bamboo',balance:this.fishingBalance})?.fish||null;}
 beginFishing(id,spec=null,at=0,context={}){
  this.sweepFishing();const p=this.players.find(p=>p.id===id),zone=this.location(id,context);
  if(!p||!zone||!Number.isFinite(at)||this.activeFishingCycles.has(id)||(spec&&!FISH.includes(spec))||(spec&&isBigFish(spec)&&(this.bigFishLocked||context.smallOnly)))return null;
  const smallOnly=!!context.smallOnly||(!!context.extraCast&&extraCastIsSmallOnly(zone,this.fishingBalance,()=>this.random()));
  const rod=rodSnapshot(p.rodId,this.fishingBalance),selected=spec?null:selectFishingFish(FISH,()=>this.random(),{zone,rodId:rod.id,balance:this.fishingBalance,smallOnly,locked:this.bigFishLocked});
  spec=spec||selected?.fish;if(!spec)return null;
  const plan=rollFishingOutcome(spec,rod,()=>this.random());
  const cycle={id:++this.nextFishingCycleId,ownerId:id,playerId:id,spec,at,startedAt:at,skinSnapshot:p.skinId,rodSkinSnapshot:p.rodSkinId,balanceSnapshot:this.fishingBalance,rodSnapshot:rod,zoneSnapshot:zone,probabilitySnapshot:freezeDeep({...plan.odds,group:selected?.group||rarityKey(spec),zoneWeights:{...this.fishingBalance.zones[zone]},fishWeight:spec.weight,groupProbability:selected?.groupProbability??null,speciesProbability:selected?.speciesProbability??null,selection: selected?'weighted':'explicit-spec',smallOnly,extraCast:!!context.extraCast,bigFishFiltered:this.bigFishLocked}),failureAt:plan.failureAt,duration:plan.duration,resolveAt:plan.resolveAt,phase:'bite',elapsed:0,awarded:false,resolved:false,completed:false,cancelled:false,newlyUnlocked:[]};
  Object.defineProperty(cycle,'outcome',{value:plan.outcome,enumerable:true});
  this.activeFishingCycles.set(id,cycle);p.fishingStats.totalAttempts++;
  if(isBigFish(spec)){this.bigFishOwnerId=id;this.bigFishCycleId=cycle.id;}
  return cycle;
 }
 // Only this clock-driven gate can advance a cycle to its award/failure phase.
 updateFishing(id,cycleId,t){const c=this.activeFishingCycles.get(id);if(!c||c.id!==cycleId||!Number.isFinite(t)||t<c.at)return null;
  const context=this.fishingContextProvider?.(id);if(!this.players.some(p=>p.id===id)||(this.fishingContextProvider&&(!context||context.exists===false))){this.cancelFishing(id,c.id);return null;}
  c.elapsed=Math.max(c.elapsed,t-c.at);c.phase=fishingCyclePhase(c,c.elapsed);let justResolved=false;
  if(c.elapsed>=c.resolveAt&&!c.resolved){if(c.outcome===OUTCOMES.SUCCESS)this.landFish(id,c.spec,c.id);else{const p=this.players.find(p=>p.id===id);if(!p){this.cancelFishing(id,c.id);return null;}c.resolved=true;p.fishingStats[c.outcome===OUTCOMES.MISSED?'missedCatches':'brokenLines']++;}justResolved=c.resolved;}
  if(c.elapsed+1e-9>=c.duration)this.endFishing(id,c.id);
  return {cycle:c,justResolved};
 }
 landFish(id,fish,cycleId=this.activeFishingCycles.get(id)?.id){const p=this.players.find(p=>p.id===id),c=this.activeFishingCycles.get(id),i=FISH.indexOf(fish);
  if(!p||i<0||!c||c.id!==cycleId||c.spec!==fish||c.outcome!==OUTCOMES.SUCCESS||c.resolved||c.awarded||c.cancelled||c.elapsed<c.resolveAt)return null;
  c.resolved=c.awarded=true;p.catches.push(i);p.fishingXP+=fish.points;p.fishingStats.successfulCatches++;if(isBigFish(fish))p.fishingStats.bigFishCaught++;if(rarityKey(fish)!=='common')p.fishingStats.rareFishCaught++;
  c.newlyUnlocked=unlockFishingRods(p,c.balanceSnapshot);if(c.balanceSnapshot.autoEquip&&c.newlyUnlocked.length&&!p.pendingRodId)p.pendingRodId=p.unlockedRods.at(-1);this.points(id,fish.points);return fish;
 }
 endFishing(id,cycleId){const cycle=this.activeFishingCycles.get(id);if(!cycle||cycle.id!==cycleId)return false;cycle.completed=cycle.elapsed+1e-9>=cycle.duration;cycle.cancelled=!cycle.completed;this.activeFishingCycles.delete(id);if(this.bigFishOwnerId===id&&this.bigFishCycleId===cycleId){this.bigFishOwnerId=null;this.bigFishCycleId=null;}const p=this.players.find(p=>p.id===id);if(p){const added=cycle.balanceChanged?unlockFishingRods(p,this.fishingBalance):[];if(!cycle.manualEquipmentRequested&&this.fishingBalance.autoEquip&&(added.length||cycle.enableAutoAfterCycle))p.rodId=p.unlockedRods.at(-1);else if(p.pendingRodId&&p.unlockedRods.includes(p.pendingRodId))p.rodId=p.pendingRodId;delete p.pendingRodId;if(p.pendingAppearance){Object.assign(p,p.pendingAppearance);delete p.pendingAppearance;}}cycle.onEnd?.();return true;}
 cancelFishing(id,cycleId=this.activeFishingCycles.get(id)?.id){return this.endFishing(id,cycleId);}
 sweepFishing(){for(const [id,cycle] of this.activeFishingCycles){const context=this.fishingContextProvider?.(id);if(!this.players.some(p=>p.id===id)||(this.fishingContextProvider&&(!context||context.exists===false)))this.endFishing(id,cycle.id);}}
 resetFishing(){for(const [id,cycle] of this.activeFishingCycles)this.endFishing(id,cycle.id);this.bigFishOwnerId=null;this.bigFishCycleId=null;}
 // catch() now starts the very same cycle; it never awards a fish synchronously.
 catch(id,at=0,context={}){return this.beginFishing(id,null,at,context);}
 equipRod(id,rodId){const p=this.players.find(p=>p.id===id);if(!p||!p.unlockedRods.includes(rodId))throw Error('Cần câu chưa được mở khóa.');if(this.activeFishingCycles.has(id)){p.pendingRodId=rodId;this.activeFishingCycles.get(id).manualEquipmentRequested=true;return 'pending';}p.rodId=rodId;delete p.pendingRodId;return 'equipped';}
 equipAppearance(id,value){const p=this.players.find(p=>p.id===id);if(!p)throw Error('Không tìm thấy người chơi.');const next=validateAppearance(value);if(this.activeFishingCycles.has(id)){p.pendingAppearance={...p.pendingAppearance,...next};return 'pending';}Object.assign(p,next);return 'equipped';}
 setFishingBalance(input){const balance=validateFishingBalance(input),enableAuto=balance.autoEquip&&!this.fishingBalance.autoEquip;this.fishingBalance=balance;for(const p of this.players){const active=this.activeFishingCycles.get(p.id);if(active){active.balanceChanged=true;if(enableAuto)active.enableAutoAfterCycle=true;continue;}const added=unlockFishingRods(p,balance);if(balance.autoEquip&&(added.length||enableAuto)&&!p.pendingRodId)this.equipRod(p.id,p.unlockedRods.at(-1));}return balance;}
 serialize(){return {schemaVersion:3,seatingConfigVersion:1,slotsCustomized:this.slotsCustomized,players:this.players.map(p=>({...p})),me:this.me,threshold:this.threshold,slots:this.slots,paused:this.paused,rngSeed:this.seed,fishingBalance:this.fishingBalance};}
}
