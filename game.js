import {RARE_FISH} from './rare-fish.js';
import {ROOM_CAPACITY} from './world-config.js';
import {isBigFish} from './fishing-rules.js';
const original=[{name:'Cá diếc',icon:'🐟',points:45,rarity:'Phổ biến',color:'#9cbb9e'},{name:'Cá chép',icon:'🐠',points:80,rarity:'Phổ biến',color:'#d6a265'},{name:'Cá rô',icon:'🐟',points:60,rarity:'Phổ biến',color:'#93afa9'},{name:'Cá hồi',icon:'🐠',points:140,rarity:'Hiếm',color:'#d19b91'},{name:'Cá koi',icon:'🐡',points:220,rarity:'Quý hiếm',color:'#caad68'},{name:'Cá rồng',icon:'🐉',points:400,rarity:'Huyền thoại',color:'#b2a3c2'}];
export const FISH=original.map((f,i)=>({...f,size:[0.7, 1.05, 0.8, 1.3, 1.2, 2][i],weight:[22,19,18,12,8,3][i]})).concat([
{name:'Cá bảy màu',icon:'🐟',size:0.55,points:35,rarity:'Phổ biến',color:'#ba82aa',weight:8},
{name:'Cá trê',icon:'🐟',size:1.5,points:180,rarity:'Hiếm',color:'#5a8893',weight:6},
{name:'Cá lóc hoàng đế',icon:'🐟',size:1.9,points:320,rarity:'Quý hiếm',color:'#517e68',weight:3},
{name:'Cá tầm bạch kim',icon:'🐟',size:2.35,points:550,rarity:'Huyền thoại',color:'#8baabd',weight:1.5},
{name:'Cá hải tượng đỏ',icon:'🐟',size:2.8,points:800,rarity:'Huyền thoại',color:'#b5755c',weight:0.9},
{name:'Long ngư hắc kim',icon:'🐟',size:3.2,points:1200,rarity:'Thần thoại',color:'#475d70',weight:0.6},
],RARE_FISH);
const SMALL_FISH=FISH.filter(f=>!isBigFish(f));
const initial=[['Linh Mây',1850,'#d8b385'],['Cáo Nhỏ',1620,'#cba38c'],['Minh Anh',1340,'#b3c2a4'],['Mộc Miên',920,'#bec9ac'],['Gió Hạ',780,'#b7c7c6'],['An Nhiên',650,'#d6c294'],['Bông Gòn',540,'#c8a9b1'],['Khoai Tây',460,'#a5b7cc'],['Mèo Lười',380,'#cbb894'],['Trà Đào',290,'#cfaaa2'],['Nắng Mai',210,'#c9c89c'],['Mít Nhỏ',150,'#9bb8a3']];
export class FishingGame{
 constructor(saved){this.players=saved?.players?.length?saved.players:initial.map(([name,score,color],id)=>({id,name,score,color,catches:[]}));this.nextId=Math.max(...this.players.map(p=>p.id))+1;this.me=saved?.me??null;this.threshold=saved?.threshold??1000;this.slots=saved?.slots??3;this.seed=824;this.paused=saved?.paused??false;this.activeFishingCycles=new Map();this.nextFishingCycleId=0;this.bigFishOwnerId=null;this.bigFishCycleId=null;this.recalculate();}
 random(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296;}
 recalculate(){this.players.sort((a,b)=>b.score-a.score||a.id-b.id);this.players.forEach((p,i)=>{p.rank=i+1;p.upper=i<this.slots&&p.score>=this.threshold;});}
 addPlayer(name){name=String(name).trim();if(!name||name.length>18)throw Error('Tên người chơi phải có 1–18 ký tự.');if(this.players.length>=ROOM_CAPACITY)throw Error('Bến đã đủ '+ROOM_CAPACITY+' người.');const p={id:this.nextId++,name,score:0,color:'#6e9986',catches:[]};this.players.push(p);this.recalculate();return p;}
 join(name){name=name.trim();if(!name)throw Error('Nhập tên của bạn để chọn chỗ câu nhé.');if(this.me!==null)return this.players.find(p=>p.id===this.me);const p=this.addPlayer(name);this.me=p.id;return p;}
 points(id,amount){const p=this.players.find(p=>p.id===id);if(!p)throw Error('Không tìm thấy người chơi.');p.score=Math.max(0,p.score+amount);this.recalculate();return p;}
 get bigFishLocked(){return this.bigFishOwnerId!==null;}
 rollFish({smallOnly=false}={}){this.sweepFishing();const allowed=smallOnly||this.bigFishLocked?SMALL_FISH:FISH;let r=this.random()*allowed.reduce((n,f)=>n+f.weight,0);for(const f of allowed){r-=f.weight;if(r<0)return f;}return allowed.at(-1);}
 beginFishing(id,spec,at){
  this.sweepFishing();
  if(!this.players.some(p=>p.id===id)||!FISH.includes(spec)||this.activeFishingCycles.has(id)||(isBigFish(spec)&&this.bigFishLocked))return null;
  const cycle={id:++this.nextFishingCycleId,ownerId:id,spec,at,awarded:false};
  this.activeFishingCycles.set(id,cycle);
  if(isBigFish(spec)){this.bigFishOwnerId=id;this.bigFishCycleId=cycle.id;}
  return cycle;
 }
 endFishing(id,cycleId){const cycle=this.activeFishingCycles.get(id);if(!cycle||cycle.id!==cycleId)return false;this.activeFishingCycles.delete(id);if(this.bigFishOwnerId===id&&this.bigFishCycleId===cycleId){this.bigFishOwnerId=null;this.bigFishCycleId=null;}cycle.onEnd?.();return true;}
 cancelFishing(id,cycleId=this.activeFishingCycles.get(id)?.id){return this.endFishing(id,cycleId);}
 sweepFishing(){for(const [id,cycle] of this.activeFishingCycles)if(!this.players.some(p=>p.id===id))this.endFishing(id,cycle.id);}
 resetFishing(){for(const [id,cycle] of this.activeFishingCycles)this.endFishing(id,cycle.id);this.bigFishOwnerId=null;this.bigFishCycleId=null;}

 landFish(id,fish){const p=this.players.find(p=>p.id===id),i=FISH.indexOf(fish);if(!p||i<0)throw Error('Mẻ cá không hợp lệ');p.catches.push(i);this.points(id,fish.points);return fish;}
 catch(id){return this.landFish(id,this.rollFish());}
 serialize(){return {players:this.players,me:this.me,threshold:this.threshold,slots:this.slots,paused:this.paused};}
}
