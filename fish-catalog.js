import {RARE_FISH} from './rare-fish.js';
const original=[{name:'Cá diếc',icon:'🐟',points:45,rarity:'Phổ biến',color:'#9cbb9e'},{name:'Cá chép',icon:'🐠',points:80,rarity:'Phổ biến',color:'#d6a265'},{name:'Cá rô',icon:'🐟',points:60,rarity:'Phổ biến',color:'#93afa9'},{name:'Cá hồi',icon:'🐠',points:140,rarity:'Hiếm',color:'#d19b91'},{name:'Cá koi',icon:'🐡',points:220,rarity:'Quý hiếm',color:'#caad68'},{name:'Cá rồng',icon:'🐉',points:400,rarity:'Huyền thoại',color:'#b2a3c2'}];
export const FISH=original.map((f,i)=>({...f,size:[0.7, 1.05, 0.8, 1.3, 1.2, 2][i],weight:[22,19,18,12,8,3][i]})).concat([
{name:'Cá bảy màu',icon:'🐟',size:0.55,points:35,rarity:'Phổ biến',color:'#ba82aa',weight:8},
{name:'Cá trê',icon:'🐟',size:1.5,points:180,rarity:'Hiếm',color:'#5a8893',weight:6},
{name:'Cá lóc hoàng đế',icon:'🐟',size:1.9,points:320,rarity:'Quý hiếm',color:'#517e68',weight:3},
{name:'Cá tầm bạch kim',icon:'🐟',size:2.35,points:550,rarity:'Huyền thoại',color:'#8baabd',weight:1.5},
{name:'Cá hải tượng đỏ',icon:'🐟',size:2.8,points:800,rarity:'Huyền thoại',color:'#b5755c',weight:0.9},
{name:'Long ngư hắc kim',icon:'🐟',size:3.2,points:1200,rarity:'Thần thoại',color:'#475d70',weight:0.6},
],RARE_FISH);

const ids=['crucian-carp','common-carp','perch','salmon','koi','dragonfish','guppy','catfish','emperor-snakehead','platinum-sturgeon','red-arapaima','black-gold-dragonfish'];
const indices=[12,18,14,42,65,83,10,47,68,86,89,96,91,97,99,92,98,100,93,97,99,98,100,99];
const ranks={'Phổ biến':'C','Hiếm':'B','Quý hiếm':'A','Huyền thoại':'S','Cổ đại':'SS','Thần thoại':'SSS'};
FISH.forEach((f,i)=>Object.assign(f,{id:f.id||ids[i],rank:ranks[f.rarity],rarityIndex:indices[i]}));
