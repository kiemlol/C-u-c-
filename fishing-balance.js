import {RODS,ROD_IDS,rodById} from './fishing-rods.js';
import {RARITIES,rarityKey,isBigFish} from './fishing-rules.js';
export const LOWER_RIVER='LOWER_RIVER',UPPER_WATERFALL='UPPER_WATERFALL';
export const ZONES=[LOWER_RIVER,UPPER_WATERFALL];
export function freezeDeep(value){if(value&&typeof value==='object'){Object.values(value).forEach(freezeDeep);Object.freeze(value);}return value;}
export function defaultFishingBalance(){return {zones:{LOWER_RIVER:{common:75,uncommon:15,rare:6,legendary:2.5,ancient:1,mythic:.5},UPPER_WATERFALL:{common:55,uncommon:23,rare:12,legendary:6,ancient:2.5,mythic:1.5}},rods:Object.fromEntries(RODS.map(r=>[r.id,{luck:r.multiplier,xp:r.xp,missed:{...r.missed},lineBreak:{...r.lineBreak}}])),autoEquip:true};}
function number(n,low,high,label){if(typeof n!=='number'||!Number.isFinite(n)||n<low||n>high)throw Error(`${label}: cần số từ ${low} đến ${high}.`);}
export function validateFishingBalance(input){
 if(!input||typeof input.autoEquip!=='boolean')throw Error('Cấu hình câu cá không hợp lệ.');
 for(const zone of ZONES){const weights=input.zones?.[zone];for(const key of RARITIES)number(weights?.[key],0,100,`${zone} / ${key}`);if(!RARITIES.some(k=>weights[k]>0))throw Error('Tổng trọng số khu vực phải lớn hơn 0.');if(weights.common+weights.uncommon+weights.rare<=0)throw Error('Cần trọng số cho cá phổ biến, hiếm hoặc quý hiếm để câu khi khóa cá lớn.');}
 let previous=-1;for(const id of ROD_IDS){const r=input.rods?.[id];number(r?.luck,.01,10,'Hệ số may mắn');number(r?.xp,0,1000000000,'Ngưỡng XP');if(!Number.isInteger(r.xp)||r.xp<=previous||id==='bamboo'&&r.xp!==0)throw Error('Ngưỡng XP phải tăng theo cấp; Cần Trúc bắt đầu ở 0.');previous=r.xp;for(const key of RARITIES){number(r.missed?.[key],0,100,'Tỷ lệ hụt');number(r.lineBreak?.[key],0,100,'Tỷ lệ đứt dây');}number(r.lineBreak?.large,0,100,'Đứt dây cá lớn');}
 return freezeDeep(JSON.parse(JSON.stringify(input)));
}
export const DEFAULT_FISHING_BALANCE=validateFishingBalance(defaultFishingBalance());
export function rodSnapshot(rodId,balance=DEFAULT_FISHING_BALANCE){const r=rodById(rodId),b=balance.rods[r.id];return freezeDeep({id:r.id,name:r.name,level:r.level,strength:r.strength,sensitivity:r.sensitivity,luck:r.luck,multiplier:b.luck,missed:{...b.missed},lineBreak:{...b.lineBreak}});}
export function fishingDistribution(catalog,{zone=LOWER_RIVER,rodId='bamboo',balance=DEFAULT_FISHING_BALANCE,smallOnly=false,locked=false}={}){
 const grouped=new Map();for(const fish of catalog){if(!(fish.weight>0)||((smallOnly||locked)&&isBigFish(fish)))continue;const key=rarityKey(fish);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(fish);}
 const zoneWeights=balance.zones[zone];if(!zoneWeights)throw Error('Khu vực câu cá không hợp lệ.');
 const luck=balance.rods[rodById(rodId).id].luck,groups=[];let total=0;
 for(const key of RARITIES){const species=grouped.get(key),weight=zoneWeights[key]*(key==='common'?1:luck);if(!species?.length||weight<=0)continue;total+=weight;groups.push({key,weight,species,speciesWeight:species.reduce((n,f)=>n+f.weight,0)});}
 for(const group of groups)group.probability=group.weight/total;return groups;
}
export function selectFishingFish(catalog,random,options){const groups=fishingDistribution(catalog,options);if(!groups.length)return null;let r=random(),group=groups.at(-1);for(const g of groups){r-=g.probability;if(r<0){group=g;break;}}r=random()*group.speciesWeight;let fish=group.species.at(-1);for(const f of group.species){r-=f.weight;if(r<0){fish=f;break;}}return {fish,group:group.key,groupProbability:group.probability,speciesProbability:fish.weight/group.speciesWeight};}
