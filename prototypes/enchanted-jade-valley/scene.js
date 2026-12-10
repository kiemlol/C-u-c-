/* STAGE 0 · Independent art prototype. No game imports, state, camera edits or assets.
BRIEF: Enchanted Jade Valley. Reference 3: clear jade/blue, S river, embracing hills,
layered mountains and curled cloud strata. Reference 2: deliberate cut/fold/assembly.
STOCK: clean dyed card, 0.035–0.12 unit lamination, diffuse, almost invisible tooth.
PALETTE: #0b4654 #176778 #247e86 #36a7a6 #74d6cc #b4e9dc;
foliage #164f45 #367552 #78a36a #adc884; stock #f4f1df; accent #edaeac.
LIGHT: neutral ivory key upper left; cool sky, forest shadow. No sepia grade.
LENS: 28deg short side; 49deg pitch game match; macro crops in independent viewer.
CONSTRUCTION: pleated profile mountain sheets, vertical curved cliff lamellae,
contour-cut bank laminations, rolled waterfall strips, botanical folded leaves/petals.
No solid low-poly rocks, procedural noise overlay, external images or generated art.
*/
import * as THREE from 'three';
import { paperMaterial, paperTextures, PAPER_LIGHT } from './vendor/lib/paperkit-3d.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#346d76');
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
document.body.prepend(renderer.domElement);
PAPER_LIGHT.leak.value.set('#6c9288');PAPER_LIGHT.wrap.value=.24;
PAPER_LIGHT.trans.value=.10;PAPER_LIGHT.transTint.value.set('#d7ece4');
const sun=new THREE.DirectionalLight('#fffbed',2.55);sun.position.set(-34,65,28);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-45,right:45,top:58,bottom:-45,near:1,far:160});
sun.shadow.bias=-.00012;sun.shadow.normalBias=.035;sun.shadow.radius=3.2;
sun.target.position.set(0,0,-4);scene.add(sun,sun.target);
scene.add(new THREE.HemisphereLight('#e2f4ec','#517b73',1.10));
const fill=new THREE.DirectionalLight('#e3f2f1',.36);fill.position.set(30,28,38);scene.add(fill);
const root=new THREE.Group();root.name='jade-valley-art-prototype';scene.add(root);
const inks={deep:'#104c58',jade:'#177c79',river:'#54c8c3',pale:'#b9e9dc',ivory:'#f5f2df',peach:'#edb4b0'};
const mats=new Map(),batches=new Map();let sheetCount=0;
const stock=paperTextures(renderer,{color:'#ffffff',size:256,seed:74,fibres:.08,mottle:.009,normalStrength:.35,unitsPerTile:3});
function mat(color){if(!mats.has(color))mats.set(color,paperMaterial({color,side:THREE.DoubleSide,normalMap:stock.normalMap,normalScale:.02}));return mats.get(color);}
function dark(c,k=.72){return '#'+new THREE.Color(c).multiplyScalar(k).getHexString();}
function bright(c,k=.16){return '#'+new THREE.Color(c).lerp(new THREE.Color('#f0f4de'),k).getHexString();}
function mesh(geo,color,parent=root){const m=new THREE.Mesh(geo,mat(color));m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function addBatch(geo,color,matrix){if(matrix)geo.applyMatrix4(matrix);if(geo.index)geo=geo.toNonIndexed();
 geo.deleteAttribute('uv');geo.clearGroups();if(!batches.has(color))batches.set(color,[]);batches.get(color).push(geo);}
function flush(){for(const [c,geos] of batches){const m=mesh(mergeGeometries(geos),c);m.name='botanical-paper-'+c;for(const g of geos)g.dispose();}batches.clear();}
// A physical sheet sampled as a surface, with separate back and cut-edge faces.
function sheet(fn,nu,nv,color,t=.055,parent=root,batch=false){
 const p=[],idx=[],uv=[],pos=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)pos.push(fn(i/nu,j/nv));
 const stride=nu+1,N=pos.length;
 for(let side=0;side<2;side++)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const at=j*stride+i,q=pos[at],a=pos[j*stride+Math.max(0,i-1)],b=pos[j*stride+Math.min(nu,i+1)],
   c=pos[Math.max(0,j-1)*stride+i],d=pos[Math.min(nv,j+1)*stride+i];
  const normal=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(d,c)).normalize();
  p.push(q.x+normal.x*t*(side?-.5:.5),q.y+normal.y*t*(side?-.5:.5),q.z+normal.z*t*(side?-.5:.5));uv.push(i/nu,j/nv);
 }
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let a=j*stride+i,b=a+1,c=a+stride,d=c+1;
  idx.push(a,b,c,b,d,c,N+a,N+c,N+b,N+b,N+c,N+d);}
 const faces=idx.length;const boundary=[];
 for(let i=0;i<=nu;i++)boundary.push(i);for(let j=1;j<=nv;j++)boundary.push(j*stride+nu);
 for(let i=nu-1;i>=0;i--)boundary.push(nv*stride+i);for(let j=nv-1;j>0;j--)boundary.push(j*stride);
 for(let k=0;k<boundary.length;k++){const a=boundary[k],b=boundary[(k+1)%boundary.length];idx.push(a,N+a,b,b,N+a,N+b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 sheetCount++;
 if(batch){addBatch(g,color);return;}
 g.clearGroups();g.addGroup(0,faces,0);g.addGroup(faces,idx.length-faces,1);
 const m=new THREE.Mesh(g,[mat(color),mat(dark(color,.70))]);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const smooth=t=>t*t*(3-2*t),mix=THREE.MathUtils.lerp;
function curve(pts){return new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.45);}
function ribbon(path,w,color,{thickness=.06,arch=0,edge=true}={}){
 const m=sheet((u,v)=>{const p=path.getPoint(u),d=path.getTangent(u),n=V(-d.z,0,d.x).normalize();
 return p.addScaledVector(n,(v-.5)*(typeof w==='function'?w(u):w)).add(V(0,Math.sin(v*Math.PI)*arch,0));},100,5,color,thickness);
 if(edge){const edgePath=new THREE.CatmullRomCurve3(Array.from({length:101},(_,i)=>{const u=i/100,p=path.getPoint(u),d=path.getTangent(u);return p.addScaledVector(V(-d.z,0,d.x).normalize(),-(typeof w==='function'?w(u):w)/2).add(V(0,.045,0));}));
  ribbon(edgePath,.055,bright(color,.30),{thickness:.026,edge:false});}return m;
}
function cutout(points,color,depth=.085,parent=root){
 const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
 const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:16});
 const m=new THREE.Mesh(g,[mat(color),mat(dark(color,.72))]);m.castShadow=m.receiveShadow=true;parent.add(m);sheetCount++;return m;
}
function horizontal(points,y,color,depth=.1){const m=cutout(points,color,depth);m.rotation.x=-Math.PI/2;m.position.y=y;return m;}
function ellipsePoints(rx,rz,n=96,phase=0){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [Math.cos(a)*rx*(1+.035*Math.sin(a*5+phase)),Math.sin(a)*rz];});}
function riverCurve(height,offset=0){
 const path=new THREE.Curve();
 path.getPoint=(u,target=new THREE.Vector3())=>{const z=44-u*51;return target.set(4*Math.sin((z+7)/8.5)+offset*Math.sin(u*Math.PI),height,z);};
 return path;
}
const river=riverCurve(.42);
// Continuous folded valley substrates join lake, cliffs and banks. Most of the
// substrate is hidden by the cut contour layers; no disconnected display plinths.
for(const side of [-1,1])sheet((u,v)=>{
 const z=-36+u*82,cx=z<-7?0:river.getPoint(1-Math.max(0,Math.min(1,(z+7)/51))).x,
  inner=z<-12?11.5:5.5,xx=cx+side*(inner+v*(32-inner)),
  relief=2.3+1.9*Math.sin(u*8+side)+1.1*Math.sin(u*17+v*3);
 return V(xx,.1+v*1.3+Math.sin(v*Math.PI)*relief,z);
},160,14,side<0?'#52876d':'#437b69',.11);
// Recessed jade water and a pale cut-paper shoreline. No flat land expanse.
ribbon(river,u=>9.8+2*Math.sin(u*6), '#d5eee1',{thickness:.16});
ribbon(riverCurve(.65),u=>8.8+1.7*Math.sin(u*6),'#24979e',{thickness:.09});
for(let layer=0;layer<3;layer++){
 const p=riverCurve(.72+layer*.035,layer*.15);
 ribbon(p,u=>(6.7-layer*1.78)*(1+.15*Math.sin(u*6)),['#48bebc','#65d0c5','#38b3b5'][layer],{thickness:.04});
}
for(let line=0;line<3;line++){
 const path=new THREE.CatmullRomCurve3(Array.from({length:80},(_,i)=>{const u=i/79,p=river.getPoint(u),t=river.getTangent(u);p.y=.88;return p.addScaledVector(V(-t.z,0,t.x).normalize(),-2.7+line*.32+Math.sin(u*8)*.35);}));
 ribbon(path,.075+line*.025,['#cef0df','#8cdbcf','#e2f2df'][line],{thickness:.025,edge:false});
}
// Banks: each complete cut contour sits at its own height and follows the S.
for(const side of [-1,1])for(let l=0;l<7;l++){
 const pts=[],n=110;
 for(let i=0;i<=n;i++){const u=i/n,p=river.getPoint(u),t=river.getTangent(u),nrm=V(-t.z,0,t.x).normalize();
  const offset=side*(5.6+l*.65+.15*Math.sin(u*18+l));p.addScaledVector(nrm,offset);pts.push([p.x,-p.z]);}
 for(let i=n;i>=0;i--){const u=i/n,p=river.getPoint(u),t=river.getTangent(u),nrm=V(-t.z,0,t.x).normalize();
  p.addScaledVector(nrm,side*(21.0+3.5*Math.sin(u*7+side)-l*.5));pts.push([p.x,-p.z]);}
 horizontal(pts,.6+l*.19,['#225c56','#36745e','#518c63','#6b9c69','#8eb675','#adc77d','#bcd48d'][l],.12);
}
// Folded meadow contours: irregular nested curved sheets with open gaps.
function hill(x,z,rx,rz,h,palette,phase=0){
 // Asymmetric die-cut contour relief with an offset summit. The outline is a
 // leaf-shaped ridge with long shoulders, rather than concentric ellipse discs.
 for(let l=0;l<6;l++){
  const k=l/6,scale=1-k*.83,pts=[];
  for(let j=0;j<120;j++){
   const a=j/120*Math.PI*2,shape=1+.14*Math.sin(a*3+phase)+.08*Math.cos(a*5-phase),
    px=x+Math.cos(a)*rx*scale*shape+Math.sin(phase)*k*rx*.21,
    pz=z+Math.sin(a)*rz*scale*(1+.1*Math.cos(a*2+phase))-k*rz*.28;
   pts.push([px,-pz]);
  }
  horizontal(pts,1.65+h*k,palette[Math.min(palette.length-1,Math.floor(k*palette.length))],.10);
 }
}
hill(-16,20,8,13,3.2,['#2e7967','#508f68','#7fa56a','#a9c378']);
hill(18,9,10,13,4.3,['#1d6b62','#397d67','#6c996b','#a3be7d'],1.5);
hill(-18,-3,10,10,5.6,['#1f6b65','#477f6e','#6d9a7a','#9ebc88'],2.1);
hill(17,33,9,9,2.9,['#39745d','#68985f','#a6be76','#c8d895'],.4);
// High lake: an actual raised nest of scalloped paper shelves between the cliffs.
for(let l=0;l<8;l++){
 const pts=ellipsePoints(13.8-l*.28,10.3-l*.18,100,l*.2).map(([x,z])=>[x*(1+.10*Math.sin(z*.45)),-z+23]);
 horizontal(pts,6.7+l*.27,['#285f69','#36757b','#588d89','#78aba1','#99c4ae','#bdd8ba','#d6e7c7','#e7efda'][l],.12);
}
for(let l=0;l<3;l++){
 const pts=ellipsePoints(11.3-l*.23,8.9-l*.17,100,.5).map(([x,z])=>[x*(1+.10*Math.sin(z*.45)),-z+22]);
 horizontal(pts,9.0+l*.035,['#cee9d3','#3eafb2','#20939e'][l],.055);
}
for(let k=0;k<3;k++){
 const p=curve(Array.from({length:35},(_,j)=>{const a=.14+j/34*Math.PI*(.78-k*.06);return [Math.cos(a)*(4.2+k*1.3),9.15+k*.015,-22+Math.sin(a)*(3+k*.9)];}));
 ribbon(p,.08+k*.025,'#9de0cf',{thickness:.026,edge:false});
}
// Paper pleats: a thin profile with scored planar ribs, never a closed mountain solid.
function mountain({x,z,w,h,color,folds=11,lean=0}){
 const fn=(u,v)=>{const a=u*2-1;
  const profile=Math.max(.015,Math.sin(Math.PI*u)**1.32)*(.92+.08*Math.sin(u*13));
  const tri=1-Math.abs(((u*folds)%1)*2-1);
  return V(x+a*w*.5*(1-v*.12)+lean*v,h*profile*v+1.6,z+tri*(.45+v*.9)-v*.7+(1-Math.abs(a))*v*2.6);};
 const m=sheet(fn,folds*8,10,color,.095);m.name='scored-mountain-sheet';
 // A second scalloped sheet is slotted over the pleated summit; the lower snow
 // contour makes the fold direction visible without a row of printed stripes.
 sheet((u,v)=>{const a=.17+u*.66,low=.70+.10*Math.sin(u*13+.7),p=fn(a,mix(low,1,v));p.z+=.10;return p;},64,6,bright(color,.46),.050);
}
const ranges=[
 [-24,-40,34,17,'#87bbb7',12],[-5,-47,35,22,'#a7d0c4',14],[19,-41,34,19,'#8bc0b9',12],
 [-20,-34,28,15,'#599eaa',11],[5,-38,27,18,'#73b5b5',13],[26,-31,28,16,'#4b939f',12],
 [-23,-24,23,13,'#216a7d',10],[18,-25,23,14,'#2c7f8e',11],[-11,-31,22,14,'#408b99',11]];
for(const [x,z,w,h,color,folds] of ranges)mountain({x,z,w,h,color,folds});
// Cliff lamellae: scored strips wrapped around the two shoulders of the waterfall.
function cliff(cx,cz,side){
 const first=root.children.length;
 const colors=['#326675','#467e89','#62959c','#80b3af','#b0c9b8'];
 // Keep the original paper stock and blue-grey inks. The three unequal folded
 // buttresses occupy the old vertical cliff envelope, never the lake surface.
 for(const c of colors){mat(c);mat(dark(c,.70));}
 const cores=[
  {r:-2.55,w:2.65,h:10.95,z:.62,d:1.10,phase:.6},
  {r:-.05,w:3.70,h:13.70,z:1.30,d:1.15,phase:1.9},
  {r:3.05,w:2.80,h:12.05,z:.40,d:1.08,phase:3.1}
 ];
 function profile(points,u){let i=0;while(i<points.length-2&&u>points[i+1][0])i++;const a=points[i],b=points[i+1];return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]));}
 for(const [i,c] of cores.entries()){
  const x=cx+side*c.r,w=c.w*(side>0?1.01:1),h=c.h+(side>0?-.12:0),
   cap=u=>profile([[0,.80],[.18,.94],[.35,.89],[.63,1],[.82,.86],[1,.88]],u),
   face=(u,v)=>{
    const flare=.82+.17*Math.sin(v*5.0+c.phase)+.10*Math.sin(v*10.5+c.phase),
     xx=x+(u-.5)*w*flare+.27*Math.sin(v*2.9+c.phase)+side*(i===1?.26:-.30)*v,
     yy=1.3+h*v*cap(u),
     fold=profile([[0,.02],[.28,.70],[.66,1],[1,.14]],u)*c.d,
     hollow=.50*Math.exp(-(((u-.51)/.19)**2+((v-.43)/.19)**2)),
     ledgeFold=.10*Math.abs(v-(.24+u*.40));
    return V(xx,yy,cz+c.z+fold+.16*Math.sin(v*3.6+c.phase)+ledgeFold-hollow);
   };
  // Three connected faces meet on deliberate, unequal creases. Their broad
  // vertical mass and returned sides read as rock, rather than parallel strips.
  for(const [a,b,col] of [[0,.28,colors[i%3]],[.28,.66,colors[(i+2)%5]],[.66,1,colors[(i+1)%4]]]){
   sheet((u,v)=>face(mix(a,b,u),v),5,19,col,.10);
  }
  for(const u of [0,1])sheet((s,v)=>{
   const front=face(u,v),back=front.clone();back.z=cz+.18;back.x+=(u===0?.10:-.10);
   return front.lerp(back,s);
  },4,16,colors[(i+1)%3],.09);
  // Folded summit lids close the visible rim; no separate raised hill or tray.
  sheet((u,v)=>{const p=face(u,1);return V(p.x,p.y+.035,mix(p.z,cz+.18,v));},15,4,colors[(i+1)%3],.075);
  // Angular fracture laminae follow the parent face, rather than floating
  // rounded patches. Each has a different cut and diagonal direction.
  sheet((u,v)=>{const q=.10+u*.79,lo=[.15,.36,.62][i]+u*(i===1?.14:-.08),hi=lo+.15+.07*Math.sin(u*3+i);const p=face(q,mix(lo,hi,v));p.z+=.065+.045*Math.sin(u*Math.PI);return p;},15,5,colors[(i+1)%4],.075);
 }
 // Small local ledges are cut rock strata at different heights. They remain on
 // the steep face and do not turn into contour bands running down the ground.
 const shelves=side<0?
  [[-.65,3.7,3.05,2.27,.90],[2.6,7.0,2.5,1.55,.82],[-1.65,9.6,2.75,2.04,.85],[.1,13.6,2.35,2.03,.74]]:
  [[.25,4.1,2.70,2.37,.85],[-2.4,6.9,2.45,1.50,.78],[1.9,10.4,2.55,1.75,.84],[-.25,13.2,2.30,1.96,.74]];
 for(const [j,s] of shelves.entries()){
  const [r,y,w,z,d]=s;
  for(let layer=0;layer<3;layer++){
   const k=1-layer*.055,
    outline=[[-.52,-.32],[-.27,-.50],[.12,-.38],[.46,-.15],[.50,.07],[.31,.37],[.07,.43],[-.18,.28],[-.43,.23]]
     .map(([a,b])=>[cx+side*r+a*w*k,-(cz+z+b*d*k)]);
   const rounded=new THREE.CatmullRomCurve3(outline.map(([x,y])=>V(x,y,0)),true,'catmullrom',.30).getPoints(38).map(p=>[p.x,p.y]);
   const m=cutout(rounded,colors[(j+layer+2)%5],.065);
   m.rotation.x=-Math.PI/2;m.position.y=y+layer*.085;
  }
 }
 // Fit only these new cliff pieces to the measured Stage 0 envelope. This
 // preserves the old footprint, vertical limits and front/back projection.
 const pieces=root.children.slice(first),box=new THREE.Box3();
 for(const m of pieces){m.updateMatrix();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);m.updateMatrix();m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox);}
 const target=side<0?{min:[-11.951817512512207,1.2807058095932007,-8.907565116882324],max:[-1.8745932579040527,15.125043869018555,-5.439478397369385]}:{min:[2.264117956161499,1.2803529500961304,-9.40872859954834],max:[12.34101390838623,15.125033378601074,-5.939478397369385]},
  size=box.getSize(new THREE.Vector3()),scale=target.max.map((n,i)=>(n-target.min[i])/size.getComponent(i)),fit=new THREE.Matrix4().makeScale(...scale);
 fit.setPosition(...target.min.map((n,i)=>n-box.min.getComponent(i)*scale[i]));
 for(const m of pieces){m.geometry.applyMatrix4(fit);m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();m.name='targeted-cliff-'+(side<0?'west':'east');m.userData.targetedCliff=true;}

}
cliff(-7,-9,-1);cliff(7.2,-9.5,1);
hill(-9,-12,7.3,6.3,8,['#1e6868','#47837a','#7ba58d','#a6c59f'],.4);
hill(10,-14,7.2,6.8,8.6,['#245f69','#4a827e','#80a99a','#b1cfb2'],1.6);
// Rolled waterfall: a continuous bent sheet from lake lip to basin.
const fallPath=curve([[0,9.24,-13.5],[0,9.24,-10.8],[0,8.85,-9.1],[0,7.6,-7.8],[0,4.1,-6.7],[0,1.1,-5.9],[0,.82,-3.9]]);
for(let i=0;i<11;i++){
 const x=(i-5)*.50;
 sheet((u,v)=>{const p=fallPath.getPoint(u);p.x+=x+(v-.5)*(.58+.08*Math.sin(u*5+i));
  p.z+=.12*Math.sin(u*20+i*.6)+.09*Math.cos(v*Math.PI*2);p.y+=.065*Math.sin(u*18+i*.9);
  return p;},80,6,['#d7f2df','#92dcd3','#f1f5df','#6ec7c9','#c0ecdf'][i%5],.052);
}
for(let i=0;i<3;i++){
 const r=1.9+i*.72,z=-4.6+i*.16;
 const p=curve(Array.from({length:30},(_,j)=>{const a=.1+i*.35+j/29*Math.PI*1.55;return [Math.cos(a)*r,.86+i*.045,z+Math.sin(a)*r*.5];}));
 ribbon(p,.23+i*.045,['#eef4dc','#bce9d8','#e7f2df'][i],{thickness:.042});
}
for(let i=0;i<11;i++)sheet((u,v)=>{const a=i*.62,x=Math.cos(a)*(1.3+(i%3)*.32),z=-4.5+Math.sin(a)*.65;
 return V(x+(u-.5)*.7,.89+Math.sin(u*Math.PI)*(.24+i%3*.07)+Math.sin(v*Math.PI)*.08,z+(v-.5)*.32);},14,5,i%3?'#ddf0dd':'#96dace',.04);
// Root placement reads the actual prototype sheets; no detached plants over relief.
root.updateMatrixWorld(true);
const groundMeshes=root.children.filter(m=>m.isMesh),groundRay=new THREE.Raycaster();
function groundY(x,z,fallback=1.8){groundRay.set(V(x,60,z),V(0,-1,0));const hits=groundRay.intersectObjects(groundMeshes,false);return hits.length?hits[0].point.y+.025:fallback;}
// A thin folded botanical leaf. The central score and cupped edges are geometric.
function leafGeometry(length,width,color,transform,style=0){
 const p=[],idx=[],n=10;
 for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(Math.PI*u)**.72*width;
  for(let s=-1;s<=1;s++){p.push(s*w*.5,length*u,Math.abs(s)*w*.19+Math.sin(u*Math.PI)*length*.10+(style?Math.sin(u*Math.PI*2)*.05:0));}}
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j;idx.push(a,a+1,a+3,a+1,a+4,a+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 // Laminate a back at .035 units and bridge the perimeter.
 const positions=g.attributes.position.array,all=Array.from(positions);for(let i=0;i<positions.length;i+=3)all.push(positions[i],positions[i+1],positions[i+2]-.035);
 const count=positions.length/3,indices=Array.from(idx);for(let i=0;i<idx.length;i+=3)indices.push(idx[i]+count,idx[i+2]+count,idx[i+1]+count);
 const boundary=[0,1,2,...Array.from({length:n},(_,i)=>(i+1)*3+2),n*3+1,n*3,...Array.from({length:n-1},(_,i)=>(n-i-1)*3)];
 for(let i=0;i<boundary.length;i++){const a=boundary[i],b=boundary[(i+1)%boundary.length];indices.push(a,b,a+count,b,b+count,a+count);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(all,3));g.setIndex(indices);g.computeVertexNormals();
 addBatch(g,color,transform);sheetCount++;
}
const transform=new THREE.Object3D();
function leafAt(x,y,z,len,w,rx,ry,rz,c){transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz);transform.scale.setScalar(1);transform.updateMatrix();leafGeometry(len,w,c,transform.matrix);}
// Open folded branch: two slotted strips, plus a lighter ridge, not a round tube.
function branch(points,width,color){const path=curve(points);
 sheet((u,v)=>{const p=path.getPoint(u);return p.add(V((v-.5)*width*(1-u*.74),0,Math.abs(v-.5)*.14));},30,2,color,.065);
 sheet((u,v)=>{const p=path.getPoint(u);return p.add(V(0,0,(v-.5)*width*.7*(1-u*.74)));},30,2,dark(color,.8),.055);
}
function pine(x,y,z,s=1){
 y=groundY(x,z,y);
 branch([[x,y,z],[x+.17*s,y+3.5*s,z],[x-.25*s,y+7.4*s,z]],.40*s,'#75684f');
 for(let tier=0;tier<5;tier++){
  const ty=y+(2.5+tier*.95)*s,r=(3.4-tier*.48)*s;
  for(let b=0;b<7;b++){
   const a=b/7*Math.PI*2+tier*.57,ex=x+Math.cos(a)*r,ez=z+Math.sin(a)*r*.57;
   branch([[x,ty,z],[mix(x,ex,.6),ty+.05*s,mix(z,ez,.6)],[ex,ty+.4*s,ez]],.18*s,'#647957');
   for(let j=0;j<5;j++){
    const k=(j+.6)/5,l=1.25*s*(1-tier*.08),px=mix(x,ex,k),pz=mix(z,ez,k);
    leafAt(px,ty+.12*s,pz,l,.84*s,-1.24,a+Math.PI/2,-.25+Math.sin(j*2+b)*.26,
     ['#1e6258','#387a60','#589472','#83b38a'][(j+b+tier)%4]);
   }
  }
 }
}
// Hand assembled blossoms: five cupped petal sheets and a visible cream centre.
function flower(x,y,z,size,seed){
 const color=['#edacae','#f2c5be','#f8dbcd','#d88f9e'][seed%4];
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2+seed*.37;
  sheet((u,v)=>{const w=Math.sin(Math.PI*u)**.7*size*.80,along=u*size,
   across=(v-.5)*w,cup=(u*u*.30+Math.abs(v-.5)*.28)*size;
   return V(x+Math.cos(a)*along-Math.sin(a)*across,y+cup,z+Math.sin(a)*along+Math.cos(a)*across);
  },10,4,color,.027,root,true);}
 const g=new THREE.CylinderGeometry(size*.12,size*.12,.035,8);g.translate(x,y+.05,z);addBatch(g,'#e5c77f');
}
function blossomTree(x,y,z,s=1,seed=0){
 y=groundY(x,z,y);
 const top=[x+1.3*s,y+5.0*s,z-.35*s];
 branch([[x,y,z],[x-.25*s,y+1.8*s,z],[x+.6*s,y+3.2*s,z-.2*s],top],.48*s,'#785e52');
 for(let b=0;b<8;b++){
  const a=b*2.399+seed*.4,dy=(b%3)*.52*s,ex=top[0]+Math.cos(a)*(1.9+b%2*.7)*s,ez=z+Math.sin(a)*1.6*s,ey=top[1]+dy;
  branch([[x+.45*s,y+2.8*s,z],[mix(x,ex,.65),ey-.55*s,mix(z,ez,.6)],[ex,ey,ez]],.19*s,'#8c6b5a');
  for(let c=0;c<9;c++){
   const a2=c*2.399+b*.8,r=Math.sqrt(c/9)*1.05*s;
   flower(ex+Math.cos(a2)*r,ey+.18*s*Math.sin(c*3),ez+Math.sin(a2)*r*.78,(.30+(c%3)*.055)*s,seed+b+c);
  }
 }
}
for(const [x,z,size] of [[-6.8,-23,.42],[-7.4,-22.2,.27],[6.5,-20.5,.35]]){
 const points=ellipsePoints(size*1.7,size*1.1,32).map(([a,b])=>[x+a,-z+b]);horizontal(points,9.21,'#629b75',.035);
 flower(x,9.30,z,size,1);
}
function fern(x,y,z,s=1,angle=0){
 y=groundY(x,z,y);
 for(let f=0;f<7;f++){
  const a=angle+(f-3)*.49,L=(1.8+Math.sin(f*1.2)*.45)*s;
  branch(Array.from({length:9},(_,i)=>{const t=i/8;return [x+Math.sin(a)*L*t*.72,y+Math.sin(t*Math.PI*.70)*L*.68,z+Math.cos(a)*L*t*.72];}),.045*s,'#78965e');
  for(let j=0;j<7;j++)for(const side of [-1,1]){
   const t=j/7,px=x+Math.sin(a)*L*t*.72,pz=z+Math.cos(a)*L*t*.72,py=y+Math.sin(t*Math.PI*.70)*L*.68;
   leafAt(px,py,pz,L*(1-t)*.31,.22*s,-.65,a+side*.92,side*.6,['#548b64','#8dbb7b','#bfd497'][(f+j)%3]);
  }
 }
}
pine(-16,5.0,4,1.12);pine(16,6,-3,.95);pine(-12,10.2,-18,.72);pine(18,10.8,-19,.8);
pine(-21,5.3,25,1.45);pine(23,5.8,21,1.1);
blossomTree(-11,3.9,22,1.25,2);blossomTree(-16,4.7,15,.78,7);blossomTree(12.8,4.0,15,.95,10);
blossomTree(16.0,4.3,26,.72,14);blossomTree(-9,9.7,-17,.50,20);
for(const [x,y,z,s] of [[-8,2,29,1.3],[-10,2,26,.9],[12,2.1,7,1.2],[13,2.6,10,.8],[-11,3,6,1.1],[18,4,31,1.1],[-17,5,20,.8]])fern(x,y,z,s);
// Iris clusters: long pleated leaves and three hanging petals.
for(let k=0;k<7;k++){
 const x=-7.1+k*.43,z=27+Math.sin(k)*.6,y=groundY(x,z);
 for(let j=0;j<3;j++)leafAt(x,y,z,1.8+j*.24,.19,-.2+j*.19,j*1.2,-.5+j*.5,['#4d8a70','#7da97a','#adc88c'][j]);
 flower(x,y+1.7+(k%3)*.24,z,.24,3+k);
}
// Clouds are nested rolled card bands with open undersides and visible ribs.
function cloud(x,y,z,s=1){
 const outline=[[-5.4,0],[-5.3,.6],[-4.8,1.1],[-3.9,1.2],[-3.3,.9],[-3.2,1.7],[-2.6,2.3],[-1.6,2.5],[-.6,2.2],[-.3,1.7],[0,2.8],[.8,3.3],[1.9,3.35],[2.8,2.8],[3.2,1.5],[4.1,1.6],[5,.95],[5.4,0]];
 for(let layer=0;layer<3;layer++){
  const rounded=new THREE.CatmullRomCurve3(outline.map(([a,b])=>V(a*s*(1-layer*.035),b*s*(1-layer*.04),0)),true,'catmullrom',.25).getPoints(150).map(p=>[p.x,p.y]);
  const m=cutout(rounded,['#b8d4cd','#dce8d9','#f4f1df'][layer],.08);
  m.position.set(x,y+layer*.10,z+layer*.22);
 }
 const lobes=[[-3.8,0,1.7],[-1.8,.8,2.1],[.5,1.2,2.55],[3.0,.25,1.65]];
 for(let l=0;l<3;l++)for(const [cx,cy,r] of lobes){
  sheet((u,v)=>{const a=mix(.10,Math.PI-.1,u),rad=(r-l*.18)*s;
   return V(x+(cx+Math.cos(a)*(r-l*.18))*s,y+(cy+Math.sin(a)*(r-l*.18))*s,z+l*.19+Math.sin(v*Math.PI)*.20*s+(v-.5)*.65*s);},36,4,
   ['#f1f2df','#d8e7d9','#fbf6e6'][l],.055);
 }
 const path=curve([[x-5.3*s,y+.1*s,z+.2],[x-2*s,y-.12*s,z+.28],[x+2*s,y+.1*s,z+.2],[x+4.5*s,y,z+.25]]);
 ribbon(path,.21*s,'#f1f2df',{thickness:.055,edge:false});
}
cloud(-13,21,-34,.95);cloud(13,25,-39,1.05);cloud(-3,24.5,-50,1.05);cloud(26,14,-28,.55);
// Sculptural foreground sweeps embrace the composition without a rectangle of land.
for(const side of [-1,1])for(let i=0;i<5;i++){
 const path=curve([[side*(6+i*.65),1.4+i*.22,42],[side*(12+i*.62),3.0+i*.45,37],[side*(20+i*.55),5.4+i*.65,36],[side*(28+i*.32),2.0+i*.28,39]]);
 ribbon(path,1.1,['#124c54','#1d696b','#2c8580','#519f8d','#83b9a0'][i],{thickness:.075,arch:.40});
}
// A few cut paper birds, quiet ivory punctuation in the mountain air.
for(let i=0;i<7;i++){
 const x=-9+i*3.4,y=18.6+Math.sin(i*2)*1.3,z=-27+(i%2)*1.5,s=.24+(i%3)*.06;
 for(const side of [-1,1])sheet((u,v)=>V(x+side*u*s*1.7,y+Math.sin(u*Math.PI)*s*.55+(v-.5)*s*.25,z+(v-.5)*s*.7+u*s*.3),8,2,'#f1f2df',.025);
}
flush();
// No global sepia post-process. The neutral matte material and physical relief do the work.
const camera=new THREE.PerspectiveCamera(48,1,.1,350);
const views={
 overview:{target:[0,8,-5],distance:94,pitch:49,yaw:0},
 falls:{target:[0,8,-10],distance:46,pitch:49,yaw:-9},
 botanical:{target:[-11,6.5,21],distance:29,pitch:49,yaw:12},
 craft:{target:[7,8,-9],distance:26,pitch:49,yaw:-27},
 game:{target:[0,3.5,13],distance:70,pitch:48,yaw:0}
};let current='overview';
function setView(name){current=views[name]?name:'overview';const v=views[current],p=v.pitch*Math.PI/180,a=v.yaw*Math.PI/180;
 camera.position.set(v.target[0]+Math.sin(a)*Math.cos(p)*v.distance,v.target[1]+Math.sin(p)*v.distance,v.target[2]+Math.cos(a)*Math.cos(p)*v.distance);
 camera.lookAt(...v.target);camera.updateMatrixWorld();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===current));render();}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
 // Match the game's 28deg short-side lens in portrait, 28deg vertical in landscape.
 camera.fov=camera.aspect<1?THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(14*Math.PI/180)/camera.aspect)):28;camera.updateProjectionMatrix();render();}
function render(){renderer.render(scene,camera);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
document.querySelector('.hide').onclick=()=>document.body.classList.toggle('capture');
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h')document.body.classList.toggle('capture');});
addEventListener('resize',resize);
if(new URLSearchParams(location.search).has('capture'))document.body.classList.add('capture');
resize();setView(new URLSearchParams(location.search).get('view')||'overview');
window.jadePrototype={ready:true,setView,render,scene,camera,renderer,views,stats:()=>({sheets:sheetCount,materials:mats.size,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),scope:'standalone-art-only'};
