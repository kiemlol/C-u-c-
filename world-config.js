export const ROOM_CAPACITY=60;
export const RIVER_END=230;
export const GROUND_END=290;
// Standing puppets need more vertical separation than the former seated models.
// Keep all six existing upper positions inside the same -28..-15 paper deck.
export const upperSeatZ=(index,count)=>-19.5-Math.floor(index/2)*(count>4?3.8:4.8);
