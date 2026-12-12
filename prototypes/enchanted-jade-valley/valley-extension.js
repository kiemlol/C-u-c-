import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A downstream continuation, not a rescale of the approved lake and gorge.
// Clean matte card, the existing blue river and seven green contour inks.
// 52 unobstructed lower-bank clearings + the existing 8 upper-lake clearings.
export function buildValleyExtension({root,sheet,V,upperLakeShore}) {
 const first=root.children.length,start=44,end=120,length=end-start;
 const center=z=>4*Math.sin((z+7)/8.5);
 const dx=z=>4/8.5*Math.cos((z+7)/8.5);
 const frame=z=>({p:V(center(z),0,z),n:V(-1,0,dx(z)).normalize()});
 const bankColors=['#225c56','#36745e','#518c63','#6b9c69','#8eb675','#adc77d','#bcd48d'];
 // Each inner contour joins the corresponding original bank at z=44. The
 // far side stays broad enough for people; outer relief never crosses a seat.
 for(const side of [-1,1])for(let layer=0;layer<7;layer++)sheet((u,v)=>{
  const z=start+length*u,{p,n}=frame(z),fade=THREE.MathUtils.smoothstep(u,0,.12),
   inner=5.6+layer*.65+.15*Math.sin(18+layer)*(1-fade)+.13*Math.sin(z*.27+layer)*fade,
   originalOuter=21+3.5*Math.sin(7+side)-layer*.5,
   outer=THREE.MathUtils.lerp(originalOuter,23+2.2*Math.sin(u*7+side)-layer*.5,fade);
  p.addScaledVector(n,side*THREE.MathUtils.lerp(inner,outer,v));p.y=.6+layer*.19;
  return p;
 },160,5,bankColors[layer],.12);
 // The same stacked paper water cross-section and edge values as the old end.
 const water=(y,width,color,thickness)=>sheet((u,v)=>{
  const z=start+length*u,{p,n}=frame(z);const w=THREE.MathUtils.lerp(width,width+(y<.5?1.9:y<.7?1.7:0),THREE.MathUtils.smoothstep(u,0,.06));p.addScaledVector(n,(v-.5)*w);p.y=y;return p;
 },180,5,color,thickness);
 water(.42,9.8,'#b9d8cc',.16);water(.65,8.8,'#489fb5',.09);
 for(let l=0;l<3;l++)water(.72+l*.035,6.7-l*1.78,'#489fb5',.04);
 // Long, restrained cut-paper currents follow the bends, with no water shader.
 for(let i=0;i<7;i++)sheet((u,v)=>{
  const z=start+length*u,{p,n}=frame(z),r=(i-3)*.78+Math.sin(u*9+i)*.22;
  p.addScaledVector(n,r+(v-.5)*(.045+(i%3)*.035));p.y=.77+(i%3)*.025;return p;
 },180,1,['#a8dce0','#d6eeeb','#76c6d0'][i%3],.022);
 // Outer-bank folded shoulders frame alternating clearings. Their inner edge
 // stays outside the 52 standing areas instead of filling the shore with props.
 for(const [side,a,b,height,ink]of [[-1,46,72,3.1,'#6b9c69'],[1,63,91,4.0,'#518c63'],[-1,88,119,3.5,'#8eb675'],[1,104,124,2.7,'#6b9c69']])
  for(let layer=0;layer<4;layer++)sheet((u,v)=>{
   const z=THREE.MathUtils.lerp(a,b,u),{p,n}=frame(z),arch=Math.sin(u*Math.PI),
    inner=14.0+layer*.9+1.2*Math.sin(u*5+side),outer=23.5-layer*.45;
   p.addScaledVector(n,side*THREE.MathUtils.lerp(inner,outer,v));
   p.y=1.90+layer*.22+arch*Math.sin(v*Math.PI)*height*(1-layer*.16);return p;
  },62,8,layer===3?'#adc77d':ink,.09);
 const pieces=root.children.slice(first),byMaterial=new Map();
 for(const m of pieces){
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),materials=Array.isArray(m.material)?m.material:[m.material];
  for(const group of g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}]){
   const material=materials[group.materialIndex||0],part=new THREE.BufferGeometry();
   for(const [key,a]of Object.entries(g.attributes))part.setAttribute(key,new THREE.BufferAttribute(a.array.slice(group.start*a.itemSize,(group.start+group.count)*a.itemSize),a.itemSize));
   if(!byMaterial.has(material))byMaterial.set(material,[]);byMaterial.get(material).push(part);
  }
  g.dispose();root.remove(m);m.geometry.dispose();
 }
 for(const [material,parts]of byMaterial){const m=new THREE.Mesh(mergeGeometries(parts),material);m.name='downstream-paper-'+material.color.getHexString();m.userData.valleyExtension=true;m.castShadow=m.receiveShadow=true;root.add(m);parts.forEach(g=>g.dispose());}
 const lower=[];
 for(const side of [-1,1]){
  const path=new THREE.CatmullRomCurve3(Array.from({length:257},(_,i)=>{const z=49+i/256*67.5,{p,n}=frame(z);p.addScaledVector(n,side*10.35);p.y=1.80;return p;}));
  path.arcLengthDivisions=1024;path.updateArcLengths();
  for(let i=0;i<26;i++){
   const p=path.getPointAt(i/25),t=path.getUtoTmapping(i/25),z=49+t*67.5;
   lower.push({id:lower.length+1,region:'lower',position:p.toArray(),radius:.72,lookAt:[center(z),.8,z]});
  }
 }
 const upper=upperLakeShore.fishingClearings.map((c,i)=>({...c,id:53+i,region:'upper'}));
 const layout={capacity:60,lower,upper,extension:{startZ:start,endZ:end,addedLength:length},integration:'layout-only-no-game-state'};
 root.userData.fishingLayout=layout;
 return layout;
}

export function createFishingMarkers(root,layout){
 // One instanced draw for all 60 optional footprint rings; no player models.
 const g=new THREE.RingGeometry(.57,.72,16);g.rotateX(-Math.PI/2);
 const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#f4f1df',side:THREE.DoubleSide,depthWrite:false}),60),matrix=new THREE.Matrix4();
 [...layout.lower,...layout.upper].forEach((c,i)=>{matrix.makeTranslation(c.position[0],c.position[1]+.045,c.position[2]);m.setMatrixAt(i,matrix);});
 m.name='fishing-layout-60';m.visible=false;m.userData.fishingMarkers=true;m.renderOrder=2;root.add(m);return m;
}
