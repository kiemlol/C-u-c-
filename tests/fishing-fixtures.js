import {defaultFishingBalance} from '../fishing-balance.js';
// Test-only deterministic odds. Production has no force-outcome or award fixture API.
export function outcomeBalance(outcome='SUCCESS'){const b=defaultFishingBalance();for(const r of Object.values(b.rods)){for(const k in r.missed)r.missed[k]=outcome==='MISSED'?100:0;for(const k in r.lineBreak)r.lineBreak[k]=outcome==='LINE_BREAK'?100:0;}return b;}
export const successSave=saved=>({...saved,fishingBalance:outcomeBalance()});
