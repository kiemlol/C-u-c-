import * as THREE from 'three';

// Stage 0.1A: authored ridgelines + open, bent paper flanks. No solid mountain
// primitive, heightfield skin, periodic accordion or cloned triangular panels.
const clamp=THREE.MathUtils.clamp, mix=THREE.MathUtils.lerp;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const gauss=(z,c,w)=>Math.exp(-(((z-c)/w)**2));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const spline=pts=>new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal');

const coasts={
 left:[[-35.5,-.25],[-33,-5.2],[-30,-8.4],[-27,-8.0],[-24,-11.6],[-21,-10.5],[-18.5,-7.0],[-16.3,-6.3],[-13.5,-2.85]],
 right:[[-35.5,.25],[-33,5.1],[-30,8.2],[-27,12.5],[-24,9.7],[-21,10.6],[-18,8.0],[-15.4,4.6],[-13.5,2.85]]
};
function interpolate(points,z){
 if(z<=points[0][0])return points[0][1];if(z>=points.at(-1)[0])return points.at(-1)[1];
 let i=0;while(z>points[i+1][0])i++;
 const a=points[i],b=points[i+1],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+2)],t=(z-a[0])/(b[0]-a[0]);
 const m0=(b[1]-prev[1])/(b[0]-prev[0]),m1=(next[1]-a[1])/(next[0]-a[0]);
 return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*(b[0]-a[0])*m0+(-2*t**3+3*t*t)*b[1]+(t**3-t*t)*(b[0]-a[0])*m1;
}
export function lakeOutline(){
 const pts=[];for(let i=0;i<=90;i++){const z=mix(-13.5,-35.5,i/90);pts.push([interpolate(coasts.left,z),-z]);}
 for(let i=0;i<=90;i++){const z=mix(-35.5,-13.5,i/90);pts.push([interpolate(coasts.right,z),-z]);}return pts;
}
function datum(z){if(z<-36)return mix(9.24,2.3,ease((-z-36)/15));return .94+8.3*ease((-z-5)/9);}
function riverCenter(z){return 4*Math.sin((z+7)/8.5);}
function riverHalf(z){const u=(44-z)/51;return 4.95+Math.sin(u*6);}
export function shoreX(side,z){
 if(z<=-35.5)return side*.25;
 if(z<=-13.5)return interpolate(side<0?coasts.left:coasts.right,z);
 if(z<-6){const t=ease((z+13.5)/7.5),gorge=8.5*Math.sin(Math.PI*t)**1.3;return mix(side*2.85,riverCenter(z)+side*(riverHalf(z)+.13),t)+side*gorge;}
 return riverCenter(z)+side*(riverHalf(z)+.16+.16*Math.sin(z*.31+side));
}
function crest(side,z){return side<0?2.5+5.2*gauss(z,-22,13)+3.3*gauss(z,2,12)+1.7*gauss(z,32,9):2.7+5.5*gauss(z,-18,12)+2.8*gauss(z,20,14);}
function height(side,d,z){
 const s=1-Math.exp(-Math.max(0,d)/10),valley=(side<0?1.1:1.5)*gauss(z,side<0?15:1,7)*Math.sin(Math.min(1,d/25)*Math.PI);
 const ridge=side<0?8.5+3.0*Math.sin(z*.14+.6):11+3*Math.sin(z*.11-1),
  shoulder=(side<0?2.4:2.8)*gauss(d,ridge,5.0)*(.35+.65*gauss(z,side<0?14:24,22)),
  ravine=1.1*gauss(d,side<0?17:7.5,3.5)*gauss(z,side<0?8:11,9);
 return datum(z)+.12+crest(side,z)*s-valley+shoulder-ravine+.30*Math.sin(z*.15+side)*s;
}
export function terrainHeight(x,z){const side=x<riverCenter(z)?-1:1,d=side*(x-shoreX(side,z));return height(side,d,z);}

export function buildOrganicLandforms({root,sheet,cutout}){
 const assembly=new THREE.Group();assembly.name='organic-landforms';assembly.userData.domain='landforms';root.add(assembly);
 const regions={};const part=name=>{const g=new THREE.Group();g.name=name;g.userData.domain='landforms';assembly.add(g);regions[name]=g;return g;};
 const land=part('connected-contour-terrain'),mounts=part('hierarchical-mountain-assemblies'),rocks=part('waterfall-rock-gorge');
 const paper=(fn,nu,nv,c,t,parent)=>{const m=sheet(fn,nu,nv,c,t,parent);m.userData.domain='landforms';return m;};
 const widths=[.55,1.3,2.6,4.8,7.6,14];
 const contour=(layer,z,side)=>{let d=0;for(let k=0;k<layer;k++)d+=widths[k]*(.78+.30*Math.sin(z*(.12+k*.012)+k*1.74+side)+.13*Math.cos(z*.27-k*.6));return d;};
 const colorsLeft=['#bcd48d','#8eb675','#8eb675','#518c63','#518c63','#225c56'];
 const colorsRight=['#9de0cf','#bcd48d','#8eb675','#8eb675','#518c63','#225c56'];
 // Three spatial cells, not one map-wide mesh: culling remains useful. Each
 // contour is only the visible band plus a small lap, not a fully hidden plate.
 for(const side of [-1,1])for(const [from,to] of [[-51,-17],[-17,13],[13,47]])for(let layer=0;layer<6;layer++){
  const fn=(u,v)=>{
   const z=mix(from,to,u),inner=contour(layer,z,side),outer=contour(layer+1,z,side)+.075,
    d=mix(inner,outer,v),x=shoreX(side,z)+side*d,
    y=height(side,d,z)+layer*.045+.065*Math.sin(v*Math.PI)*Math.sin(z*.19+layer);
   return V(x,y,z);
  };
  const m=paper(fn,42,layer<2?2:5,(side<0?colorsLeft:colorsRight)[layer],.075,land);m.userData.paperRole='contour-band';
 }
 // The lake's rear shore is a low paper saddle, shared with the mountain feet.
 paper((u,v)=>{const x=(u-.5)*25,z=-35.5-v*8;return V(x,datum(z)+.12+.8*v+Math.sin(u*Math.PI)*v*.4,z);},38,12,'#518c63',.09,land);

 const massifs=[
  {name:'distant-west-saddle',color:'#a7d0c4',shadow:false,spine:[[-37,0,-36],[-29,5,-43],[-22,13,-47],[-16,8,-49],[-9,0,-49]],width:[1,8,10,8,1]},
  {name:'distant-crown',color:'#a7d0c4',shadow:false,spine:[[-18,0,-43],[-11,14,-49],[-5,7,-50],[1,17,-51],[7,6,-46],[13,0,-42]],width:[1,6.5,5,7,6,1]},
  {name:'eastern-back-ridge',color:'#a7d0c4',shadow:false,spine:[[7,0,-42],[17,7,-48],[25,12,-46],[34,4,-40],[37,0,-35]],width:[1,7,10,7,1]},
  {name:'west-dragon-spine',color:'#216a7d',shadow:true,spine:[[-31,0,-13],[-27,5,-24],[-24,9.5,-31],[-21,5,-36],[-17,8,-41],[-15,0,-45]],width:[1,5,6,5,4,1]},
  {name:'east-split-summit',color:'#408b99',shadow:true,spine:[[29,0,-10],[24,4,-19],[23,9,-27],[28,5,-33],[21,3,-38],[17,0,-40]],width:[1,5.5,7,6,4,1]},
  {name:'west-lake-spur',color:'#408b99',shadow:true,spine:[[-13,0,-13],[-17,5,-19],[-16,8,-25],[-18,2,-31]],width:[1,5,5,1]},
  {name:'east-lake-spur',color:'#216a7d',shadow:true,spine:[[11,0,-13],[16,5,-19],[15,7,-25],[18,0,-31]],width:[1,5,5,1]}
 ];
 function massif(spec,index){
  const g=new THREE.Group();g.name=spec.name;mounts.add(g);
  const spine=spline(spec.spine.map(([x,y,z])=>[x,terrainHeight(x,z)+y,z]));
  const width=t=>{const q=t*(spec.width.length-1),i=Math.min(spec.width.length-2,Math.floor(q));return mix(spec.width[i],spec.width[i+1],ease(q-i));};
  const face=(t,v,side)=>{
   const p=spine.getPoint(t),tangent=spine.getTangent(t),n=V(-tangent.z,0,tangent.x).normalize(),w=width(t),
    // Toe lines sweep along the ridge. These long, unequal flanks are the
    // construction; no silhouette card conceals a conventional solid mountain.
    toe=p.clone().addScaledVector(n,side*w).addScaledVector(V(tangent.x,0,tangent.z),Math.sin(t*Math.PI)*side*1.8),
    foot=terrainHeight(toe.x,toe.z),creaseA=.30+.10*Math.sin(t*4+index),creaseB=.72+.06*Math.cos(t*3+side),
    knots=[0,creaseA,creaseB,1],heights=[1,.71+.06*Math.sin(t*5),.25,0];
   let k=0;while(v>knots[k+1]&&k<2)k++;
   const a=(v-knots[k])/(knots[k+1]-knots[k]),slope=mix(heights[k],heights[k+1],a),out=p.clone().lerp(toe,v);
   const gully=(1.7*gauss(t,.32+index*.007,.065)+1.2*gauss(t,.73-index*.009,.08))*Math.sin(v*Math.PI),
    spur=1.1*gauss(t,.53,.12)*Math.sin(v*Math.PI);
   out.y=mix(foot,p.y,slope)+Math.sin(v*Math.PI)*.23*Math.sin(t*7+side)-gully+spur;
   out.z+=Math.sin(v*Math.PI)*Math.sin(t*3+index)*.52;
   return out;
  };
  for(const side of [-1,1])for(let panel=0;panel<3;panel++){
   const fn=(t,q)=>{const ca=.30+.10*Math.sin(t*4+index),cb=.72+.06*Math.cos(t*3+side),ks=[0,ca,cb,1];return face(t,mix(ks[panel],ks[panel+1],q),side);};
   const colors=spec.color==='#a7d0c4'?(side<0?['#a7d0c4','#9de0cf','#a7d0c4']:['#65d0c5','#408b99','#a7d0c4']):[spec.color,'#408b99',spec.color];
   const m=paper(fn,index<3?38:54,3,colors[panel],.085,g);m.castShadow=spec.shadow;m.userData.paperRole='ridge-flank';
  }
  // Sparse pale laminations are attached to specific summit shoulders, not a
  // repeated cap spanning every peak. Their irregular cut exposes the ridge.
  if(index<5)paper((u,v)=>{const t=.29+u*.35,edge=.12+.04*Math.sin(u*8+index);const p=face(t,v*edge,index%2?-1:1);p.y+=.065;return p;},28,3,index<3?'#f4f1df':'#a7d0c4',.045,g).castShadow=spec.shadow;
 }
 massifs.forEach(massif);

 // Four unequal rock wings descend diagonally into the gorge. The front faces,
 // returned folds and ledges belong to one mountain foot, not a ring of bars.
 const wings=[
  {name:'west-main-stratum',foot:[[-17,2,-7],[-11,1.1,-4.8],[-3.3,.95,-6]],crest:[[-18,12,-19],[-11,13.5,-17],[-3.1,9.26,-13.5]],color:'#216a7d',bulge:1.8},
  {name:'west-returned-rock',foot:[[-22,3,-11],[-17,2,-6],[-11,1.1,-4.8]],crest:[[-23,14,-25],[-19,13,-19],[-11,13.5,-17]],color:'#408b99',bulge:-1.3},
  {name:'east-main-stratum',foot:[[3.2,.95,-6],[8.5,1.4,-4.3],[17,3,-9]],crest:[[3.1,9.26,-13.5],[9,12,-17],[16,14,-22]],color:'#408b99',bulge:1.5},
  {name:'east-returned-rock',foot:[[11,2,-6],[18,3,-8],[23,3,-15]],crest:[[12,13,-19],[18,14.5,-23],[24,13,-29]],color:'#216a7d',bulge:-1.7}
 ];
 for(const [i,w] of wings.entries()){
  const base=spline(w.foot),top=spline(w.crest);
  const surface=(u,v)=>{const a=base.getPoint(u),b=top.getPoint(u),p=a.lerp(b,v),k=.33+u*.28,
   fold=v<k?v/k:(1-v)/(1-k);
   p.z+=w.bulge*fold*Math.sin(u*Math.PI);p.x+=Math.sin(v*Math.PI)*.5*Math.sin(u*4+i);return p;};
  const m=paper(surface,30,9,w.color,.10,rocks);m.name=w.name;m.userData.paperRole='scored-rock-wing';
 }
 // Broad broken rock leaves lap the main wings at oblique angles. These are
 // unequal cut-and-bent sheets, not vertical bars or a closed low-poly boulder.
 const plates=[
  [-8,1.8,-5.9,7.0,4.3,-.35,-.22,'#408b99'],[-8.4,5.3,-10.1,6.2,4.8,.50,.20,'#216a7d'],
  [-8.7,6.2,-10.8,5.0,3.0,.15,-.10,'#408b99'],[-12,3.3,-8.0,5.8,4.8,.30,-.15,'#216a7d'],
  [7.5,1.4,-4.8,6.6,3.8,.56,.18,'#216a7d'],[8.2,4.9,-9.6,6.0,5.2,-.65,-.20,'#408b99'],
  [12,3.9,-8.4,6.8,4.2,-.30,.20,'#216a7d'],[9.4,6.8,-11.8,4.8,3.0,-.16,-.13,'#408b99']
 ];
 for(const [i,p] of plates.entries()){
  const [x,y,z,w,h,yaw,roll,c]=p,rotation=new THREE.Euler(-.10+i%3*.08,yaw,roll);
  const local=(u,v)=>{
   const wide=.62+.36*Math.sin(v*Math.PI)+.08*Math.sin(v*5+i),crease=.36+v*.16,
    xx=(u-.5)*w*wide,yy=v*h+.17*Math.sin(u*7+i)*(1-v),
    zz=(Math.abs(u-crease)*.85+.30*Math.sin(v*Math.PI))*w*.28;
   return V(xx,yy,zz);
  };
  const m=paper((u,v)=>local(u,v).applyEuler(rotation).add(V(x,y,z)),20,10,c,.095,rocks);m.name='oblique-cut-rock-'+i;m.userData.paperRole='overlapping-rock-leaf';
  // A returned side sheet on four exposed strata makes the assembly readable
  // from the original oblique craft camera instead of becoming a thin blade.
  if([0,2,4,7].includes(i))paper((u,v)=>{const p=local(.18+u*.64,v);const a=p.x;p.x=p.z*.65;p.z=a*.65;return p.applyEuler(rotation).add(V(x,y,z));},16,8,c,.08,rocks);
 }
 // The ledges turn onto the banks and leave the original waterfall mouth open.
 for(const side of [-1,1])for(let k=0;k<2;k++)paper((u,v)=>{
  const a=u*Math.PI*.76,r=3.7+k*1.4,x=side*(5.2+Math.sin(a)*r),z=-10.5+Math.cos(a)*r,
   y=1.1+k*.9+u*2.6;
  return V(x+side*v*(.7+.4*Math.sin(u*5)),y+v*.16,z-v*.7);
 },30,3,k?'#518c63':'#408b99',.085,rocks);
 assembly.updateMatrixWorld(true);
 return {assembly,regions,lakeOutline:lakeOutline(),terrainHeight,shoreX};
}
