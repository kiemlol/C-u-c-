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
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildValleyExtension, createFishingMarkers } from './valley-extension.js';
import { buildReferenceGorge } from './reference-gorge.js';
import { buildUpperLakeShore, batchUpperLakeShoreTrees } from './upper-lake-shore.js';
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
const riverBegin=root.children.length;
ribbon(river,u=>9.8+2*Math.sin(u*6),'#b9d8cc',{thickness:.16});
ribbon(riverCurve(.65),u=>8.8+1.7*Math.sin(u*6),'#489fb5',{thickness:.09,edge:false});
// Keep the original contact relief for the river plants, in one blue paper ink.
for(let layer=0;layer<3;layer++){
 const p=riverCurve(.72+layer*.035,layer*.15);
 ribbon(p,u=>(6.7-layer*1.78)*(1+.15*Math.sin(u*6)),'#489fb5',{thickness:.04,edge:false});
}
// Unequal current ribbons follow the S, rather than three concentric colour bands.
for(let i=0;i<7;i++){
 const a=.02+(i%3)*.055,b=.94-(i%2)*.08,
  path=curve(Array.from({length:90},(_,j)=>{const u=mix(a,b,j/89),p=river.getPoint(u),t=river.getTangent(u);p.y=.77+(i%3)*.025;return p.addScaledVector(V(-t.z,0,t.x).normalize(),(i-3)*.78+Math.sin(u*8+i)*.28);}));
 ribbon(path,u=>(.045+(i%3)*.035)*Math.sin(Math.PI*(u*.9+.05))**.5,['#a8dce0','#d6eeeb','#76c6d0'][i%3],{thickness:.022,edge:false});
}
for(const m of root.children.slice(riverBegin))m.userData.referenceGorge=true;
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
const lakeBegin=root.children.length;
for(let l=0;l<8;l++){
 const pts=ellipsePoints(13.8-l*.28,10.3-l*.18,100,l*.2).map(([x,z])=>[x*(1+.10*Math.sin(z*.45)),-z+23]);
 horizontal(pts,6.7+l*.27,['#716e6c','#817d75','#96918a','#a59c8c','#b0a393','#b9aa94','#c0b39c','#a5ac83'][l],.12);
}
for(let l=0;l<3;l++){
 const pts=ellipsePoints(11.3-l*.23,8.9-l*.17,100,.5).map(([x,z])=>[x*(1+.10*Math.sin(z*.45)),-z+22]);
 horizontal(pts,9.0+l*.035,['#a7b897','#63b4c3','#4da6bf'][l],.055);
}
for(const m of root.children.slice(lakeBegin))m.userData.referenceGorge=true;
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
// New reference gorge replaces only the old cliff, two local cliff-shoulder
// contour stacks and the old water curtain/impact rings. It joins the S river.
buildReferenceGorge({root,sheet,cutout,ribbon,curve,mat,V,countPaper:()=>sheetCount++});
// UPPER LAKE SHORE LAND BEGIN
const upperLakeShore=buildUpperLakeShore({root,sheet,V});
// UPPER LAKE SHORE LAND END
const fishingLayout=buildValleyExtension({root,sheet,mat,V,upperLakeShore,countPaper:()=>sheetCount++});
const fishingMarkers=createFishingMarkers(root,fishingLayout);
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
// UPPER LAKE SHORE TREES BEGIN
const shoreTreeStart=root.children.length;
for(const [x,y,z,s] of upperLakeShore.treeSites)pine(x,y,z,s);
flush();
batchUpperLakeShoreTrees(root,root.children.slice(shoreTreeStart));
// UPPER LAKE SHORE TREES END
// No global sepia post-process. The neutral matte material and physical relief do the work.
const camera=new THREE.PerspectiveCamera(48,1,.1,650);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=false;controls.minDistance=12;controls.maxDistance=320;
controls.minPolarAngle=THREE.MathUtils.degToRad(12);controls.maxPolarAngle=THREE.MathUtils.degToRad(80);
controls.screenSpacePanning=false;controls.panSpeed=1.0;controls.rotateSpeed=.65;controls.zoomSpeed=.8;
controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
controls.addEventListener('change',render);
const views={
 full:{target:[0,6,35],distance:270,pitch:57,yaw:0},
 downstream:{target:[0,2,83],distance:103,pitch:49,yaw:0},
 grove:{target:[0,3,60],distance:76,pitch:49,yaw:-10},
 bamboo:{target:[0,3,85],distance:78,pitch:49,yaw:14},
 meadow:{target:[0,3,108],distance:76,pitch:49,yaw:-10},
 overview:{target:[0,8,-5],distance:94,pitch:49,yaw:0},
 falls:{target:[0,8,-10],distance:46,pitch:49,yaw:-9},
 botanical:{target:[-11,6.5,21],distance:29,pitch:49,yaw:12},
 craft:{target:[7,8,-9],distance:26,pitch:49,yaw:-27},
 game:{target:[0,3.5,13],distance:70,pitch:48,yaw:0}
};let current='overview';
function setView(name){current=views[name]?name:'overview';const v=views[current],p=v.pitch*Math.PI/180,a=v.yaw*Math.PI/180;
 camera.position.set(v.target[0]+Math.sin(a)*Math.cos(p)*v.distance,v.target[1]+Math.sin(p)*v.distance,v.target[2]+Math.cos(a)*Math.cos(p)*v.distance);
 controls.target.set(...v.target);camera.lookAt(...v.target);controls.update();camera.updateMatrixWorld();document.querySelector('[data-reach]').value=['grove','bamboo','meadow'].includes(current)?current:'';document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===current));render();}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
 // Match the game's 28deg short-side lens in portrait, 28deg vertical in landscape.
 camera.fov=camera.aspect<1?THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(14*Math.PI/180)/camera.aspect)):28;camera.updateProjectionMatrix();render();}
function render(){renderer.render(scene,camera);}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
document.querySelector('[data-reach]').onchange=e=>{if(e.target.value)setView(e.target.value);};
document.querySelector('[data-reset]').onclick=()=>setView(current);
document.querySelector('[data-capacity]').onclick=e=>{fishingMarkers.visible=!fishingMarkers.visible;e.currentTarget.setAttribute('aria-pressed',String(fishingMarkers.visible));render();};
document.querySelector('.hide').onclick=e=>{const hidden=document.body.classList.toggle('ui-hidden');e.currentTarget.textContent=hidden?'Hiện UI':'Ẩn UI';};
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h')document.body.classList.toggle('capture');});
addEventListener('resize',resize);
if(new URLSearchParams(location.search).has('capture'))document.body.classList.add('capture');
resize();setView(new URLSearchParams(location.search).get('view')||'full');
window.jadePrototype={ready:true,setView,render,scene,camera,renderer,views,controls,fishingLayout,stats:()=>({sheets:sheetCount,materials:mats.size,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),scope:'standalone-art-only'};
