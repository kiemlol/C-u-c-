import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Reference study: uneven taupe/blue-grey escarpments, ledges, talus and a blue
// spillway. All volumes are assembled from thin folded sheets and cut caps.
// Camera, lighting, distant terrain and the botanical library stay in scene.js.
export function buildReferenceGorge({root,sheet,cutout,ribbon,curve,mat,V,countPaper}){
 const first=root.children.length;
 const stone=['#8d8980','#a49b8c','#b3a38c','#777b80','#666d78','#96938c'];
 const lerp=THREE.MathUtils.lerp;
 const plans=[
  [[-.56,-.45],[.25,-.54],[.53,-.26],[.45,.40],[.08,.47],[-.45,.38]],
  [[-.49,-.50],[.43,-.43],[.54,.04],[.27,.47],[-.21,.55],[-.56,.17]],
  [[-.55,-.37],[.08,-.57],[.47,-.39],[.51,.35],[-.14,.49],[-.49,.20]],
  [[-.47,-.51],[.36,-.48],[.56,-.04],[.39,.44],[-.36,.40],[-.58,.05]]
 ];
 const profile=(values,v)=>{const q=v*(values.length-1),i=Math.min(values.length-2,Math.floor(q));return lerp(values[i],values[i+1],q-i);};
 function slab(fn,points,ink,offset=.07,normal=V(0,0,1)){
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false});
  const a=g.attributes.position;
  for(let k=0;k<a.count;k++){const u=a.getX(k),v=a.getY(k),t=a.getZ(k),p=fn(u,v);p.addScaledVector(normal,t+offset);a.setXYZ(k,p.x,p.y,p.z);}
  g.computeVertexNormals();const m=new THREE.Mesh(g,mat(ink));m.castShadow=m.receiveShadow=true;root.add(m);countPaper();return m;
 }
 function rock(x,z,w,d,top,base,seed,grass=true){
  const plan=plans[seed%plans.length].map(([a,b],j)=>[a*(1+.09*Math.sin(seed*1.9+j*2.1)),b*(1+.10*Math.cos(j*2.3+seed))]),
   chips=plan.map((_,j)=>(Math.sin(j*2.2+seed)*.29+Math.cos(j*1.4+seed)*.12)*Math.min(1,(top-base)/3)),
   leanX=.16*Math.sin(seed*1.4),leanZ=.19*Math.cos(seed*1.9),
   edge=(j,v)=>{
    const n=j%plan.length,p=plan[n],s=1+.055*(1-v),scale=Math.min(1,(top-base)/4),
     cutX=profile([.16*Math.sin(seed+n),-.36*Math.sin(n*2.8+seed),.26*Math.cos(n*1.7+seed),0],v)*scale,
     cutZ=profile([.20*Math.cos(seed+n),.40*Math.cos(n*2.1+seed),-.30*Math.sin(n*1.8+seed),0],v)*scale;
    return V(x+p[0]*w*s+leanX*v+cutX,lerp(base,top+chips[n],v),z+p[1]*d*s+leanZ*v+cutZ);
   };
  for(let j=0;j<plan.length;j++){
   const face=(u,v)=>{
    const a=edge(j,v),b=edge(j+1,v),p=a.lerp(b,u),n=V(-(b.z-edge(j,v).z),0,b.x-edge(j,v).x).normalize();
    const crease=(Math.abs(v-(.24+u*.35))-.20)*.12*Math.sin(seed+j);
    return p.addScaledVector(n,crease);
   };
   const ink=stone[(j+seed*2)%stone.length],aa=edge(j,.5),bb=edge(j+1,.5),normal=V(bb.z-aa.z,0,aa.x-bb.x).normalize();
   if(top-base>3){
    // Three asymmetric cut faces share broken diagonal joins. Separate sheets
    // retain hard fold normals; the result is a fractured scarp, not a smooth
    // extruded polygon column or an applied arrow-shaped decoration.
    const h=.25+.07*Math.sin(seed+j*1.7),k=.63+.08*Math.cos(seed*1.3+j),
     low=[[0,h-.07],[.43,h+.09],[1,h-.03]],high=[[0,k+.06],[.62,k-.08],[1,k+.03]],
     panels=[[[0,0],[1,0],...low.slice().reverse()],[...low,...high.slice().reverse()],[...high,[1,1],[0,1]]];
    for(let n=0;n<panels.length;n++)slab(face,panels[n],n===1?stone[(j+seed*2+(seed%2?1:5))%stone.length]:ink,.018+n*.016,normal);
   }else sheet(face,3,5,ink,.060);
  }
  // Two tightly laminated, chipped crown cards share the wall's uneven edge.
  for(let layer=0;layer<2;layer++){
   const k=1-layer*.035,points=plan.map(([a,b])=>[x+a*w*k+leanX,-(z+b*d*k+leanZ)]),m=cutout(points,stone[(seed+layer+1)%stone.length],.055);
   m.rotation.x=-Math.PI/2;m.position.y=top+layer*.060;m.updateMatrix();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.rotation.set(0,0,0);
   const a=m.geometry.attributes.position;
   for(let n=0;n<a.count;n++){let near=0,best=Infinity;for(let j=0;j<points.length;j++){const q=(a.getX(n)-points[j][0])**2+(a.getZ(n)+points[j][1])**2;if(q<best){near=j;best=q;}}a.setY(n,a.getY(n)+chips[near]);}
   m.geometry.computeVertexNormals();
  }
  if(grass&&seed%3!==1){
   const pts=plan.map(([a,b],j)=>[x+a*w*(.62+.09*Math.sin(j*3+seed))+leanX+.18*Math.sin(seed),-(z+b*d*(.58+.08*Math.cos(j*2+seed))+leanZ)]),m=cutout(pts,seed%2?'#8ea365':'#739251',.045);
   m.rotation.x=-Math.PI/2;m.position.y=top+.14;m.updateMatrix();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.rotation.set(0,0,0);
   const a=m.geometry.attributes.position;for(let n=0;n<a.count;n++){let near=0,best=Infinity;for(let j=0;j<pts.length;j++){const q=(a.getX(n)-pts[j][0])**2+(a.getZ(n)+pts[j][1])**2;if(q<best){near=j;best=q;}}a.setY(n,a.getY(n)+chips[near]*.80);}m.geometry.computeVertexNormals();
   // Short hanging moss cutouts on selected outer ledges, not a vegetation veil.
   if(seed%2===0)for(let n=0;n<2;n++){
    const p=edge(4,.97),dx=(n-.5)*w*.24;
    sheet((u,v)=>V(p.x+dx+(v-.5)*(.20+.12*Math.sin(u*12+seed)),p.y-u*(.7+n*.42),p.z+.10+Math.sin(u*7)*.045),10,2,n?'#76944f':'#52794b',.024);
   }
  }
 }
 // Authored hierarchy: tall shoulders behind lower projecting shelves. Different
 // plans, footprints and heights on each side; no row of cloned stone columns.
 const blocks=[
  [-4.55,-11.8,3.3,4.5,8.78,.65,1],[-7.7,-13.3,4.9,5.6,8.96,.58,2],[-12.0,-12.9,4.7,5.0,9.75,.72,3],
  [-5.6,-7.2,3.4,3.4,5.58,.38,4],[-10.2,-6.8,4.7,4.2,4.27,.44,5],
  [4.85,-11.3,3.8,4.4,8.70,.54,6],[8.7,-13.0,4.7,5.7,9.24,.62,7],[12.6,-13.8,4.4,5.0,9.58,.73,8],
  [6.2,-6.9,3.9,3.5,6.08,.43,9],[11.0,-6.5,4.8,4.1,3.85,.42,10]
 ];
 for(const b of blocks)rock(...b);
 // Talus has a few large anchors plus smaller chips at the wet cliff feet.
 const talus=[[-3.8,-3.9,2.4,2.0,2.08],[-5.6,-2.4,1.65,1.45,1.35],[-7.0,-3.6,1.25,1.35,1.10],[-3.0,-1.8,1.15,1.1,1.32],
  [4.25,-3.5,2.2,2.05,1.92],[6.3,-2.2,1.75,1.55,1.52],[7.1,-4.0,1.0,1.25,1.06],[3.1,-.6,1.32,1.45,1.17],
  [-2.9,1.3,1.45,1.3,1.44],[4.5,2.1,1.7,1.5,1.32],[-5.0,3.5,1.3,1.25,1.09],[6.8,3.2,1.2,1.4,1.18]];
 talus.forEach((b,i)=>rock(...b,.50,11+i,i%4===0));
 // The upper flow starts ON the unchanged lake, crosses its front lip and falls
 // into the receiving basin. One continuous blue carrier unites the white cuts.
 const fall=curve([[0,9.10,-16.0],[0,9.17,-13.3],[0,9.08,-11.0],[0,8.45,-9.0],[0,6.8,-7.6],[0,3.6,-6.4],[0,1.35,-5.0],[0,.94,-2.6],[.35,.94,-.2]]),
  width=u=>6.4+.60*Math.sin(u*Math.PI)+.8*u*u;
 sheet((u,v)=>{const p=fall.getPoint(u),q=(v-.5)*2;p.x+=q*width(u)/2;p.z+=.10*Math.sin(q*10+u*6)*Math.sin(u*Math.PI);p.y+=.065*Math.cos(v*13)*Math.sin(u*Math.PI);return p;},76,20,'#68bad1',.045);
 // Broad blue channels and unequal tapering ivory foam ribbons; no identical
 // cream tubes. Branches follow the fall, visibly separated by the blue carrier.
 const tongues=[[-.93,.28,.03,.86],[-.75,.40,.08,.98],[-.52,.60,.04,.90],[-.34,.38,.13,1],[-.13,.70,.02,.96],[.08,.34,.08,.86],[.27,.56,.04,.98],[.46,.42,.12,.92],[.67,.66,.03,.96],[.89,.34,.09,.88]];
 for(const [i,[baseX,w,start,end]] of tongues.entries()){
  sheet((u,v)=>{const t=lerp(Math.max(start,.10),end,u),p=fall.getPoint(t),r=.035+w*Math.sin(Math.PI*(u*.94+.025))**.45*(.73+.19*Math.sin(u*17+i*1.7)+.08*Math.sin(u*37+i)),
   drift=.25*Math.sin(u*7+i*1.8)*Math.sin(u*Math.PI);p.x+=baseX*width(t)/2+drift+(v-.5)*r;p.z+=.10+.05*Math.sin(u*11+i);p.y+=.04;return p;},62,4,['#edf6ee','#d6eff0','#b8e3eb'][i%3],.022);
  if(i%2===0)for(let branch=0;branch<2;branch++)sheet((u,v)=>{
   const t=.22+branch*.23+u*.30,p=fall.getPoint(t),sign=branch?1:-1;
   p.x+=baseX*width(t)/2+sign*u*.40+(v-.5)*(.028+.22*Math.sin(u*Math.PI));p.z+=.17;p.y+=.05;return p;
  },26,2,'#e7f4ee',.020);
 }
 // A single connected, uneven foam lip rolls over the crest; its lower cut
 // breaks into the separate tongues instead of forming a row of white leaves.
 sheet((u,v)=>{const end=.20+.020*Math.sin(v*23)+.010*Math.sin(v*51),t=lerp(.115,end,u),p=fall.getPoint(t);
  p.x+=(v-.5)*width(t);p.y+=.09;p.z+=.11+.03*Math.sin(v*29);return p;
 },25,24,'#a5dce5',.022);
 // Current streaks feed the crest; they are not isolated decorative pond rings.
 for(let i=0;i<9;i++){
  const x=-7.5+(i%5)*3.1,z=-20.5-Math.floor(i/5)*5.1+.4*Math.sin(i),path=curve([[x,9.15,z],[x+.8,9.15,z+.13],[x+1.6+(i%3)*.4,9.15,z-.05]]);
  ribbon(path,.025+(i%3)*.012,i%2?'#a9dce2':'#83c8d6',{thickness:.017,edge:false});
 }
 for(let i=0;i<3;i++){
  const x=(i-1)*1.45,path=curve([[x*1.3,9.15,-16.0],[x,9.15,-14.3],[x*.85,9.16,-12.6]]);
  ribbon(path,.04,'#c7e7e9',{thickness:.017,edge:false});
 }
 // An irregular receiving basin covers the old hard join to the S river.
 const basin=[[-3.5,-6.2],[-5.2,-4.5],[-4.9,-1.3],[-3.4,1.4],[-.3,2.8],[3.8,3.0],[5.7,.7],[5.4,-2.2],[4.5,-5.2],[1.5,-6.5]];
 const pool=cutout(basin.map(([x,z])=>[x,-z]),'#4cabc1',.045);pool.rotation.x=-Math.PI/2;pool.position.y=.88;
 // Sculpted cut foam fans at impact, then broken eddies wrapping the foot rocks.
 for(const [i,x] of [-2.8,-2.0,-1.35,-.3,.65,1.8,2.7].entries()){
  sheet((u,v)=>{const w=(.42+1.1*u)*(1+.22*Math.sin(i*2))*Math.sin(Math.PI*(v*.80+.10));return V(x+(v-.5)*w,.99+Math.sin(u*Math.PI)*(.16+(i%3)*.06),-4.8+u*(1.6+(i%3)*.3)+.7*Math.sin(i*1.7));},14,5,i%3?'#d8eff0':'#edf6ee',.032);
 }
 for(let i=0;i<12;i++){
  const a=.15+i*2.399,r=2.1+(i%4)*.73,cx=.35+Math.cos(a)*r,cz=-2.4+Math.sin(a)*r*.55;
  const path=curve(Array.from({length:20},(_,j)=>{const t=j/19,ang=a-1.0+t*(.85+(i%3)*.35);return [cx+Math.cos(ang)*(.65+i%3*.24),1.0+(i%3)*.016,cz+Math.sin(ang)*.46];}));
  ribbon(path,.055+(i%3)*.035,i%3?'#c9eaeb':'#eff7ee',{thickness:.022,edge:false});
 }
 for(const [i,b] of talus.entries()){
  if(i%2)continue;const [x,z,w,d]=b;
  const path=curve(Array.from({length:23},(_,j)=>{const a=.15+j/22*Math.PI*1.25;return [x+Math.cos(a)*w*.67,1.01,z+Math.sin(a)*d*.62];}));
  ribbon(path,.09,'#dceff0',{thickness:.023,edge:false});
 }
 // Batch only the newly authored, static gorge sheets by material. Preserve each
 // card's normals/UVs and all cuts; no changes to trees or other scene batching.
 const pieces=root.children.slice(first),byMaterial=new Map();
 for(const m of pieces){
  m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
  const materials=Array.isArray(m.material)?m.material:[m.material],groups=Array.isArray(m.material)&&g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];
  for(const group of groups){const material=materials[group.materialIndex||0],part=new THREE.BufferGeometry();
   for(const [key,a] of Object.entries(g.attributes))part.setAttribute(key,new THREE.BufferAttribute(a.array.slice(group.start*a.itemSize,(group.start+group.count)*a.itemSize),a.itemSize));
   if(!byMaterial.has(material))byMaterial.set(material,[]);byMaterial.get(material).push(part);
  }
  g.dispose();root.remove(m);m.geometry.dispose();
 }
 for(const [material,parts] of byMaterial){
  const g=mergeGeometries(parts,false),m=new THREE.Mesh(g,material);m.castShadow=m.receiveShadow=true;m.name='reference-gorge-'+material.color.getHexString();m.userData.referenceGorge=true;root.add(m);parts.forEach(p=>p.dispose());
 }
}
