const {chromium}=require('@playwright/test'),fs=require('node:fs');
const phase=process.env.PHASE||'after',url=phase==='before'?'http://localhost:3004':'http://localhost:3000',dir='renders/rear-shore-correction/'+phase;
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']}),page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});page.setDefaultTimeout(180000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(url+'/?capture',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.jadePrototype?.ready);
 await page.evaluate(()=>Object.assign(jadePrototype.views,{oblique:{target:[0,7,-10],distance:57,pitch:37,yaw:32},reference:{target:[0,5,-10],distance:45,pitch:23,yaw:0},shore:{target:[0,9,-23],distance:58,pitch:57,yaw:0},fishing:{target:[-11.5,9,-21],distance:31,pitch:50,yaw:-32}}));
 const metrics=await page.evaluate(async()=>{
  const {scene}=jadePrototype,root=scene.getObjectByName('jade-valley-art-prototype'),materials=new Set(),geometries=new Set(),gorgeSignatures=[];
  root.updateMatrixWorld(true);let meshes=0,nonFinite=0,shoreMeshes=0,invalidIndices=0,degenerateShoreTriangles=0,frontageVertices=0,shoreGeometryMaxZ=-Infinity;
  const sha=async(parts)=>{const n=parts.reduce((s,p)=>s+p.byteLength,0),a=new Uint8Array(n);let k=0;for(const p of parts){a.set(new Uint8Array(p.buffer,p.byteOffset,p.byteLength),k);k+=p.byteLength;}return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('');};
  for(const o of root.children){if(!o.isMesh)continue;meshes++;geometries.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>materials.add(m));
   for(const key of ['position','normal'])for(const n of o.geometry.attributes[key]?.array||[])if(!Number.isFinite(n))nonFinite++;
   if(o.userData.shoreSurface){const p=o.geometry.attributes.position;for(let k=0;k<p.count;k++){const z=p.getZ(k);shoreGeometryMaxZ=Math.max(shoreGeometryMaxZ,z);if(z>=-17.0)frontageVertices++;}}
   if(o.userData.upperLakeShore){shoreMeshes++;const p=o.geometry.attributes.position,idx=o.geometry.index,count=idx?idx.count:p.count;
    for(let k=0;k<count;k+=3){const ids=[0,1,2].map(n=>idx?idx.getX(k+n):k+n);if(ids.some(n=>n<0||n>=p.count)){invalidIndices++;continue;}const q=ids.map(n=>[p.getX(n),p.getY(n),p.getZ(n)]),a=q[1].map((x,i)=>x-q[0][i]),b=q[2].map((x,i)=>x-q[0][i]),cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(cross.reduce((s,n)=>s+n*n,0)<1e-14)degenerateShoreTriangles++;}
   }
   if(o.userData.referenceGorge){const parts=Object.keys(o.geometry.attributes).sort().map(k=>o.geometry.attributes[k].array);if(o.geometry.index)parts.push(o.geometry.index.array);parts.push(new TextEncoder().encode(JSON.stringify({matrix:o.matrixWorld.elements,groups:o.geometry.groups,materials:ms.map(m=>({type:m.type,color:m.color?.getHex(),side:m.side,normalScale:m.normalScale?.toArray(),transparent:m.transparent,opacity:m.opacity})),cast:o.castShadow,receive:o.receiveShadow})));gorgeSignatures.push(await sha(parts));}
  }
  jadePrototype.setView('overview');return {...jadePrototype.stats(),meshes,geometries:geometries.size,usedMaterials:materials.size,shoreMeshes,nonFinite,invalidIndices,degenerateShoreTriangles,frontageVertices,shoreGeometryMaxZ:Number.isFinite(shoreGeometryMaxZ)?shoreGeometryMaxZ:null,gorgeSignatures:gorgeSignatures.sort()};
 });
 let clearings=[];
 if(phase==='after')clearings=await page.evaluate(async()=>{
  const source=await(await fetch('/scene.js')).text(),url=source.match(/from ["']([^"']*\/three\.js[^"']*)["']/)[1],T=await import(url),root=jadePrototype.scene.getObjectByName('jade-valley-art-prototype'),ray=new T.Raycaster(),land=root.children.filter(m=>m.userData.shoreSurface);const out=[];
  for(const c of root.userData.upperLakeShore.fishingClearings){let onLand=true,clear=true;const heights=[],blockers=new Set();for(let i=0;i<13;i++){const a=i/12*Math.PI*2,r=i===12?0:c.radius,x=c.position[0]+Math.cos(a)*r,z=c.position[2]+Math.sin(a)*r;ray.set(new T.Vector3(x,45,z),new T.Vector3(0,-1,0));const hit=ray.intersectObjects(land,false)[0];if(!hit){onLand=false;continue;}heights.push(hit.point.y);const all=ray.intersectObjects(root.children,false).find(h=>h.point.y>hit.point.y+.15&&h.point.y<hit.point.y+3.6);if(all){clear=false;blockers.add(all.object.name||'existing botanical mesh');}}
   out.push({...c,samplesOnLand:onLand,clearOfObstacles:clear,heightRange:[Math.min(...heights),Math.max(...heights)],blockers:[...blockers]});}
  return out;
 });
 for(const view of ['overview','falls','oblique','game']){await page.evaluate(v=>jadePrototype.setView(v),view);await page.screenshot({path:dir+'/'+view+'-1080x1920.png'});console.log('Rendered '+view);}
 await page.setViewportSize({width:1920,height:1080});
 for(const view of ['shore','fishing','reference','overview']){await page.evaluate(v=>jadePrototype.setView(v),view);await page.screenshot({path:dir+'/'+view+'-1920x1080.png'});console.log('Rendered '+view);}
 // Diagnostic masks of the original rock surfaces, with all other scene
 // geometry still writing depth. These reveal any loss of visible old cliff.
 await page.evaluate(async()=>{
  const source=await(await fetch('/scene.js')).text(),url=source.match(/from ["']([^"']*\/three\.js[^"']*)["']/)[1],T=await import(url),root=jadePrototype.scene.getObjectByName('jade-valley-art-prototype'),inks=['#8d8980','#a49b8c','#b3a38c','#777b80','#666d78','#96938c','#8ea365','#739251'],colors=new Set();
  for(const ink of inks){colors.add(new T.Color(ink).getHex());for(const k of [.7,.72])colors.add(new T.Color(ink).multiplyScalar(k).getHex());}
  const white=new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide,toneMapped:false}),black=new T.MeshBasicMaterial({color:'#000000',side:T.DoubleSide,toneMapped:false});
  for(const o of root.children){if(!o.isMesh)continue;const m=Array.isArray(o.material)?o.material[0]:o.material,target=o.userData.referenceGorge&&o.name.startsWith('reference-gorge-')&&colors.has(m.color.getHex());o.material=target?white:black;}
  jadePrototype.scene.background.set('#000000');jadePrototype.renderer.shadowMap.enabled=false;
 });
 await page.evaluate(()=>jadePrototype.setView('reference'));await page.screenshot({path:dir+'/reference-cliff-mask-1920x1080.png'});
 await page.setViewportSize({width:1080,height:1920});await page.evaluate(()=>jadePrototype.setView('falls'));await page.screenshot({path:dir+'/falls-cliff-mask-1080x1920.png'});
 fs.writeFileSync(dir+'/validation.json',JSON.stringify({phase,metrics,clearings,errors,cameras:await page.evaluate(()=>jadePrototype.views),shore:await page.evaluate(()=>jadePrototype.scene.getObjectByName('jade-valley-art-prototype').userData.upperLakeShore||null),fpsMeasured:false},null,2));
 await browser.close();if(errors.length||metrics.nonFinite||metrics.invalidIndices||metrics.degenerateShoreTriangles)throw Error(JSON.stringify({errors,nonFinite:metrics.nonFinite,invalidIndices:metrics.invalidIndices,degenerateTriangles:metrics.degenerateShoreTriangles}));
 console.log(JSON.stringify({meshes:metrics.meshes,calls:metrics.drawCalls,triangles:metrics.triangles,shoreMeshes:metrics.shoreMeshes,clearings:clearings.map(c=>({onLand:c.samplesOnLand,clear:c.clearOfObstacles,span:c.heightRange[1]-c.heightRange[0]}))}));
})().catch(e=>{console.error(e);process.exit(1)});
