const {chromium}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const phase=process.env.PHASE||'after';
const url=process.env.PROTOTYPE_URL||(phase==='before'?'http://localhost:3004':'http://localhost:3006');
const out=path.join('renders/stage-0.1a',phase);fs.mkdirSync(out,{recursive:true});
const benchmarkFrames=Number(process.env.BENCHMARK_FRAMES??20);
const extraViews={mountains:{target:[0,13,-30],distance:69,pitch:49,yaw:12},terrain:{target:[-8,4,16],distance:45,pitch:49,yaw:8},lake:{target:[0,10,-24],distance:45,pitch:49,yaw:-8},overviewWide:{target:[0,8,-5],distance:156,pitch:49,yaw:0},mountainStudy:{target:[-23,16,-30],distance:47,pitch:43,yaw:48}};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.setDefaultTimeout(180000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.goto(url+'/?capture',{waitUntil:'networkidle',timeout:180000});await p.waitForFunction(()=>window.jadePrototype?.ready);
 await p.evaluate(views=>Object.assign(jadePrototype.views,views),extraViews);
 async function wide(){
  await p.setViewportSize({width:1920,height:1080});await p.evaluate(()=>jadePrototype.setView('overviewWide'));
  await p.screenshot({path:path.join(out,'overview-wide-1920x1080.png')});
  if(phase==='after'){await p.setViewportSize({width:1080,height:1920});await p.evaluate(()=>{jadePrototype.setDiagnostic('mountains-only');jadePrototype.setView('mountainStudy');});await p.screenshot({path:path.join(out,'mountain-study-oblique.png')});await p.evaluate(()=>jadePrototype.setDiagnostic('all'));}
 }
 async function board(){if(phase==='after'&&fs.existsSync('comparison.html')){await p.setViewportSize({width:1800,height:1400});await p.goto(url+'/comparison.html',{waitUntil:'networkidle'});await p.screenshot({path:'renders/stage-0.1a/comparison-board.png',fullPage:true});}}
 if(process.env.WIDE_ONLY){await wide();const file=path.join(out,'validation.json'),record=JSON.parse(fs.readFileSync(file));Object.assign(record.views,extraViews);await board();record.supplementErrors=errors;fs.writeFileSync(file,JSON.stringify(record,null,2));await browser.close();if(errors.length)throw Error(JSON.stringify(errors));return;}
 const metrics=await p.evaluate(async(benchmarkFrames)=>{
  const api=jadePrototype;api.setView('overview');const {renderer,scene,camera}=api,gl=renderer.getContext();
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const materials=new Set(),geometries=new Set();let meshes=0,vertices=0,geometryTriangles=0,nonFinite=0;
  scene.traverse(o=>{if(!o.isMesh)return;meshes++;geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))materials.add(m);});
  for(const g of geometries){vertices+=g.attributes.position.count;geometryTriangles+=(g.index?.count||g.attributes.position.count)/3;for(const key of ['position','normal'])for(const n of (g.attributes[key]?.array||[]))if(!Number.isFinite(n))nonFinite++;}
  const frame=()=>new Promise(r=>requestAnimationFrame(r));
  for(let i=0;i<(benchmarkFrames?3:0);i++){await frame();renderer.render(scene,camera);gl.finish();}
  const samples=[],intervals=[];let previous=null,start=performance.now();
  for(let i=0;i<benchmarkFrames;i++){await frame();const t=performance.now();if(previous!==null)intervals.push(t-previous);previous=t;renderer.render(scene,camera);gl.finish();samples.push(performance.now()-t);}
  const elapsed=performance.now()-start,sorted=[...samples].sort((a,b)=>a-b),sortedIntervals=[...intervals].sort((a,b)=>a-b);
  const stats=api.stats();
  return {...stats,meshes,geometries:geometries.size,usedMaterials:materials.size,vertices,geometryTriangles,nonFinite,
   runtime:{method:'RAF render loop, 3 warmup frames; gl.finish after every render; static overview, no game actors. Frame intervals include browser GPU/compositor scheduling; render-call duration alone is not GPU frame time.',viewport:[1080,1920],deviceScaleFactor:1,frames:benchmarkFrames,elapsedMs:elapsed,observedFps:benchmarkFrames?benchmarkFrames*1000/elapsed:null,frameMedianMs:sortedIntervals[Math.floor(sortedIntervals.length/2)],frameP95Ms:sortedIntervals[Math.floor(sortedIntervals.length*.95)],renderMedianMs:sorted[Math.floor(sorted.length/2)],renderP95Ms:sorted[Math.floor(sorted.length*.95)],renderMeanMs:samples.length?samples.reduce((a,b)=>a+b,0)/samples.length:null,renderSamplesMs:samples,frameIntervalsMs:intervals,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),version:gl.getParameter(gl.VERSION)}};
 },benchmarkFrames);
 console.log(phase,JSON.stringify({meshes:metrics.meshes,calls:metrics.drawCalls,triangles:metrics.triangles,fps:metrics.runtime.observedFps}));
 for(const name of ['overview','falls','botanical','craft','game','mountains','terrain','lake']){
  await p.evaluate(name=>jadePrototype.setView(name),name);await p.screenshot({path:path.join(out,name+'-1080x1920.png')});console.log('Rendered '+name);
 }
 await p.setViewportSize({width:1920,height:1080});await p.evaluate(()=>jadePrototype.setView('overview'));
 await p.screenshot({path:path.join(out,'overview-1920x1080.png')});
 await wide();
 if(phase==='after'){
  await p.setViewportSize({width:1080,height:1920});
  for(const name of ['mountains','terrain','falls']){await p.evaluate(name=>{jadePrototype.setDiagnostic('landforms');jadePrototype.setView(name);},name);await p.screenshot({path:path.join(out,name+'-no-vegetation.png')});}
  await p.evaluate(()=>{jadePrototype.setDiagnostic('mountains-only');jadePrototype.setView('mountains');});await p.screenshot({path:path.join(out,'mountains-isolated.png')});
  await p.evaluate(()=>jadePrototype.setDiagnostic('all'));
 }
 const result={phase,metrics,errors,views:{...await p.evaluate(()=>jadePrototype.views)},lighting:'Stage 0 light settings unchanged',cameraConditions:'Identical camera records, viewport, DPR and renderer settings for matched pairs'};
 fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(result,null,2));
 await board();
 await browser.close();if(errors.length||metrics.nonFinite)throw Error(JSON.stringify({errors,nonFinite:metrics.nonFinite}));
})().catch(e=>{console.error(e);process.exit(1)});
