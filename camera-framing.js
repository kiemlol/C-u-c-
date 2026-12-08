// Aim in river coordinates. HUD space is handled by the projection, never a fixed world-space offset.
export function cameraFraming({riverX,actorX=null,portrait=false,cinema=false,width,sidebarLeft=width}){
 const usable=cinema?width:Math.min(width,Math.max(width*.45,sidebarLeft-12));
 const center=cinema?.5:usable/(2*width);
 if(actorX===null)return {x:riverX,screenCenter:center,distance:108};
 const bank=Math.sign(actorX-riverX);
 // With the HUD hidden, preserve the opposite bank and stop spending the frame on outer woods.
 const x=cinema?riverX+bank*.8:portrait?actorX-bank*2.5:riverX+bank*1.3;
 return {x,screenCenter:center,distance:cinema?58:portrait?64:68};
}
