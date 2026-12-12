import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { buildValleyExtension, createFishingMarkers } from './valley-extension.js';
import { buildUpperLakeShore } from './upper-lake-shore.js';
const source=readFileSync(new URL('./scene.js',import.meta.url),'utf8'),root=new THREE.Group(),mats=new Map();
const mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));return mats.get(c);};
// Run the actual shared sheet constructor, not a simplified terrain surrogate.
const sheet=new Function('THREE','root','mat','addBatch','dark','let sheetCount=0;'+source.slice(source.indexOf('function sheet('),source.indexOf('const V='))+'return sheet;')(THREE,root,mat,()=>{throw Error('Unexpected batch');},(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString());
const V=(...p)=>new THREE.Vector3(...p),upperLakeShore=buildUpperLakeShore({root,sheet,V});
const inherited=root.children.slice(),layout=buildValleyExtension({root,sheet,mat,V,upperLakeShore});
assert.equal(layout.lower.length,52);assert.equal(layout.upper.length,8);
assert.equal(layout.capacity,60);assert.deepEqual(root.children.slice(0,inherited.length),inherited);
const extension=root.children.filter(m=>m.userData.valleyExtension);root.updateMatrixWorld(true);
let nonFinite=0,invalidIndices=0,triangles=0,vertices=0,degenerate=0;
const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
for(const o of extension){const g=o.geometry,p=g.attributes.position,idx=g.index,n=idx?idx.count:p.count;vertices+=p.count;triangles+=n/3;
 for(const attr of Object.values(g.attributes))for(const x of attr.array)if(!Number.isFinite(x))nonFinite++;
 for(let i=0;i<n;i+=3){const ids=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);if(ids.some(k=>k<0||k>=p.count)){invalidIndices++;continue;}
 a.fromBufferAttribute(p,ids[0]);b.fromBufferAttribute(p,ids[1]).sub(a);c.fromBufferAttribute(p,ids[2]).sub(a);if(b.cross(c).lengthSq()<1e-14)degenerate++;}
}
assert.equal(nonFinite,0);assert.equal(invalidIndices,0);assert.equal(degenerate,0);
const ray=new THREE.Raycaster(),clearings=[];
for(const s of layout.lower){const heights=[];
 for(let j=0;j<13;j++){const r=j===12?0:s.radius,angle=j/12*Math.PI*2,x=s.position[0]+Math.cos(angle)*r,z=s.position[2]+Math.sin(angle)*r;
  ray.set(V(x,30,z),V(0,-1,0));const hit=ray.intersectObjects(extension.filter(m=>m.userData.downstreamTerrain),false)[0];assert(hit,'Missing standing ground '+s.id);heights.push(hit.point.y);
  const obstructions=ray.intersectObjects(extension.filter(m=>m.userData.downstreamDecor),false).filter(h=>h.point.y>hit.point.y+.15&&h.point.y<hit.point.y+3.6);
  assert.equal(obstructions.length,0,'Vegetation/stone obstruction at seat '+s.id);}
 assert(Math.max(...heights)-Math.min(...heights)<.05,'Uneven standing ground '+s.id+': '+JSON.stringify(heights));
 assert(Math.abs(heights[12]-s.position[1])<.03,'Standing height mismatch '+s.id);
 clearings.push({id:s.id,position:s.position,groundHeight:heights[12],heightVariation:Math.max(...heights)-Math.min(...heights)});
}
let minimumSpacing=Infinity;
for(let i=0;i<52;i++)for(let j=i+1;j<52;j++)minimumSpacing=Math.min(minimumSpacing,V(...layout.lower[i].position).distanceTo(V(...layout.lower[j].position)));
assert(minimumSpacing>1.44);
const markers=createFishingMarkers(root,layout);assert.equal(markers.count,60);assert.equal(markers.visible,false);
// Exercise the installed OrbitControls through real pointer handlers, using
// the production viewer settings. This does not substitute for device QA.
class Surface {constructor(){this.listeners=new Map();this.style={};this.clientHeight=844;this.clientWidth=390;}
 addEventListener(t,f){if(!this.listeners.has(t))this.listeners.set(t,new Set());this.listeners.get(t).add(f);}
 removeEventListener(t,f){this.listeners.get(t)?.delete(f);}
 emit(t,p={}){for(const f of [...(this.listeners.get(t)||[])])f({type:t,pointerType:'touch',preventDefault(){},...p});}
 setPointerCapture(){}releasePointerCapture(){}getBoundingClientRect(){return {left:0,top:0,width:390,height:844};}}
const doc=new Surface(),canvas=new Surface();canvas.ownerDocument=doc;
const camera=new THREE.PerspectiveCamera(48,390/844,.1,650);camera.position.set(0,55,70);
const configure=source.slice(source.indexOf('const controls=new OrbitControls'),source.indexOf('const views='));
const controls=new Function('THREE','OrbitControls','camera','renderer','render',configure+'return controls;')(THREE,OrbitControls,camera,{domElement:canvas},()=>{});
const down=(id,x,y)=>canvas.emit('pointerdown',{pointerId:id,pageX:x,pageY:y}),move=(id,x,y)=>doc.emit('pointermove',{pointerId:id,pageX:x,pageY:y}),up=(id)=>doc.emit('pointerup',{pointerId:id});
const before=camera.position.clone();down(1,140,300);move(1,205,335);up(1);assert(camera.position.distanceTo(before)>.1,'One-finger orbit failed');
down(1,100,300);down(2,200,300);let distance=controls.getDistance();move(1,70,300);move(2,230,300);assert(controls.getDistance()<distance,'Pinch out did not zoom in');
distance=controls.getDistance();move(1,110,300);move(2,190,300);assert(controls.getDistance()>distance,'Pinch in did not zoom out');
let target=controls.target.clone();move(1,135,320);move(2,215,320);assert(controls.target.distanceTo(target)>.1,'Two-finger pan failed');up(1);up(2);
// Test cancellation and the remaining finger after a multi-touch transition.
down(1,100,300);down(2,200,300);canvas.emit('pointercancel',{pointerId:2});move(1,125,310);up(1);assert(camera.position.toArray().every(Number.isFinite));
controls.dispose();
const result={capacity:60,lowerClearings:52,upperClearings:8,addedRiverLength:76,lowerMinimumSpacing:minimumSpacing,extensionMeshes:extension.length,extensionGeometries:new Set(extension.map(m=>m.geometry)).size,extensionMaterials:new Set(extension.map(m=>m.material)).size,extensionTriangles:triangles,extensionVertices:vertices,nonFinite,invalidIndices,degenerateTriangles:degenerate,all52GroundFootprintsPass:true,all52HeadroomChecksPass:true,landscape:root.userData.downstreamLandscape,touchEventSimulation:{orbit:true,zoomIn:true,zoomOut:true,pan:true,cancel:true},browserQA:false,runtimePerformanceMeasured:false,clearings};
mkdirSync(new URL('./renders/valley-extension/',import.meta.url),{recursive:true});writeFileSync(new URL('./renders/valley-extension/validation.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,clearings:undefined,landscape:{...result.landscape,assemblies:undefined}},null,2));
