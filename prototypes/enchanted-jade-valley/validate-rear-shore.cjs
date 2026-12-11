const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const base='e9626a6786b6f037d42f4a8109a346a186412869',dir='renders/rear-shore-correction',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const old=execFileSync('git',['show',base+':prototypes/enchanted-jade-valley/scene.js'],{encoding:'utf8'}),current=fs.readFileSync('scene.js','utf8');
const outside=current.replace("import { buildUpperLakeShore, batchUpperLakeShoreTrees } from './upper-lake-shore.js';\n",'').replace(/\/\/ UPPER LAKE SHORE LAND BEGIN[\s\S]*?\/\/ UPPER LAKE SHORE LAND END\n/,'').replace(/\/\/ UPPER LAKE SHORE TREES BEGIN[\s\S]*?\/\/ UPPER LAKE SHORE TREES END\n/,'').replace('blossomTree(-11.0,9.7,-17,.50,20);','blossomTree(-9,9.7,-17,.50,20);');
assert.equal(outside,old,'Source differs beyond added upper shore, two new tree calls and local blossom relocation');
assert.equal(sha(fs.readFileSync('reference-gorge.js')),sha(execFileSync('git',['show',base+':prototypes/enchanted-jade-valley/reference-gorge.js'])));
for(const [name,hash]of Object.entries(JSON.parse(fs.readFileSync('renders/vendor-sha256.json'))))assert.equal(sha(fs.readFileSync('vendor/lib/'+name)),hash);
const before=JSON.parse(fs.readFileSync(dir+'/before/validation.json')),after=JSON.parse(fs.readFileSync(dir+'/after/validation.json'));
assert.equal(before.metrics.gorgeSignatures.length,78);assert.deepEqual(before.metrics.gorgeSignatures,after.metrics.gorgeSignatures,'Water/lake/cliff geometry or material changed');
assert.deepEqual(before.cameras,after.cameras);assert.deepEqual(before.errors,[]);assert.deepEqual(after.errors,[]);
for(const key of ['nonFinite','invalidIndices','degenerateShoreTriangles'])assert.equal(after.metrics[key],0);
assert.equal(after.metrics.frontageVertices,0,'New ground entered the reserved frontage');assert.ok(after.metrics.shoreGeometryMaxZ < -17.0);
assert.equal(after.clearings.length,8);
for(const c of after.clearings){assert.ok(c.samplesOnLand);assert.ok(c.clearOfObstacles,JSON.stringify(c));assert.ok(c.heightRange[1]-c.heightRange[0]<.18);}
const report={baselineCommit:base,originalSceneSourceRestoredApartFromShoreAdditions:true,frontageEmptyOfNewLand:true,shoreGeometryMaxZ:after.metrics.shoreGeometryMaxZ,oldWaterAndCliffModuleUnchanged:true,vendorUnchanged:true,waterLakeCliffMeshesUnchanged:78,camerasAndLightSourceUnchanged:true,noPageErrors:true,finiteGeometry:true,invalidIndices:0,degenerateTriangles:0,clearingsChecked:8,samplesPerClearing:13,clearingDiameter:2.1,maxHeightVariation:Math.max(...after.clearings.map(c=>c.heightRange[1]-c.heightRange[0])),fpsMeasured:false};
const cost=['sheets','meshes','geometries','usedMaterials','drawCalls','triangles','shoreMeshes'].map(key=>({metric:key,before:before.metrics[key],after:after.metrics[key],change:after.metrics[key]-before.metrics[key]}));
fs.writeFileSync(dir+'/scope-validation.json',JSON.stringify(report,null,2));fs.writeFileSync(dir+'/render-cost.json',JSON.stringify(cost,null,2));console.log('PASS',report);console.log(cost);
