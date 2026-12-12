// Same Chromium / deterministic static-scene capture path as capture-reference-gorge.cjs.
const {chromium}=require('@playwright/test'),fs=require('node:fs');
const phase=process.env.PHASE||'after',out=`renders/downstream-landscape/${phase}`;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});page.setDefaultTimeout(180000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://localhost:3004/?capture',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.jadePrototype?.ready);
 const hasLandscape=await page.evaluate(()=>!!jadePrototype.scene.getObjectByName('jade-valley-art-prototype').userData.downstreamLandscape);
 if(phase==='before'&&hasLandscape)throw Error('Baseline requires the 38ab662 checkout; refusing to overwrite before images with the new landscape.');
 await page.evaluate(()=>Object.assign(jadePrototype.views,{
  grove:{target:[0,3,60],distance:76,pitch:49,yaw:-10},bamboo:{target:[0,3,85],distance:78,pitch:49,yaw:14},
  meadow:{target:[0,3,108],distance:76,pitch:49,yaw:-10},detail:{target:[-17,4,65],distance:27,pitch:43,yaw:-22}
 }));
 const metrics=await page.evaluate(async()=>{
  const root=jadePrototype.scene.getObjectByName('jade-valley-art-prototype'),signatures=[],sha=async parts=>{const a=new Uint8Array(parts.reduce((s,p)=>s+p.byteLength,0));let n=0;for(const p of parts){a.set(new Uint8Array(p.buffer,p.byteOffset,p.byteLength),n);n+=p.byteLength;}return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),n=>n.toString(16).padStart(2,'0')).join('');};
  root.updateMatrixWorld(true);let meshes=0,triangles=0,extensionMeshes=0,extensionTriangles=0,nonFinite=0;const materials=new Set();
  for(const m of root.children){if(!m.isMesh)continue;meshes++;const g=m.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;triangles+=t;const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach(x=>materials.add(x));
   for(const k of ['position','normal'])for(const v of g.attributes[k]?.array||[])if(!Number.isFinite(v))nonFinite++;
   if(m.userData.valleyExtension){extensionMeshes++;extensionTriangles+=t;continue;}if(m.userData.fishingMarkers)continue;
   const parts=Object.keys(g.attributes).sort().map(k=>g.attributes[k].array);if(g.index)parts.push(g.index.array);parts.push(new TextEncoder().encode(JSON.stringify({matrix:m.matrixWorld.elements,groups:g.groups,materials:ms.map(x=>({color:x.color.getHex(),type:x.type})),cast:m.castShadow,receive:m.receiveShadow})));signatures.push(await sha(parts));
  }
  return {meshes,triangles,usedMaterials:materials.size,extensionMeshes,extensionTriangles,nonFinite,inheritedSignatures:signatures.sort(),landscape:root.userData.downstreamLandscape||null};
 });
 const frames=[];
 for(const [w,h,views]of [[1080,1920,['full','downstream','falls']],[1920,1080,['full','grove','bamboo','meadow','detail']]]){
  await page.setViewportSize({width:w,height:h});
  for(const view of views){await page.evaluate(v=>jadePrototype.setView(v),view);await page.screenshot({path:`${out}/${view}-${w}x${h}.png`});
   frames.push(await page.evaluate(v=>({view:v,width:innerWidth,height:innerHeight,...jadePrototype.stats()}),view));console.log(`Rendered ${phase} ${view} ${w}x${h}`);}
 }
 fs.writeFileSync(`${out}/validation.json`,JSON.stringify({phase,metrics,frames,errors,runtimeFpsMeasured:false},null,2));await browser.close();if(errors.length||metrics.nonFinite)throw Error(JSON.stringify({errors,nonFinite:metrics.nonFinite}));
 console.log(JSON.stringify({phase,meshes:metrics.meshes,triangles:metrics.triangles,frames:frames.map(f=>({view:f.view,calls:f.drawCalls,triangles:f.triangles}))}));
})().catch(e=>{console.error(e);process.exit(1)});
