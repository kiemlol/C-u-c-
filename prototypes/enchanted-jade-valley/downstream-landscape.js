import * as THREE from 'three';

/* Lower-valley paper garden, authored in three reaches rather than tiled props.
   STOCK: clean 0.025–0.08 card; cupped leaves, scored stems, folded rock shells.
   PALETTE: existing forest/grass inks, cream/yellow flowers, taupe gorge stone.
   FORM: broadleaf groves / drooping willow / jointed bamboo / rocky meadow.
   The 52 fishing footprints remain free. No changes to upper scene recipes. */
export function buildDownstreamLandscape({root,sheet,mat,V,frame,terrainPoint,layout,terrainMeshes,countPaper=()=>{}}){
 const first=root.children.length;
 const ray=new THREE.Raycaster(),counts={broadleaf:0,willow:0,bambooGroves:0,shrubs:0,rockShells:0,flowerPatches:0,grassClumps:0},assemblies=[];
 const lerp=THREE.MathUtils.lerp,inks=['#225c56','#518c63','#8eb675','#bcd48d'];
 function point(side,z,r){return terrainPoint(side,z,r);}
 function ground(p){ray.set(V(p.x,40,p.z),V(0,-1,0));const hit=ray.intersectObjects(terrainMeshes,false)[0];if(hit)p.y=hit.point.y+.025;return p;}
 function site(side,z,r){return ground(point(side,z,r));}
 function free(p,radius){return layout.lower.every(c=>Math.hypot(p.x-c.position[0],p.z-c.position[2])>radius+c.radius+.45);}
 function leaf(p,tip,width,color,cup=.18){
  const d=tip.clone().sub(p),across=V(-d.z,0,d.x).normalize();if(across.lengthSq()<.1)across.set(1,0,0);
  sheet((u,v)=>{const w=(.025+.975*Math.sin(u*Math.PI)**.72)*width,q=p.clone().addScaledVector(d,u).addScaledVector(across,(v-.5)*w);
   q.y+=Math.sin(u*Math.PI)*cup+Math.abs(v-.5)*w*.30;return q;
  },5,2,color,.030);
 }
 function stem(points,width,color='#785e52'){
  const path=new THREE.CatmullRomCurve3(points);
  for(let k=0;k<2;k++)sheet((u,v)=>{const p=path.getPoint(u),d=path.getTangent(u),n=V(0,0,1).cross(d).normalize();if(n.lengthSq()<.1)n.set(1,0,0).cross(d).normalize();if(k)n.cross(d).normalize();
   return p.addScaledVector(n,(v-.5)*width*(1-u*.62));
  },6,2,k?'#666d58':color,.045);
 }
 function broadleaf(side,z,r,s,seed){
  const p=site(side,z,r);if(!free(p,1.7*s))return;
  counts.broadleaf++;assemblies.push({kind:'broadleaf',position:p.toArray(),reach:3.8*s});
  const top=p.clone().add(V(.35*s,5.4*s,-.30*s));stem([p,p.clone().add(V(-.23*s,2.2*s,0)),top],.48*s);
  // Seven unequal boughs hold overlapping rosettes of individually cupped card.
  for(let b=0;b<7;b++){
   const a=b*2.399+seed*.51,reach=(2.05+(b%3)*.38)*s,c=top.clone().add(V(Math.cos(a)*reach,((b%3)-1)*.50*s,Math.sin(a)*reach*.78));
   stem([p.clone().add(V(.12*s,2.6*s,0)),c.clone().add(V(-Math.cos(a)*.6*s,-.32*s,0)),c],.19*s);
   for(let j=0;j<11;j++){
    const angle=j*2.399+a,rr=Math.sqrt(j/11)*1.15*s,o=c.clone().add(V(Math.cos(angle)*rr,Math.sin(j*1.7)*.20*s,Math.sin(angle)*rr*.78)),L=(1.10+(j%3)*.19)*s;
    leaf(o,o.clone().add(V(Math.cos(angle)*L,.18*s,Math.sin(angle)*L)),(.88+(j%2)*.13)*s,inks[(j+b+seed)%4],.28*s);
   }
  }
 }
 function willow(side,z,r,s,seed){
  const p=site(side,z,r);if(!free(p,1.4*s))return;
  counts.willow++;assemblies.push({kind:'willow',position:p.toArray(),reach:4.3*s});
  const top=p.clone().add(V(.7*s,6.0*s,-.1*s));stem([p,p.clone().add(V(.1*s,2.3*s,.2*s)),top],.48*s);
  for(let b=0;b<6;b++){
   const a=b/6*Math.PI*2+seed*.6,tip=top.clone().add(V(Math.cos(a)*3.0*s,-.1*s+(b%2)*.35*s,Math.sin(a)*2.4*s));
   stem([p.clone().add(V(.4*s,3.7*s,0)),top.clone().lerp(tip,.62).add(V(0,.40*s,0)),tip],.19*s);
   for(let q=0;q<2;q++){
    const c=tip.clone().add(V(Math.cos(a+.8)*q*.45*s,0,Math.sin(a+.8)*q*.45*s)),end=c.clone().add(V(Math.cos(a)*.35*s,-(2.6+(b%3)*.25)*s,Math.sin(a)*.4*s));
    stem([c,c.clone().lerp(end,.55).add(V(.28*s,0,0)),end],.07*s,'#518c63');
    for(let j=0;j<6;j++){const t=(j+.25)/6,o=c.clone().lerp(end,t),angle=a+(j%2?-.9:.9),L=(.85-.25*t)*s;
     leaf(o,o.clone().add(V(Math.cos(angle)*L,-.44*s,Math.sin(angle)*L)),.38*s,inks[(j+b+1)%4],.08*s);}
   }
  }
 }
 function bamboo(side,z,r,s,seed){
  const p=site(side,z,r);if(!free(p,1.8*s))return;
  counts.bambooGroves++;assemblies.push({kind:'bamboo',position:p.toArray(),reach:2.8*s});
  for(let k=0;k<5;k++){
   const a=k*2.399+seed,base=ground(p.clone().add(V(Math.cos(a)*.7*s,0,Math.sin(a)*.7*s))),H=(4.5+(k%3)*.8)*s,lean=V(Math.cos(a)*.65*s,H,Math.sin(a)*.65*s);
   stem([base,base.clone().addScaledVector(lean,.5),base.clone().add(lean)],.23*s,'#518c63');
   for(let j=1;j<5;j++){
    const o=base.clone().addScaledVector(lean,j/5);
    // A short collar folds round the stem; it is geometry, not painted joints.
    sheet((u,v)=>{const angle=u*Math.PI*2;return o.clone().add(V(Math.cos(angle)*.12*s,(v-.5)*.09*s,Math.sin(angle)*.12*s));},8,1,'#bcd48d',.025);
    if(j===1)continue;
    const ang=a+j*1.5,e=o.clone().add(V(Math.cos(ang)*1.15*s,.30*s,Math.sin(ang)*1.15*s));stem([o,e],.065*s,'#518c63');
    for(let n=0;n<5;n++){const q=o.clone().lerp(e,(n+.7)/5),dir=ang+(n%2?-.7:.7);leaf(q,q.clone().add(V(Math.cos(dir)*.95*s,-.12*s,Math.sin(dir)*.95*s)),.27*s,inks[(j+n+k)%3],.08*s);}
   }
  }
 }
 function shrub(side,z,r,s,seed){
  const p=site(side,z,r);if(!free(p,1.05*s))return;counts.shrubs++;
  // Cupped oval foliage on three crossed, lobed backing cards, not green balls.
  for(let k=0;k<3;k++){
   const angle=k*Math.PI/3+seed*.5,w=2.2*s,h=(.8+k*.14)*s;
   sheet((u,v)=>{const x=(u-.5)*w,top=(.18+Math.sin(u*Math.PI)**.65*(.85+.12*Math.cos(u*22+seed)))*h;
    return p.clone().add(V(Math.cos(angle)*x,v*top,Math.sin(angle)*x+Math.sin(v*Math.PI)*.13*s));
   },12,3,inks[(k+seed)%3],.035);
  }
  for(let j=0;j<11;j++){const a=j*2.399+seed,o=p.clone().add(V(Math.cos(a)*.6*s,.38*s,Math.sin(a)*.6*s));leaf(o,o.clone().add(V(Math.cos(a)*.85*s,.45*s,Math.sin(a)*.85*s)),.65*s,inks[(j+1)%4],.14*s);}
 }
 const stone=['#8d8980','#a49b8c','#b3a38c','#777b80','#666d78','#96938c'];
 function cap(points,color){
  const shape=new THREE.Shape(points.map(p=>new THREE.Vector2(p.x,-p.z))),g=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false});
  g.rotateX(-Math.PI/2);const positions=g.attributes.position;for(let i=0;i<positions.count;i++){let near=0,best=Infinity;for(let j=0;j<points.length;j++){const d=(positions.getX(i)-points[j].x)**2+(positions.getZ(i)-points[j].z)**2;if(d<best){best=d;near=j;}}positions.setY(i,positions.getY(i)+points[near].y);}g.computeVertexNormals();const m=new THREE.Mesh(g,[mat(color),mat('#666d78')]);m.castShadow=m.receiveShadow=true;root.add(m);countPaper();
 }
 function rock(side,z,r,w,h,seed){
  const p=site(side,z,r);if(!free(p,w*.70+.10))return;counts.rockShells++;
  const plan=Array.from({length:6},(_,i)=>{const a=i/6*Math.PI*2+seed*.31,R=w*(.42+.07*Math.sin(i*2.3+seed));return V(Math.cos(a)*R,0,Math.sin(a)*R*.76);}),heights=plan.map((_,i)=>h*(.84+.12*Math.cos(i*1.7+seed)));
  // Six cut panels enclose a folded paper shell; two thin lid cards expose the
  // laminated crown. Unequal facets + a deliberate diagonal crease, no ico mesh.
  for(let i=0;i<6;i++)sheet((u,v)=>{const a=plan[i],b=plan[(i+1)%6],q=a.clone().lerp(b,u),k=lerp(1,.73,v),notch=Math.sin(v*Math.PI)*Math.abs(u-.5)*.10;
   q.multiplyScalar(k+notch);q.y=lerp(-.06,lerp(heights[i],heights[(i+1)%6],u),v);return p.clone().add(q);
  },2,3,stone[(seed+i)%6],.045);
  const top=plan.map((q,i)=>p.clone().addScaledVector(q,.73).add(V(0,heights[i],0)));
  for(let layer=0;layer<2;layer++)cap(top.map(q=>q.clone().add(V(0,layer*.055,0))),stone[(seed+layer+1)%6]);
 }
 function grass(side,z,r,s,seed){
  const p=site(side,z,r);if(!free(p,.65*s))return;counts.grassClumps++;
  for(let j=0;j<7;j++){const a=seed*.7+j*2.399,L=(.65+(j%3)*.28)*s,o=p.clone().add(V(Math.cos(a)*.12*s,0,Math.sin(a)*.12*s));
   leaf(o,o.clone().add(V(Math.cos(a)*L*.45,L*.85,Math.sin(a)*L*.45)),.22*s,inks[(j+1)%4],.08*s);}
 }
 function flowers(side,z,r,s,seed){
  const base=site(side,z,r);if(!free(base,1.1*s))return;counts.flowerPatches++;
  for(let i=0;i<5;i++){
   const a=i*2.399+seed,p=ground(base.clone().add(V(Math.cos(a)*Math.sqrt(i/5)*.85*s,0,Math.sin(a)*Math.sqrt(i/5)*.85*s))),c=p.clone().add(V(0,(.45+(i%3)*.15)*s,0));
   stem([p,c],.045*s,'#518c63');
   for(let k=0;k<5;k++){const b=k/5*Math.PI*2;leaf(c,c.clone().add(V(Math.cos(b)*.28*s,.04*s,Math.sin(b)*.28*s)),.22*s,seed%4===1?'#edacae':i%3?'#f4f1df':'#e5c77f',.10*s);}
   leaf(p,p.clone().add(V(Math.cos(a)*.55*s,.12*s,Math.sin(a)*.55*s)),.33*s,'#8eb675',.08*s);
  }
 }
 // Deliberately staggered grove groups: airy openings alternate with dense crowns.
 for(const args of [[-1,52,17,.92,1],[1,56,18,1.05,2],[-1,65,18,1.12,3],[-1,57,20,.75,12],[-1,69,19.6,.77,13],[1,69,17,.88,4],[1,61,19.7,.79,14],[-1,76,18,.87,5],[1,98,18,1.04,6],[-1,105,18,.94,7],[-1,109,20,.76,15],[1,112,17,1.13,8],[1,116,19.8,.74,16],[-1,119,17,1.04,9]])broadleaf(...args);
 for(const args of [[1,49,16.2,.86,1],[-1,67,16.2,.88,2],[1,102,16.4,.85,3],[-1,115,16.2,.86,4]])willow(...args);
 for(const args of [[-1,80,16,.95,1],[-1,87,18,1.12,2],[1,79,18,.92,3],[1,88,15.6,1.03,4],[1,94,19,.80,5],[-1,94,17,.84,6]])bamboo(...args);
 const clusters=[[-1,53,7.2],[-1,57,6.5],[-1,61,7.0],[1,72,6.8],[1,81,6.9],[1,85,7.1],[1,89,6.7],[-1,100,6.6],[-1,104,7],[-1,108,6.8],[1,117,6.7]];
 for(const [i,[side,z,r]]of clusters.entries()){
  rock(side,z,r,1.5+(i%3)*.30,.80+(i%3)*.28,i+1);
  for(let j=0;j<4+(i%3);j++)rock(side,z+(j-2)*.80,r+(j%3-1)*.85,.40+(j%3)*.20,.23+(j%3)*.13,i*5+j+2);
  grass(side,z+1.7,r+.6,.65,i);grass(side,z-1.4,r+1.0,.75,i+4);
 }
 // Outer-bend low outcrops and understorey connect the wooded hills to shore.
 for(const [i,[side,z,r]]of [[-1,55,14],[1,65,14],[-1,72,15],[1,81,14],[-1,96,15],[1,107,14],[-1,116,14]].entries()){
  rock(side,z,r,2.3+(i%2)*.6,1.3+(i%3)*.3,30+i);rock(side,z+1.7,r+.7,1.05,.68,48+i);
  shrub(side,z-2.0,r+1.1,1.15,i);flowers(side,z+2.5,r-.3,1.2,i);flowers(side,z+3.7,r+1.3,1.0,i+1);grass(side,z+2,r+1.5,1.2,i);
 }
 for(const [i,[side,z,r]]of [[1,52,12.8],[-1,54,13],[-1,68,13],[1,74,13],[-1,84,12.8],[1,91,12.8],[-1,100,13],[1,106,12.8],[-1,111,13],[1,117,13]].entries()){
  shrub(side,z,r,.85+(i%3)*.13,i+3);flowers(side,z+1.6,r+1.8,1.2,i+2);flowers(side,z+2.8,r+2.3,.95,i+3);grass(side,z-1.4,r+.5,.95,i);
 }
 for(const args of [[-1,74,16.2,3.2,2.8,73],[1,92,17.3,3.7,3.1,74],[-1,110,16.0,3.0,2.4,75]])rock(...args);
 root.userData.downstreamLandscape={...counts,paperPanels:root.children.length-first,assemblies,regions:[{name:'Broadleaf and willow grove',z:[44,74]},{name:'Bamboo bends',z:[74,98]},{name:'Rock and flower meadow',z:[98,120]}],fishingFootprintsReserved:52};
}
