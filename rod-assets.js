import * as THREE from 'three';
import {RODS,rodById} from './fishing-rods.js';
import {buildBloodScythe} from './scythe-assets.js';
/* PAPER SPEC: Frontal 2D matte sheets; bamboo print/length retained. Jade reinforced silver collars,
   cloud-blue laminated wave plates, oxblood/charcoal dragon relief with muted gold.
   Shaft length 3.00–3.04, grip <= .32 wide; layered ink and cut lips, no emission.
   Two bending paper joints and a true named tip anchor; geometry/materials shared.
   QA: four poles together, in-hand 1080x1920, tip/line alignment in all phases. */
// Subdivide the existing bamboo sheet without changing its silhouette or print at rest.
// A private pose buffer is allocated lazily only for bending; neutral geometry stays shared.
function flexibleSheet(source){let geo=source.index?source.toNonIndexed():source.clone();for(let level=0;level<2;level++){const next=new THREE.BufferGeometry(),attributes=Object.entries(geo.attributes),values=Object.fromEntries(attributes.map(([name])=>[name,[]]));const triangles=[[[1,0,0],[.5,.5,0],[.5,0,.5]],[[.5,.5,0],[0,1,0],[0,.5,.5]],[[.5,0,.5],[0,.5,.5],[0,0,1]],[[.5,.5,0],[0,.5,.5],[.5,0,.5]]];for(let i=0;i<geo.attributes.position.count;i+=3)for(const triangle of triangles)for(const bary of triangle)for(const [name,attr] of attributes)for(let c=0;c<attr.itemSize;c++)values[name].push(bary.reduce((v,w,k)=>v+w*attr.array[(i+k)*attr.itemSize+c],0));for(const [name,attr] of attributes)next.setAttribute(name,new THREE.Float32BufferAttribute(values[name],attr.itemSize));for(const g of geo.groups)next.addGroup(g.start*4,g.count*4,g.materialIndex);geo.dispose();geo=next;}return geo;}
const factories=new WeakMap();
export function rodFactoryFor(card,ellipse,rect){if(!factories.has(card))factories.set(card,createRodAssetFactory({card,ellipse,rect}));return factories.get(card);}
export function createRodAssetFactory({card,ellipse,rect}){
 const templates=new Map();
 function build(def){const group=new THREE.Group();group.name='rod-'+def.id;group.userData.visualStyle='paper-2d';group.userData.rodId=def.id;const a=def.art;
  if(def.id==='bamboo'){const sheet=card([[-.045,0],[.045,0],[.065,3],[-.025,3]],a.body),original=sheet.geometry;sheet.geometry=flexibleSheet(original);original.dispose();group.add(sheet);const tip=new THREE.Object3D();tip.name='rodTip';tip.position.set(...a.tip);group.add(tip);return group;}
  function sheet(parent,pts,color,z=0,paint){const node=card(pts,color,paint|| (P=>{P.gradient(color,a.ink);P.felt(.16);P.rim();}),{pxPerUnit:90,edgeWidth:.025});node.position.z=z;parent.add(node);return node;}
  const grip=def.level===2?'#536a5e':def.level===3?'#445669':'#394145';
  sheet(group,[[-.1,-.08],[.1,-.08],[.12,.62],[.075,.85],[-.075,.85],[-.12,.62]],grip,.01,P=>{P.gradient(grip,a.ink);for(let i=0;i<6;i++)P.layer([[-.1,.04+i*.1],[.1,.1+i*.1],[.1,.15+i*.1],[-.1,.09+i*.1]],i%2?a.accent:'#9baaa0');P.rim();});
  sheet(group,[[-.075,.55],[.075,.55],[.065,1.08],[-.045,1.08]],a.body);
  const first=new THREE.Group(),second=new THREE.Group();first.name='rodFlex1';second.name='rodFlex2';first.position.y=1.05;second.position.y=1.05;group.add(first);first.add(second);
  sheet(first,[[-.045,0],[.065,0],[.052,1.06],[-.035,1.06]],a.body);
  sheet(second,[[-.035,0],[.052,0],[a.tip[0]+.023,a.tip[1]-2.1],[a.tip[0]-.023,a.tip[1]-2.1]],a.body);
  for(const y of [.7,1.13,1.95,2.55]){const parent=y<1.05?group:y<2.1?first:second,base=y<1.05?0:y<2.1?1.05:2.1;sheet(parent,[[-.09,y-base],[.09,y-base],[.09,y-base+.09],[-.09,y-base+.09]],a.accent,.045);}
  for(const y of [.84,1.74,2.65]){const parent=y<1.05?group:y<2.1?first:second,base=y<1.05?0:y<2.1?1.05:2.1;sheet(parent,[[.04,y-base],[.19,y-base+.06],[.17,y-base+.19],[.035,y-base+.14]],a.accent,.06,P=>{P.gradient(a.accent,a.ink);P.layer([[.075,y-base+.055],[.145,y-base+.085],[.135,y-base+.135],[.07,y-base+.11]],a.ink);P.rim();});}
  if(def.level>=3){
   sheet(group,[[-.13,.63],[-.19,.81],[-.1,1.02],[0,.94],[.11,1.06],[.18,.88],[.13,.68]],a.body,.085,P=>{P.gradient(a.body,a.ink);P.layer([[-.14,.78],[-.08,.89],[0,.82],[.08,.94],[.13,.84],[.07,.77],[-.01,.74]],a.accent);P.layer([[-.1,.69],[-.04,.77],[.04,.73],[.1,.8],[.09,.7],[0,.66]],'#b8caca');P.rim();});
   for(const y of [.3,1.4,2.28]){const parent=y<1.05?group:y<2.1?first:second,base=y<1.05?0:y<2.1?1.05:2.1;sheet(parent,[[-.075,y-base],[-.04,y-base+.1],[.06,y-base+.14],[.09,y-base+.07],[.02,y-base+.045]],a.accent,.085);}
   sheet(second,[[-.025,.76],[-.14,.88],[-.06,.95],[.035,.9],[.13,.99],[.1,.86],[.04,.81]],a.accent,.06);
  }
  if(def.level===4){
   sheet(group,[[-.09,.62],[-.24,.73],[-.22,.94],[-.12,1.1],[.04,1.16],[.2,1.05],[.25,.9],[.12,.96],[.13,.83],[.01,.86],[-.05,.75]],a.accent,.12,P=>{P.gradient(a.accent,'#897147');P.layer([[-.15,.85],[-.09,1.02],[.05,1.06],[.16,.99],[.06,.96],[.04,.87]],a.ink);P.layer(ellipse(.035,1.015,.032,.024),'#b97159');P.rim();});
   sheet(group,[[-.12,.04],[-.18,-.09],[0,-.22],[.18,-.09],[.12,.04]],a.accent,.04);
   sheet(first,[[-.04,.1],[.04,.17],[-.025,.37],[.045,.55],[-.03,.78],[.025,.94],[-.075,.83],[-.04,.62],[-.095,.39],[-.045,.22]],a.accent,.07);
  }
  const tip=new THREE.Object3D();tip.name='rodTip';tip.position.set(a.tip[0],a.tip[1]-2.1,a.tip[2]);second.add(tip);return group;
 }
 return function createRod(id,skinId='classic'){if(skinId==='blood-scythe'){if(!templates.has(skinId))templates.set(skinId,buildBloodScythe({card,ellipse}));const group=templates.get(skinId).clone(true),joint=group.getObjectByName('scythe-flex'),bolts=group.getObjectByName('scythe-lightning').children;return {id:rodById(id).id,skinId,group,tip:group.getObjectByName('rodTip'),joints:[joint],framingAnchors:[0,1,2,3].map(i=>group.getObjectByName('scythe-bound-'+i)),setFlex(value){joint.rotation.z=-value*.25;},animateFX(t,phase){const beat=Math.floor(t*6),u=t*6-beat;for(let i=0;i<bolts.length;i++)bolts[i].visible=u<.68&&(beat*7+i*3)%5<2;}};}const def=rodById(id);if(!templates.has(def.id))templates.set(def.id,build(def));const group=templates.get(def.id).clone(true);const sheet=group.children[0],neutral=def.id==='bamboo'?sheet.geometry:null;let bent=null,lastFlex=0;return {id:def.id,skinId:'classic',group,tip:group.getObjectByName('rodTip'),joints:[group.getObjectByName('rodFlex1'),group.getObjectByName('rodFlex2')].filter(Boolean),setFlex(value){if(neutral){if(Math.abs(value-lastFlex)<.00001)return;lastFlex=value;if(!value){sheet.geometry=neutral;this.tip.position.set(...def.art.tip);return;}bent ||= neutral.clone();sheet.geometry=bent;const pos=bent.attributes.position,base=neutral.attributes.position;for(let i=0;i<pos.count;i++)pos.setX(i,base.getX(i)+value*base.getY(i)*base.getY(i)/3);pos.needsUpdate=true;bent.computeVertexNormals();bent.computeBoundingSphere();this.tip.position.x=def.art.tip[0]+value*3;}else for(let i=0;i<this.joints.length;i++)this.joints[i].rotation.z=-value*(i?1:.65);}};};
}
// Compact UI drawing mirrors the shaft, reinforcement, grip and motif of each model.
export function rodIllustration(id){const r=rodById(id),a=r.art;return `<svg viewBox="0 0 180 64" role="img" aria-label="${r.name}"><g transform="translate(18 49) rotate(-16)"><path d="M0 -3 145 -2 145 2 0 3Z" fill="${a.body}" stroke="${a.ink}"/><path d="M-3 -5 30 -5 30 5 -3 5Z" fill="${r.level===1?a.body:a.ink}" stroke="${a.ink}"/>${r.level>1?[6,13,20,36,70,106,134].map(x=>`<path d="M${x} -5v10" stroke="${a.accent}" stroke-width="3"/>`).join(''):''}${r.level>=3?`<path d="m34 -4 4-6 5 5 6-6 6 8-7 4-6-3-5 3Z" fill="${a.accent}"/>`:''}${r.level===4?`<path d="m28 -6 4-10 8-3 10 8-8-2-2 7Z" fill="${a.accent}" stroke="${a.ink}"/>`:''}</g></svg>`;}
