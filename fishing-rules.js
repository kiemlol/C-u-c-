// One definition shared by gameplay, rig admission and camera scheduling.
export const BIG_FISH_MIN_SIZE=1.9;
export const isBigFish=fish=>!!fish&&fish.size>=BIG_FISH_MIN_SIZE;
