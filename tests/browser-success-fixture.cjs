// Legacy rendering/camera tests intentionally exercise the SUCCESS path.
module.exports=async page=>page.evaluate(()=>{const b=JSON.parse(JSON.stringify(songMo.game.fishingBalance));for(const r of Object.values(b.rods)){for(const k in r.missed)r.missed[k]=0;for(const k in r.lineBreak)r.lineBreak[k]=0;}songMo.game.setFishingBalance(b);});
