import {isBigFish} from './fishing-rules.js';
import {normalizeAppearance} from './appearance.js';
// One equipment catalogue: displayed stats describe the tables, never extra multipliers.
export const ROD_IDS=['bamboo','jade','cloud-dragon','divine-dragon'];
const missed=(common,rare,legend)=>({common,uncommon:rare,rare,legendary:legend,ancient:legend,mythic:legend});
const broken=(common,uncommon,rare,large,legendary,ancient,mythic)=>({common,uncommon,rare,large,legendary,ancient,mythic});
export const RODS=[
 {id:'bamboo',name:'Cần Trúc',level:1,strength:30,sensitivity:35,luck:20,multiplier:1,xp:0,missed:missed(8,12,18),lineBreak:broken(2,8,15,30,40,50,65),art:{body:'#aa8861',accent:'#dcc38b',ink:'#6e5841',motif:'bamboo',tip:[.02,3,0]}},
 {id:'jade',name:'Thanh Trúc',level:2,strength:50,sensitivity:55,luck:40,multiplier:1.15,xp:1500,missed:missed(6,9,13),lineBreak:broken(1.5,5,10,20,28,35,48),art:{body:'#5c9887',accent:'#c3cbbf',ink:'#365d58',motif:'segments',tip:[.045,3,0]}},
 {id:'cloud-dragon',name:'Long Vân',level:3,strength:75,sensitivity:80,luck:65,multiplier:1.35,xp:6000,missed:missed(4,6,9),lineBreak:broken(1,3,6,12,18,23,30),art:{body:'#3e6480',accent:'#d0bc80',ink:'#293f55',motif:'clouds',tip:[.025,3.04,0]}},
 {id:'divine-dragon',name:'Thần Long',level:4,strength:95,sensitivity:95,luck:90,multiplier:1.6,xp:20000,missed:missed(2,3,5),lineBreak:broken(.5,1.5,3,6,9,12,18),art:{body:'#593e44',accent:'#cfaa62',ink:'#303d43',motif:'dragon',tip:[.035,3.02,0]}}
];
export const rodById=id=>RODS.find(r=>r.id===id)||RODS[0];
const counters=['totalAttempts','successfulCatches','missedCatches','brokenLines','bigFishCaught','rareFishCaught'];
export function migrateFishingPlayer(player,catalog,balance){
 normalizeAppearance(player);
 const valid=(Array.isArray(player.catches)?player.catches:[]).filter(i=>Number.isInteger(i)&&catalog[i]);player.catches=valid;
 const legacy=!Number.isFinite(player.fishingXP)||player.fishingXP<0;
 player.fishingXP=legacy?valid.reduce((n,i)=>n+catalog[i].points,0):Math.floor(player.fishingXP);
 const historical={totalAttempts:valid.length,successfulCatches:valid.length,missedCatches:0,brokenLines:0,bigFishCaught:valid.filter(i=>isBigFish(catalog[i])).length,rareFishCaught:valid.filter(i=>catalog[i].rarity!=='Phổ biến').length};
 player.fishingStats=Object.fromEntries(counters.map(k=>[k,Number.isSafeInteger(player.fishingStats?.[k])&&player.fishingStats[k]>=0?player.fishingStats[k]:historical[k]]));
 const owned=new Set((Array.isArray(player.unlockedRods)?player.unlockedRods:[]).filter(id=>ROD_IDS.includes(id)));owned.add('bamboo');for(const r of RODS)if(player.fishingXP>=balance.rods[r.id].xp)owned.add(r.id);
 player.unlockedRods=ROD_IDS.filter(id=>owned.has(id));
 const hadRod=ROD_IDS.includes(player.rodId)&&owned.has(player.rodId);player.rodId=hadRod?player.rodId:'bamboo';
 if(!hadRod&&balance.autoEquip)player.rodId=player.unlockedRods.at(-1);
 if(owned.has(player.pendingRodId))player.rodId=player.pendingRodId;delete player.pendingRodId;return player;
}
export function unlockFishingRods(player,balance){const added=[];for(const r of RODS)if(player.fishingXP>=balance.rods[r.id].xp&&!player.unlockedRods.includes(r.id)){player.unlockedRods.push(r.id);added.push(r.id);}player.unlockedRods.sort((a,b)=>ROD_IDS.indexOf(a)-ROD_IDS.indexOf(b));return added;}
