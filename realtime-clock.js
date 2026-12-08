// Wall time catch-up with bounded fixed work; offline __papercraft.step stays unchanged.
export class RealtimeClock{
 constructor({step=1/60,maxElapsed=1}={}){this.step=step;this.maxElapsed=maxElapsed;this.reset();}
 reset(){this.pending=0;}
 advance(elapsed,update){this.pending+=Math.min(this.maxElapsed,Math.max(0,Number.isFinite(elapsed)?elapsed:0));let count=0;while(this.pending+1e-10>=this.step){update(this.step);this.pending-=this.step;count++;}return count;}
}
