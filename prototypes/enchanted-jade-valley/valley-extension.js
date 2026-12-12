import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildDownstreamLandscape } from './downstream-landscape.js';

// A downstream continuation, not a rescale of the approved lake and gorge.
// Clean matte card, the existing blue river and seven green contour inks.
// 52 unobstructed lower-bank clearings + the existing 8 upper-lake clearings.
export function buildValleyExtension({root,sheet,mat,V,upperLakeShore,countPaper=()=>{}}) {
 const first=root.children.length,start=44,end=120,length=end-start;
 const center=z=>4*Math.sin((z+7)/8.5);
 const dx=z=>4/8.5*Math.cos((z+7)/8.5);
 const frame=z=>({p:V(center(z),0,z),n:V(-1,0,dx(z)).normalize()});
 const bankColors=['#225c56','#36745e','#518c63','#6b9c69','#8eb675','#adc77d','#bcd48d'];
 // A continuous sculpted relief replaces the four detached, open-ended wedges.
 // The standing corridor remains level; broad hill shoulders rise beyond it.
 const gauss=(z,c,w)=>Math.exp(-(((z-c)/w)**2));
 function outerAt(side,z,layer=0){
  const u=(z-start)/length,fade=THREE.MathUtils.smoothstep(u,0,.12),original=21+3.5*Math.sin(7-side)-layer*.5;
  return THREE.MathUtils.lerp(original,23+1.5*Math.sin(u*7+side)+1.0*Math.sin(u*13-side)-layer*.5,fade);
 }
 function relief(side,z,r){
  const envelope=THREE.MathUtils.smoothstep(z,44,51)*(1-THREE.MathUtils.smoothstep(z,109,120)),outer=outerAt(side,z,6),t=THREE.MathUtils.clamp((r-12.5)/(outer-12.5),0,1),
   peaks=side<0?4.4*gauss(z,56,10)+2.8*gauss(z,82,11)+4.8*gauss(z,107,12):3.5*gauss(z,64,13)+4.9*gauss(z,90,11)+2.8*gauss(z,116,10);
  const crest=side<0?.44+.15*Math.sin(z*.089):.55+.14*Math.cos(z*.077),shaped=Math.exp(-(((t-crest)/.32)**2));
  return envelope*Math.sin(t*Math.PI)**1.05*shaped*peaks;
 }
 function offsetPoint(side,z,r){const {p,n}=frame(z),saturated=r<=11.5?r:11.5+2.5*Math.tanh((r-11.5)/2.5),rz=THREE.MathUtils.lerp(r,saturated,THREE.MathUtils.smoothstep(z,44,51));p.x+=n.x*side*r;p.z+=n.z*side*rz;return p;}
 function terrainPoint(side,z,r){const p=offsetPoint(side,z,r);p.y=1.80+relief(side,z,r);return p;}
 const topBankMeshes=[];
 for(const side of [-1,1])for(let layer=0;layer<7;layer++){const m=sheet((u,v)=>{
  const z=start+length*u,{p,n}=frame(z),fade=THREE.MathUtils.smoothstep(u,0,.12),
   inner=5.6+layer*.65+.15*Math.sin(18+layer)*(1-fade)+(.16*Math.sin(z*.27+layer)+.12*Math.sin(z*.51))*fade-(layer===6?.30*fade:0),
   r=v<=3/7?THREE.MathUtils.lerp(inner,12.5,v*7/3):THREE.MathUtils.lerp(12.5,outerAt(side,z,layer),(v-3/7)*7/4);
  const q=offsetPoint(side,z,r);q.y=.6+layer*.19+relief(side,z,r);return q;
 },160,7,bankColors[layer],.12);if(layer===6)topBankMeshes.push(m);}
 root.updateMatrixWorld(true);const patchRay=new THREE.Raycaster();
 // Organic meadow inlays follow the folds and vary their width and colour.
 // They are surfaces of the same landform, never separate oval hill stacks.
 for(const [side,a,b,r,w,ink]of [[-1,46,70,15.4,4.0,'#8eb675'],[1,52,79,16.3,3.8,'#8eb675'],[-1,71,97,15.5,3.6,'#adc77d'],[1,82,103,16.5,4.3,'#8eb675'],[-1,96,119.8,15.3,4.1,'#8eb675'],[1,105,119.8,15.0,3.4,'#adc77d']])sheet((u,v)=>{
  const z=THREE.MathUtils.lerp(a,b,u),width=(.04+.96*Math.sin(u*Math.PI)**.70)*w,p=terrainPoint(side,z,r+(v-.5)*width+.35*Math.sin(u*7));patchRay.set(V(p.x,35,p.z),V(0,-1,0));const hit=patchRay.intersectObjects(topBankMeshes,false)[0];if(hit)p.y=hit.point.y+.055;else p.y+=.055;return p;
 },48,5,ink,.035);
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
 const terrainMeshes=root.children.slice(first);for(const m of terrainMeshes)m.userData.downstreamTerrain=true;
 buildDownstreamLandscape({root,sheet,mat,V,frame,terrainPoint,layout,terrainMeshes,countPaper});
 const pieces=root.children.slice(first),byMaterial=new Map();
 for(const m of pieces){
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),materials=Array.isArray(m.material)?m.material:[m.material];
  for(const group of g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}]){
   const material=materials[group.materialIndex||0],part=new THREE.BufferGeometry();
   for(const [key,a]of Object.entries(g.attributes))part.setAttribute(key,new THREE.BufferAttribute(a.array.slice(group.start*a.itemSize,(group.start+group.count)*a.itemSize),a.itemSize));
   const kind=m.userData.downstreamTerrain?'terrain':'decor',key=material.uuid+'-'+kind;if(!byMaterial.has(key))byMaterial.set(key,{material,kind,parts:[]});byMaterial.get(key).parts.push(part);
  }
  g.dispose();root.remove(m);m.geometry.dispose();
 }
 for(const {material,kind,parts}of byMaterial.values()){const m=new THREE.Mesh(mergeGeometries(parts),material);m.name='downstream-paper-'+material.color.getHexString();m.userData.valleyExtension=true;m.userData.downstreamTerrain=kind==='terrain';m.userData.downstreamDecor=kind==='decor';m.castShadow=m.receiveShadow=true;root.add(m);parts.forEach(g=>g.dispose());}
 return layout;
}

export function createFishingMarkers(root,layout){
 // One instanced draw for all 60 optional footprint rings; no player models.
 const g=new THREE.RingGeometry(.57,.72,16);g.rotateX(-Math.PI/2);
 const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#f4f1df',side:THREE.DoubleSide,depthWrite:false}),60),matrix=new THREE.Matrix4();
 [...layout.lower,...layout.upper].forEach((c,i)=>{matrix.makeTranslation(c.position[0],c.position[1]+.045,c.position[2]);m.setMatrixAt(i,matrix);});
 m.name='fishing-layout-60';m.visible=false;m.userData.fishingMarkers=true;m.renderOrder=2;root.add(m);return m;
}
