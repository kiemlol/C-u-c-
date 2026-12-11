import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rear-only bank: start behind the two outer cliff shoulders and wrap around
// the back of the lake. Keep the entire original lake/cliff frontage empty.
export function buildUpperLakeShore({root,sheet,V}){
 root.updateMatrixWorld(true);
 const first=root.children.length,inherited=root.children.filter(m=>m.isMesh),ray=new THREE.Raycaster(),start=Math.PI-.55,end=Math.PI*2+.55;
 const mix=THREE.MathUtils.lerp,gauss=(t,c,s)=>Math.exp(-(((t-c)/s)**2));
 function waterEdge(t){const a=mix(start,end,t),z=Math.sin(a)*8.9,x=Math.cos(a)*11.3*(1+.035*Math.sin(a*5+.5));return V(x*(1+.10*Math.sin(z*.45)),9.23,z-22);}
 function bank(t){const p=waterEdge(t),a=waterEdge(Math.max(0,t-.0002)),b=waterEdge(Math.min(1,t+.0002)),n=V(b.z-a.z,0,a.x-b.x).normalize();
  // Turn both terminal cross-sections toward the rear, not onto the rock caps.
  const turn=gauss(t,0,.10)+gauss(t,1,.10);n.z-=turn*(Math.max(0,n.z)+.16);n.normalize();
  const width=2.8+2.1*Math.sin(t*Math.PI)**.55+1.10*gauss(t,.22,.13)+1.20*gauss(t,.77,.12)+.28*Math.sin(t*19)*Math.sin(t*Math.PI);
  return {p,n,width};}
 function surface(t,v){const {p,n,width}=bank(t);p.addScaledVector(n,.14+v*width);p.y=9.23+.030*Math.sin(t*11)*Math.sin(v*Math.PI)**2+.025*v;return p;}
 // Cache the contact with inherited terrain before adding the new bank.
 const feet=[];for(let i=0;i<=112;i++){const t=i/112,{p,n,width}=bank(t),foot=p.clone().addScaledVector(n,width+1.6+.30*Math.sin(t*13));ray.set(V(foot.x,55,foot.z),V(0,-1,0));const hits=ray.intersectObjects(inherited,false);foot.y=Math.min(8.1,(hits[0]?.point.y??1.3)-.045);feet.push(foot);}
 function foot(t){const q=t*112,i=Math.min(111,Math.floor(q));return feet[i].clone().lerp(feet[i+1],q-i);}
 // The land has paper depth: a soil lamina, grass surface, then narrow outer
 // folds returning to the terrain. The open centre is never filled by a disk.
 sheet((t,v)=>{const p=surface(t,v);p.y-=.13;return p;},144,9,'#989779',.12);
 sheet(surface,144,10,'#8ba46b',.095);
 // Low sloping beach lip meets the water's existing y=9.125 surface.
 sheet((t,v)=>{const {p,n}=bank(t);p.addScaledVector(n,mix(-.12,.48,v));p.y=mix(9.105,surface(t,0).y+.015,v);return p;},144,4,'#acb681',.045);
 // Three softly tapered meadow cutouts break up the broad standing ground;
 // no continuous pale racetrack and no markers painted on the fishing places.
 for(const [a,b,color]of [[.04,.31,'#a1b579'],[.36,.64,'#98ae73'],[.69,.96,'#a7b982']])sheet((u,v)=>{
  const t=mix(a,b,u),centre=.36+.055*Math.sin(t*14),half=.015+(.18+.025*Math.sin(t*21))*Math.sin(u*Math.PI)**.70,p=surface(t,centre+(v-.5)*2*half);
  p.y+=.078;return p;
 },48,5,color,.035);
 const cuts=[0,.16,.40,.72,1],colors=['#87956a','#79845f','#6c7b5a','#5b7054'];
 for(let i=0;i<cuts.length-1;i++)sheet((t,v)=>{
  const s=mix(cuts[i],cuts[i+1],v),top=surface(t,1),bottom=foot(t),p=top.clone().lerp(bottom,s);
  p.y+=Math.sin(s*Math.PI)*.06*Math.sin(t*17);return p;
 },112,4,colors[i],.065);
 const pieces=root.children.slice(first);for(const m of pieces){m.name='upper-lake-shore-land';m.userData.upperLakeShore=true;m.userData.shoreSurface=true;}
 const treeSites=[surface(.25,.82),surface(.75,.83)].map((p,i)=>[p.x,p.y+.08,p.z,i?.60:.65]);
 const fishingClearings=[.07,.13,.19,.43,.57,.69,.81,.93].map((t,i)=>{const {width}=bank(t),p=surface(t,Math.max(.32,1.45/width)+(i===0?.65/width:0));return {position:[p.x,p.y+.11,p.z],radius:1.05,bankWidth:width,lookAt:[waterEdge(t).x,9.125,waterEdge(t).z]};});
 const metadata={waterLevel:9.125,landLevel:9.23,frontageReservedFromZ:-17.0,bankStartAngle:start,bankEndAngle:end,treeSites,fishingClearings};
 root.userData.upperLakeShore=metadata;
 return metadata;
}

// Only the two NEW trees are batched. Existing trees retain their construction,
// materials and batches. Keep all thin card faces, normals and UVs intact.
export function batchUpperLakeShoreTrees(root,pieces){
 const byMaterial=new Map();let removedDegenerateTriangles=0;
 for(const m of pieces){if(!m.isMesh)continue;m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
  const materials=Array.isArray(m.material)?m.material:[m.material],groups=Array.isArray(m.material)&&g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];
  for(const group of groups){
   const material=materials[group.materialIndex||0],part=new THREE.BufferGeometry(),p=g.attributes.position,keep=[];
   // The inherited leaf recipe closes zero-width paper tips with zero-area
   // triangles. Remove those only from the two newly added trees, preserving
   // every visible face and all existing tree geometry in the scene.
   for(let k=group.start;k<group.start+group.count;k+=3){const a=V3(k),b=V3(k+1).sub(a),c=V3(k+2).sub(a);if(b.cross(c).lengthSq()<1e-14){removedDegenerateTriangles++;continue;}keep.push(k,k+1,k+2);}
   function V3(k){return new THREE.Vector3(p.getX(k),p.getY(k),p.getZ(k));}
   if(!keep.length)continue;
   for(const [key,a]of Object.entries(g.attributes)){const data=new a.array.constructor(keep.length*a.itemSize);keep.forEach((n,i)=>{for(let j=0;j<a.itemSize;j++)data[i*a.itemSize+j]=a.array[n*a.itemSize+j];});part.setAttribute(key,new THREE.BufferAttribute(data,a.itemSize,a.normalized));}
   if(!byMaterial.has(material))byMaterial.set(material,[]);byMaterial.get(material).push(part);
  }
  g.dispose();root.remove(m);m.geometry.dispose();
 }
 root.userData.upperLakeShore.removedDegenerateTreeTriangles=removedDegenerateTriangles;
 for(const [material,parts]of byMaterial){const m=new THREE.Mesh(mergeGeometries(parts,false),material);m.castShadow=m.receiveShadow=true;m.name='upper-lake-shore-tree';m.userData.upperLakeShore=true;root.add(m);parts.forEach(g=>g.dispose());}
}
