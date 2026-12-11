const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const base='a4bc7ab69ba1a82e480f518cc11526b35a843541',dir='renders/reference-gorge',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const allowed=[['// Recessed jade water','// Banks:'],['// High lake:','// Paper pleats:'],['// Cliff lamellae:','// Root placement']];
function outside(s){s=s.replace("import { buildReferenceGorge } from './reference-gorge.js';\n",'');for(const [a,b] of allowed){const start=s.indexOf(a),end=s.indexOf(b,start);assert.ok(start>=0&&end>start);s=s.slice(0,start)+s.slice(end);}return s;}
const old=execFileSync('git',['show',base+':prototypes/enchanted-jade-valley/scene.js'],{encoding:'utf8'}),now=fs.readFileSync('scene.js','utf8');
assert.equal(outside(now),outside(old),'Source outside river/lake/gorge scope changed');
const hashes=JSON.parse(fs.readFileSync('renders/vendor-sha256.json'));for(const [name,hash] of Object.entries(hashes))assert.equal(sha(fs.readFileSync('vendor/lib/'+name)),hash);
const before=JSON.parse(fs.readFileSync(dir+'/before/validation.json')),after=JSON.parse(fs.readFileSync(dir+'/after/validation.json'));
assert.equal(before.metrics.gorgeMeshes,129,'Baseline water/lake/cliff/local shoulders classification');
assert.equal(before.metrics.unchangedSignatures.length,794);
assert.ok(after.metrics.unchangedSignatures.length===before.metrics.unchangedSignatures.length&&after.metrics.unchangedSignatures.every((h,i)=>h===before.metrics.unchangedSignatures[i]),'Outside geometry/material/pose changed');
assert.deepEqual(before.cameras,after.cameras);assert.deepEqual(before.errors,[]);assert.deepEqual(after.errors,[]);
assert.equal(after.metrics.nonFinite,0);assert.equal(after.metrics.invalidGorgeIndices,0);assert.equal(after.metrics.degenerateGorgeTriangles,0);
const result={baselineCommit:base,sourceOutsideWaterAndGorgeIdentical:true,outsideSha256:sha(outside(now)),libraryUnchanged:true,unchangedMeshesVerified:794,unchangedGeometryMaterialPose:true,camerasAndLightingUnchanged:true,noPageErrors:true,finiteGeometry:true,invalidIndices:0,degenerateGorgeTriangles:0};
fs.writeFileSync(dir+'/scope-validation.json',JSON.stringify(result,null,2));console.log('PASS',result);
