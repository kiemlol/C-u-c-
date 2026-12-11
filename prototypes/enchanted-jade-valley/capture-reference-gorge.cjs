const {chromium}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const phase=process.env.PHASE||'after',url=phase==='before'?'http://localhost:3004':'http://localhost:3000';
const out=`renders/reference-gorge/${phase}`;fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.goto(url+'/?capture',{waitUntil:'networkidle'});await p.waitForFunction(()=>window.jadePrototype?.ready);
 await p.evaluate(phase=>{
  Object.assign(jadePrototype.views,{oblique:{target:[0,7,-10],distance:57,pitch:37,yaw:32},wide:{target:[0,8,-5],distance:156,pitch:49,yaw:0},reference:{target:[0,5,-10],distance:45,pitch:23,yaw:0}});
  const root=jadePrototype.scene.getObjectByName('jade-valley-art-prototype');
  if(phase==='before'&&(root.children[67].name!=='scored-mountain-sheet'||!root.children[85].userData.targetedCliff))throw Error('Baseline source order differs from a4bc7ab');
  window.cliffMeshes=root.children.filter((o,i)=>o.isMesh&&(phase==='before'?((i>=2&&i<15)||(i>=53&&i<67)||(i>=85&&i<187)):o.userData.referenceGorge));
 },phase);
 const metrics=await p.evaluate(async()=>{
  const {scene,renderer}=jadePrototype,cliffs=new Set(cliffMeshes),materials=new Set(),geometries=new Set(),signature=[];
  scene.updateMatrixWorld(true);let meshes=0,nonFinite=0,invalidGorgeIndices=0,degenerateGorgeTriangles=0;
  const bounds=new THREEBox();
  function THREEBox(){this.min=[Infinity,Infinity,Infinity];this.max=[-Infinity,-Infinity,-Infinity];}
  const sha=async parts=>{let size=0;for(const a of parts)size+=a.byteLength;const all=new Uint8Array(size);let at=0;for(const a of parts){all.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength;}return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',all)),n=>n.toString(16).padStart(2,'0')).join('');};
  const objects=[];scene.traverse(o=>{if(o.isMesh)objects.push(o);});
  for(const o of objects){meshes++;geometries.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>materials.add(m));
   for(const key of ['position','normal'])for(const n of (o.geometry.attributes[key]?.array||[]))if(!Number.isFinite(n))nonFinite++;
   if(cliffs.has(o)){
    const pos=o.geometry.attributes.position,idx=o.geometry.index,count=idx?idx.count:pos.count;
    for(let t=0;t<count;t+=3){const ids=[0,1,2].map(k=>idx?idx.getX(t+k):t+k);if(ids.some(n=>n<0||n>=pos.count)){invalidGorgeIndices++;continue;}
     const ps=ids.map(n=>[pos.getX(n),pos.getY(n),pos.getZ(n)]),a=ps[1].map((n,k)=>n-ps[0][k]),b=ps[2].map((n,k)=>n-ps[0][k]),cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
     if(cross.reduce((s,n)=>s+n*n,0)<1e-14)degenerateGorgeTriangles++;
    }
    const a=o.geometry.attributes.position,m=o.matrixWorld.elements,b=bounds;
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];for(let k=0;k<3;k++){b.min[k]=Math.min(b.min[k],q[k]);b.max[k]=Math.max(b.max[k],q[k]);}}
   }else{
    const parts=[];for(const key of Object.keys(o.geometry.attributes).sort())parts.push(o.geometry.attributes[key].array);if(o.geometry.index)parts.push(o.geometry.index.array);
    const meta=JSON.stringify({matrix:o.matrixWorld.elements,groups:o.geometry.groups,materials:ms.map(m=>({type:m.type,color:m.color?.getHex(),side:m.side,normalScale:m.normalScale?.toArray(),transparent:m.transparent,opacity:m.opacity})),cast:o.castShadow,receive:o.receiveShadow});
    parts.push(new TextEncoder().encode(meta));signature.push(await sha(parts));
   }
  }
  jadePrototype.setView('overview');return {...jadePrototype.stats(),meshes,geometries:geometries.size,usedMaterials:materials.size,nonFinite,invalidGorgeIndices,degenerateGorgeTriangles,gorgeMeshes:cliffs.size,scopeBounds:bounds,unchangedSignatures:signature.sort()};
 });
 for(const view of ['overview','falls','craft','oblique','game']){await p.evaluate(v=>jadePrototype.setView(v),view);await p.screenshot({path:path.join(out,view+'-1080x1920.png')});console.log('Rendered '+view);}
 await p.setViewportSize({width:1920,height:1080});
 for(const view of ['overview','wide','reference']){await p.evaluate(v=>jadePrototype.setView(v),view);await p.screenshot({path:path.join(out,view+'-1920x1080.png')});}
 await p.setViewportSize({width:1080,height:1920});
 await p.evaluate(()=>cliffMeshes.forEach(m=>m.visible=false));
 for(const view of ['overview','falls']){await p.evaluate(v=>jadePrototype.setView(v),view);await p.screenshot({path:path.join(out,view+'-without-gorge.png')});}
 fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({phase,metrics,errors,cameras:await p.evaluate(()=>jadePrototype.views),light:'Unchanged Stage 0',runtimeFpsMeasured:false},null,2));
 await browser.close();if(errors.length||metrics.nonFinite)throw Error(JSON.stringify({errors,nonFinite:metrics.nonFinite}));
 console.log(JSON.stringify({meshes:metrics.meshes,calls:metrics.drawCalls,triangles:metrics.triangles,gorgeMeshes:metrics.gorgeMeshes,bounds:metrics.scopeBounds}));
})().catch(e=>{console.error(e);process.exit(1)});
