const {chromium}=require('@playwright/test');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto('http://localhost:3004/?capture',{waitUntil:'networkidle',timeout:180000});
 await page.waitForFunction(()=>window.jadePrototype?.ready,null,{timeout:180000});
 const stats=await page.evaluate(()=>jadePrototype.stats());
 const geometry=await page.evaluate(()=>{let meshes=0,nonFinite=0;jadePrototype.scene.traverse(o=>{if(!o.isMesh)return;meshes++;for(const key of ['position','normal']){const a=o.geometry.attributes[key]?.array;if(a)for(const n of a)if(!Number.isFinite(n))nonFinite++;}});return {meshes,nonFinite};});
 for(const name of ['overview','falls','botanical','craft','game']){
  await page.evaluate(name=>jadePrototype.setView(name),name);
  await page.screenshot({path:`renders/${name}-1080x1920.png`});
  console.log('Rendered '+name);
 }
 await page.setViewportSize({width:1920,height:1080});
 await page.evaluate(()=>jadePrototype.setView('overview'));
 await page.screenshot({path:'renders/overview-1920x1080.png'});
 fs.writeFileSync('renders/validation.json',JSON.stringify({errors,stats,geometry,views:5,portrait:[1080,1920],landscape:[1920,1080],cameraMatch:{pitch:48,shortSideFov:28},runtimePerformanceMeasured:false},null,2));
 await browser.close();if(errors.length)throw Error(JSON.stringify(errors));console.log(JSON.stringify(stats));
})().catch(e=>{console.error(e);process.exit(1)});
