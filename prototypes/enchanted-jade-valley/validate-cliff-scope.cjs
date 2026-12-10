const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const base='3aa71ac29c0958b9e732eef14c98e4a8e435f62e';
function split(s){const start=s.indexOf('function cliff(');assert.ok(start>=0);let end=s.indexOf('{',start)+1,d=1;while(d){d+=(s[end]==='{')-(s[end]==='}');end++;}return {outside:s.slice(0,start)+s.slice(end),cliff:s.slice(start,end)};}
const old=split(execFileSync('git',['show',base+':prototypes/enchanted-jade-valley/scene.js'],{encoding:'utf8'}));
const now=split(fs.readFileSync('scene.js','utf8'));assert.equal(now.outside,old.outside,'Scene differs from Stage 0 outside cliff()');
const hashes=JSON.parse(fs.readFileSync('renders/vendor-sha256.json'));for(const [name,hash] of Object.entries(hashes))assert.equal(sha(fs.readFileSync('vendor/lib/'+name)),hash);
const before=JSON.parse(fs.readFileSync('renders/targeted-cliff/before/validation.json'));
const after=JSON.parse(fs.readFileSync('renders/targeted-cliff/after/validation.json'));
assert.equal(before.metrics.cliffMeshes,36,'Baseline cliff classification');
assert.deepEqual(after.metrics.nonCliffSignatures,before.metrics.nonCliffSignatures,'Non-cliff world geometry/material/pose changed');
assert.deepEqual(after.cameras,before.cameras,'Camera changed');
assert.deepEqual(before.errors,[]);assert.deepEqual(after.errors,[]);assert.equal(after.metrics.nonFinite,0);
const result={baselineCommit:base,onlyCliffFunctionChanged:true,outsideFunctionSha256:sha(now.outside),libraryUnchanged:true,nonCliffMeshesVerified:after.metrics.nonCliffSignatures.length,nonCliffGeometryMaterialPoseIdentical:true,camerasIdentical:true,noPageErrors:true,finiteGeometry:true};
fs.writeFileSync('renders/targeted-cliff/scope-validation.json',JSON.stringify(result,null,2));console.log('PASS',JSON.stringify(result));
