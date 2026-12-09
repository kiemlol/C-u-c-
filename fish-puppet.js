import * as THREE from 'three';
/* 2D paper puppet: seams are overlapping die-cut sheets. All motion is in the
   illustration plane, with small fin folds. Upper lip/hook stays at local zero.
   No gameplay RNG, geometry edits, or clone-shared animation state. */
export function clipPaper(points,axis,bound,greater=true){
 const result=[];if(!points.length)return result;
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],insideA=greater?a[axis]>=bound:a[axis]<=bound,insideB=greater?b[axis]>=bound:b[axis]<=bound;
  if(insideA)result.push([...a]);if(insideA!==insideB){const t=(bound-a[axis])/(b[axis]-a[axis]);result.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}}
 return result;
}
export function buildFishPuppet({spec,parts,tailAt,card}){
 const root=new THREE.Group(),head=new THREE.Group(),body=new THREE.Group(),rear=new THREE.Group(),tail=new THREE.Group(),jaw=new THREE.Group();
 root.name=spec.id||spec.name;head.name='fish-head';body.name='fish-body';rear.name='fish-rear';tail.name='fish-tail';jaw.name='fish-jaw';root.add(head);
 const skin=parts.find(p=>p.role==='body'),minX=Math.min(...skin.pts.map(p=>p[0])),neck=minX*.25,back=minX*.65;
 body.position.set(neck,0,-.018);rear.position.set(back-neck,0,-.018);tail.position.set(tailAt[0]-back,tailAt[1],-.01);jaw.position.set(neck*.85,-.035,.015);head.add(body,jaw);body.add(rear);rear.add(tail);
 const mouth=new THREE.Object3D();mouth.name='fish-mouth';root.add(mouth);
 function cut(part,pts=part.pts){const node=card(pts,part.color,part.paint|| (P=>{P.gradient(part.color,part.shade);P.felt(.12);for(const l of part.layers||[])P.layer(l.pts,l.color);P.rim();}),{pxPerUnit:85,edgeWidth:.025});node.position.z=part.z||0;node.rotation.x=part.fold||0;node.userData.role=part.role;return node;}
 function put(parent,part,pts=part.pts,x=0,y=0){if(pts.length<3||Math.abs(pts.reduce((sum,p,i)=>{const q=pts[(i+1)%pts.length];return sum+p[0]*q[1]-q[0]*p[1];},0))<1e-8)return;const node=cut(part,pts);node.position.x=-x;node.position.y=-y;parent.add(node);return node;}
 // Cut a real head and lower jaw from the original silhouette/print, not a
 // painted jaw that leaves the solid original body behind when it opens.
 const front=clipPaper(skin.pts,0,neck-.015),mid=clipPaper(clipPaper(skin.pts,0,neck+.015,false),0,back-.015),aft=clipPaper(skin.pts,0,back+.015,false);
 put(head,skin,clipPaper(front,1,-.04));put(jaw,skin,clipPaper(front,1,-.025,false),jaw.position.x,jaw.position.y);put(body,skin,mid,neck);put(rear,skin,aft,back);
 const finNames={dorsal:0,lower:0};
 for(const part of parts){if(part===skin)continue;
  if(part.role==='tail'){tail.add(cut(part));continue;}
  if(part.role==='dorsal'||part.role==='lower'){
   const i=finNames[part.role]++,closest=[...part.pts].sort((a,b)=>Math.abs(a[1])-Math.abs(b[1])).slice(0,2),x=(closest[0][0]+closest[1][0])/2,y=(closest[0][1]+closest[1][1])/2,parent=x<back?rear:body,origin=x<back?back:neck;
   const fin=new THREE.Group();fin.name=part.role==='dorsal'?`fish-dorsal-${i}`:i===0?'fish-pectoral-0':`fish-pelvic-${i}`;fin.position.set(x-origin,y,0);fin.userData.fin=true;fin.userData.phase=i+(part.role==='lower'?1.4:0);parent.add(fin);put(fin,part,part.pts,x,y);continue;
  }
  const cx=part.pts.reduce((n,p)=>n+p[0],0)/part.pts.length,maxY=Math.max(...part.pts.map(p=>p[1]));
  const facial=part.role==='eye'||part.role==='mouth'||part.role==='upper-teeth';
  if(part.role==='jaw'||(cx>neck&&maxY<-.07&&!facial))put(jaw,part,part.pts,jaw.position.x,jaw.position.y);
  else if(cx>neck&&!facial&&Math.min(...part.pts.map(p=>p[1]))<-.04){put(head,part,clipPaper(part.pts,1,-.025));put(jaw,part,clipPaper(part.pts,1,-.025,false),jaw.position.x,jaw.position.y);}
  else if(facial||cx>neck)put(head,part);
  else put(cx<back?rear:body,part,part.pts,cx<back?back:neck);
 }
 root.userData.spec=spec;root.userData.rigVersion=2;root.userData.mouth=[0,0,0];return root;
}
const bindings=new WeakMap();
export function fishPuppetFor(root){let rig=bindings.get(root);if(!rig){const fins=[];root.traverse(n=>{if(n.userData.fin)fins.push(n);});rig={head:root.getObjectByName('fish-head'),body:root.getObjectByName('fish-body'),rear:root.getObjectByName('fish-rear'),tail:root.getObjectByName('fish-tail'),jaw:root.getObjectByName('fish-jaw'),mouth:root.getObjectByName('fish-mouth'),fins};bindings.set(root,rig);}return rig;}
export function animateFishPuppet(root,t,phase='swim',seed=0){
 const r=fishPuppetFor(root);if(!r.head)return;const active=phase==='fight'||phase==='display'||phase==='escape',speed=active?17:phase==='bite'?11:7,amp=active?1:phase==='hoist'?.65:.45,w=t*speed+seed;
 r.head.rotation.z=Math.sin(w)*.018*amp;r.body.rotation.z=Math.sin(w-.65)*.09*amp;r.rear.rotation.z=Math.sin(w-1.35)*.19*amp;r.tail.rotation.z=Math.sin(w-2.1)*.48*amp;r.tail.rotation.y=Math.sin(w-1.8)*.12*amp;
 const bite=phase==='bite'||phase==='fight',open=bite?.03+Math.max(0,Math.sin(t*8+seed))*.36:.055+(1+Math.sin(t*6+seed))*.065;r.jaw.rotation.z=-open;
 for(const fin of r.fins){const q=w*.65+fin.userData.phase;fin.rotation.z=Math.sin(q)*.17*amp;fin.rotation.y=Math.sin(q+.7)*.12*amp;}
}
