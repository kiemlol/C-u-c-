const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function extract(code,name){let start=code.indexOf('function '+name+'('),brace=code.indexOf('{',start),depth=1,i=brace+1;assert.ok(start>=0);while(depth){depth+=(code[i]==='{')-(code[i]==='}');i++;}return code.slice(start,i);}
(async()=>{
 const THREE=await import('three');const {shoreX,lakeOutline,terrainHeight}=await import('./landforms.js');
 const {bakeStaticPaper}=await import('./static-paper.js');
 const old=execFileSync('git',['show','3aa71ac:prototypes/enchanted-jade-valley/scene.js'],{encoding:'utf8'}),now=fs.readFileSync('scene.js','utf8');
 const protectedFunctions=JSON.parse(fs.readFileSync('renders/stage-0.1a/protected-functions.json'));
 for(const [name,sha] of Object.entries(protectedFunctions)){assert.equal(hash(extract(now,name)),sha,name+' changed');assert.equal(hash(extract(old,name)),sha);}
 function section(s,a,b){return s.slice(s.indexOf(a),s.indexOf(b)).trim();}
 assert.equal(section(now,'const scene =','const root='),section(old,'const scene =','const root='),'lighting changed');
 assert.equal(section(now,'const views={','};let current='),section(old,'const views={','};let current='),'original camera views changed');
 assert.equal(section(now,'// Rolled waterfall:','// Root placement'),section(old,'// Rolled waterfall:','// Root placement'),'waterfall changed');
 assert.equal(section(now,'// Recessed jade water','// Only the lake outline'),section(old,'// Recessed jade water','// Banks: each complete'),'river water changed');
 const vendor=JSON.parse(fs.readFileSync('renders/vendor-sha256.json'));
 for(const [name,sha] of Object.entries(vendor))assert.equal(hash(fs.readFileSync('vendor/lib/'+name)),sha,'Papercraft '+name);
 const palette=new Set(['#104c58','#216a7d','#20939e','#48bebc','#65d0c5','#9de0cf','#225c56','#518c63','#8eb675','#bcd48d','#408b99','#a7d0c4','#f4f1df','#edacae','#e5c77f','#785e52']);
 for(const color of fs.readFileSync('landforms.js','utf8').match(/#[0-9a-f]{6}/gi)||[])assert.ok(palette.has(color.toLowerCase()),'landform colour outside approved palette: '+color);
 const outline=lakeOutline();assert.ok(outline.length>100);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 for(let i=0;i<outline.length;i++)for(let j=i+2;j<outline.length;j++){
  if(i===0&&j===outline.length-1)continue;const a=outline[i],b=outline[(i+1)%outline.length],c=outline[j],d=outline[(j+1)%outline.length];
  assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-12&&cross(c,d,a)*cross(c,d,b)<-1e-12),'shoreline self-intersection');
 }
 for(let z=-35.5;z<=-13.5;z+=.1)assert.ok(shoreX(1,z)>shoreX(-1,z),'lake width');
 assert.ok(Math.abs(shoreX(-1,-13.5)+2.85)<1e-8&&Math.abs(shoreX(1,-13.5)-2.85)<1e-8,'waterfall mouth');
 for(let z=-51;z<=47;z+=.4)for(let x=-35;x<=35;x+=.7)assert.ok(Number.isFinite(terrainHeight(x,z)));
 for(const z of [-17,13])for(const x of [-25,-15,15,25])assert.ok(Math.abs(terrainHeight(x,z-1e-5)-terrainHeight(x,z+1e-5))<1e-3,'terrain cell seam');
 // Independent world-space coverage check for the static bake, with transformed
 // parents, indexed/non-indexed geometry, multiple materials and shadow flags.
 const root=new THREE.Group(),parent=new THREE.Group();parent.position.set(2,3,4);parent.rotation.y=.6;root.add(parent);
 const materials=[new THREE.MeshLambertMaterial({color:'#216a7d'}),new THREE.MeshLambertMaterial({color:'#8eb675'})];
 for(let i=0;i<4;i++){const m=new THREE.Mesh(i%2?new THREE.PlaneGeometry(2,3):new THREE.BoxGeometry(2,.08,3),i<2?materials[0]:materials[1]);m.position.set(i*.3,0,0);m.rotation.x=.4;m.scale.set(1,1.1,.9);m.castShadow=m.receiveShadow=true;m.userData.domain='landforms';parent.add(m);}
 function coverage(){root.updateMatrixWorld(true);const out=[];root.traverse(m=>{if(!m.isMesh)return;const g=m.geometry,idx=g.index,ps=g.attributes.position;for(let i=0;i<(idx?.count||ps.count);i+=3){let v=[];for(let j=0;j<3;j++)v.push(new THREE.Vector3().fromBufferAttribute(ps,idx?idx.getX(i+j):i+j).applyMatrix4(m.matrixWorld));const c=v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1/3),area=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length()/2;out.push([m.material.uuid,m.castShadow,m.receiveShadow,c.x,c.y,c.z,area]);}});return out.sort((a,b)=>a[0].localeCompare(b[0])||a[3]-b[3]||a[4]-b[4]||a[5]-b[5]);}
 const before=coverage();const baked=bakeStaticPaper(root),after=coverage();assert.equal(before.length,after.length);assert.equal(baked.beforeTriangles,baked.afterTriangles);
 // Pair by the closest same-material triangle centroid to avoid relying on a
 // particular vertex order or the optimizer's internal partitioning.
 for(const a of before){const j=after.findIndex(b=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]&&a.slice(3).every((n,k)=>Math.abs(n-b[k+3])<2e-5));assert.ok(j>=0,'bake changed world-space triangle/material/shadow');after.splice(j,1);}
 console.log('PASS: protected plants, water, lighting, camera and Papercraft; lake outline and mouth; terrain continuity; static bake world-space coverage.');
})().catch(e=>{console.error(e);process.exit(1)});
