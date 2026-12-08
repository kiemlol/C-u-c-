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

// Points are world-space extrema (body, name, rod, hook and actual fish Box3 corners).
export function fitDistance(points,target,right,up,back,fov,aspect,safe,min=26){
 const ty=Math.tan(fov*Math.PI/360),tx=ty*aspect,hw=(1-safe.left-safe.right)/2,hh=(1-safe.top-safe.bottom)/2;let distance=min;
 for(let i=0;i<points.length;i++){const p=points[i],x=p.x-target.x,y=p.y-target.y,z=p.z-target.z,depth=x*back.x+y*back.y+z*back.z;
 distance=Math.max(distance,depth+Math.abs(x*right.x+y*right.y+z*right.z)/(tx*hw*2),depth+Math.abs(x*up.x+y*up.y+z*up.z)/(ty*hh*2));}
 return distance*1.12;
}
