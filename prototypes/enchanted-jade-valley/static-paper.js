import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// Bake the existing static paper into spatial/material cells. No silhouette,
// vertex, plant algorithm, colour or shadow flag is redesigned by this pass.
export function bakeStaticPaper(root){
 root.updateMatrixWorld(true);
 const originals=[];root.traverse(o=>{if(o.isMesh)originals.push(o);});
 const cells=new Map();let beforeTriangles=0;
 for(const m of originals){
  let region=m.userData.domain||'decor';for(let p=m.parent;p&&p!==root;p=p.parent)if(['connected-contour-terrain','hierarchical-mountain-assemblies','waterfall-rock-gorge'].includes(p.name)){region=p.name;break;}
  const domain=m.userData.domain||'decor';
  let g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}
  beforeTriangles+=g.attributes.position.count/3;
  g.computeBoundingBox();const center=g.boundingBox.getCenter(new THREE.Vector3()),cx=Math.floor(center.x/18),cz=Math.floor(center.z/22);
  const groups=g.groups.length?g.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];
  const materials=Array.isArray(m.material)?m.material:[m.material];
  for(const group of groups){
   const material=Array.isArray(m.material)?materials[group.materialIndex]:materials[0],key=[domain,region,cx,cz,material.uuid,m.castShadow,m.receiveShadow].join('|');
   if(!cells.has(key))cells.set(key,{material,domain,region,cx,cz,castShadow:m.castShadow,receiveShadow:m.receiveShadow,geometries:[]});
   const part=new THREE.BufferGeometry();
   for(const name of ['position','normal','uv']){
    const a=g.attributes[name],size=name==='uv'?2:3;
    part.setAttribute(name,new THREE.Float32BufferAttribute(a?Array.from(a.array.slice(group.start*size,(group.start+group.count)*size)):new Float32Array(group.count*size),size));
   }
   cells.get(key).geometries.push(part);
  }
  g.dispose();
 }
 for(const m of originals){m.removeFromParent();m.geometry.dispose();}
 let afterTriangles=0;
 for(const cell of cells.values()){
  const expanded=mergeGeometries(cell.geometries),g=mergeVertices(expanded,1e-6);expanded.dispose();g.computeBoundingBox();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,cell.material);m.castShadow=cell.castShadow;m.receiveShadow=cell.receiveShadow;
  m.name=`paper-cell-${cell.region}-${cell.cx}-${cell.cz}`;m.userData.domain=cell.domain;m.userData.artRegion=cell.region;
  root.add(m);afterTriangles+=(g.index?.count||g.attributes.position.count)/3;for(const part of cell.geometries)part.dispose();
 }
 if(beforeTriangles!==afterTriangles)throw new Error('Static paper bake changed triangle count');
 return {beforeMeshes:originals.length,afterMeshes:cells.size,beforeTriangles,afterTriangles,cellSize:[18,22],vertexWeldTolerance:1e-6,preservedVertexPositionsWithinTolerance:true};
}
