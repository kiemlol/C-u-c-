export const CHARACTER_SKINS=['classic','blood-reaper'];
export const ROD_SKINS=['classic','blood-scythe'];
export function normalizeAppearance(p){
 p.skinId=CHARACTER_SKINS.includes(p.skinId)?p.skinId:'classic';p.rodSkinId=ROD_SKINS.includes(p.rodSkinId)?p.rodSkinId:'classic';
 if(p.pendingAppearance){if(CHARACTER_SKINS.includes(p.pendingAppearance.skinId))p.skinId=p.pendingAppearance.skinId;if(ROD_SKINS.includes(p.pendingAppearance.rodSkinId))p.rodSkinId=p.pendingAppearance.rodSkinId;}delete p.pendingAppearance;return p;
}
export function validateAppearance(value={}){if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Ngoại hình không hợp lệ.');const out={};if(value.skinId!==undefined){if(!CHARACTER_SKINS.includes(value.skinId))throw Error('Ngoại hình nhân vật không hợp lệ.');out.skinId=value.skinId;}if(value.rodSkinId!==undefined){if(!ROD_SKINS.includes(value.rodSkinId))throw Error('Ngoại hình cần không hợp lệ.');out.rodSkinId=value.rodSkinId;}return out;}
