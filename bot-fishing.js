// Extra casts keep the bank alive; gameplay decides their area-specific full-pool eligibility.
// Scheduling uses its own stream; fish species still use the gameplay weighted RNG.
export const BOT_FISHING_CONFIG={fullInterval:7,smallRoundSeconds:24,smallIntervalMin:1,smallIntervalMax:3,retry:.5};
export class BotFishingScheduler{
 constructor(config={}){this.config={...BOT_FISHING_CONFIG,...config};this.reset();}
 reset(){this.seed=0x626f7473;this.nextFull=this.config.fullInterval;this.nextSmall=2;this.starts=new Map();}
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 choose(players,ctx){const eligible=players.filter(p=>{const a=ctx.actors.get(p.id);return a&&!a.route.length&&!ctx.busy(a);});if(!eligible.length)return null;
  const least=Math.min(...eligible.map(p=>this.starts.get(p.id)||0)),pool=eligible.filter(p=>(this.starts.get(p.id)||0)===least);return pool[Math.floor(this.random()*pool.length)];}
 update(t,game,ctx,attempt){if(game.paused||(t<this.nextFull&&t<this.nextSmall))return;const bots=game.players.filter(p=>p.id!==game.me);if(!bots.length)return;
  for(const id of this.starts.keys())if(!bots.some(p=>p.id===id))this.starts.delete(id);
  if(t>=this.nextFull){const p=this.choose(bots,ctx),ok=!!p&&attempt(p.id,false);this.nextFull=t+(ok?this.config.fullInterval:this.config.retry);if(ok)this.starts.set(p.id,(this.starts.get(p.id)||0)+1);}
  if(t>=this.nextSmall){const p=this.choose(bots,ctx),ok=!!p&&attempt(p.id,true);const gap=Math.max(this.config.smallIntervalMin,Math.min(this.config.smallIntervalMax,this.config.smallRoundSeconds/bots.length));this.nextSmall=t+(ok?gap*(.85+this.random()*.3):this.config.retry);if(ok)this.starts.set(p.id,(this.starts.get(p.id)||0)+1);}
 }
}
