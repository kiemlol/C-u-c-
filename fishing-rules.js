import {UPPER} from './world-config.js';
// One definition shared by gameplay, rig admission and camera scheduling.
export const BIG_FISH_MIN_SIZE=1.9;
export const isBigFish=fish=>!!fish&&fish.size>=BIG_FISH_MIN_SIZE;
export const RARITIES=['common','uncommon','rare','legendary','ancient','mythic'];
export const RARITY_NAMES={common:'Phổ biến',uncommon:'Hiếm',rare:'Quý hiếm',legendary:'Huyền thoại',ancient:'Cổ đại',mythic:'Thần thoại'};
export const rarityKey=fish=>RARITIES.find(k=>RARITY_NAMES[k]===fish?.rarity)||'common';
export const fishSizeClass=fish=>isBigFish(fish)?'large':fish?.size<1?'small':'medium';
// Seat geometry, not rank: a climber has no valid fishing zone.
export function fishingZoneAt(position){if(!position)return 'LOWER_RIVER';const {y,z}=position;if(y>5.8&&y<6.8&&z<=UPPER.front&&z>=UPPER.back)return 'UPPER_WATERFALL';if(Math.abs(y)<.6&&z>=-15)return 'LOWER_RIVER';return null;}

export const isRareFish=fish=>!!fish&&rarityKey(fish)!=='common';
export const isFeaturedFish=fish=>isBigFish(fish)||isRareFish(fish);
export const allowsFishingFailure=isFeaturedFish;
