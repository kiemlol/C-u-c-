import * as THREE from 'three';
import {rodFactoryFor} from './rod-assets.js';
import {decorateReaper,animateReaper} from './reaper-assets.js';
/* PAPER SPEC — standing 2D chibi puppets, not crossed-volume people.
   Reference: big expressive head, planted feet, both hands on a diagonal pole.
   Original river outfits/hair (no copied anime characters): teal, ochre, coral,
   indigo, ivory, plum; charcoal hair, cream collars and warm kraft cut edges.
   3.6-unit height, .045 matte stock, layered prints, hip/knee/elbow creases.
   Counter-yaw keeps the paper readable on both banks; no camera changes.
   Six shared templates; per-instance transforms/IK only, no per-frame texture work. */
const templates=new WeakMap(),upgradeTemplates=new WeakMap();
const outfits=[['#377f78','#e1ce9e','#344a51','#354247'],['#c38b3e','#f1d694','#555a59','#453e39'],['#b87369','#edd2b0','#566e74','#774b3d'],['#536b93','#d6c7a2','#384b61','#343e49'],['#dad9bd','#578b81','#536374','#d5c6a1'],['#887093','#e3cba0','#4a5167','#61483b']];
const states=['idle','bite','fight','hoist','display','blink','regret'];
function templateFor(variant,card,ellipse,rect){
 if(!templates.has(card))templates.set(card,new Map());const cache=templates.get(card);if(cache.has(variant))return cache.get(variant);
 if(variant==='blood-reaper'){const puppet=decorateReaper(templateFor(3,card,ellipse,rect).clone(true),{card,ellipse,rect,states});cache.set(variant,puppet);return puppet;}
 const [cloth,accent,pants,hair]=outfits[variant],puppet=new THREE.Group();puppet.name='paper-puppet';
 function sheet(parent,name,pts,color,z=0,paint){const node=card(pts,color,paint|| (P=>{P.gradient(color,color);P.felt(.07);P.rim();}),{thickness:.045,pxPerUnit:100,edgeWidth:.028});node.name=name;node.position.z=z;parent.add(node);return node;}
 const chest=new THREE.Group();chest.name='chest';chest.position.y=1;puppet.add(chest);
 sheet(chest,'coat',[[-.43,0],[.43,0],[.55,.84],[.4,1.17],[-.4,1.17],[-.55,.84]],cloth,0,P=>{P.gradient(cloth,'#40555b');if(variant===0||variant===4){P.layer([[-.34,.08],[-.08,.08],[-.06,.95],[-.23,1.12],[-.43,.84]],accent);P.layer([[.08,.08],[.34,.08],[.43,.84],[.23,1.12],[.06,.95]],accent);}else if(variant===1){P.layer([[-.43,.14],[.17,.14],[-.01,.88],[-.22,1.12],[-.46,.77]],'#d3a15b');}else if(variant===2){P.layer([[-.075,.19],[.075,.19],[.075,.91],[-.075,.91]],'#e1b59b');}else if(variant===3){P.layer([[-.34,1.12],[.03,.48],[.34,1.12],[.17,1.19],[.03,.86],[-.16,1.19]],accent);P.layer([[.2,.29],[.37,.29],[.39,.5],[.2,.5]],'#6f88a0');}else{P.layer([[-.51,.84],[-.4,1.17],[.4,1.17],[.51,.84],[.18,.78],[0,.94],[-.18,.78]],'#ae93ad');for(const y of [.39,.56,.73])P.layer(ellipse(0,y,.045,.045),accent);}P.layer([[-.23,1.12],[0,.85],[.23,1.12],[.08,1.2],[-.1,1.2]],'#eee0bb');P.layer([[-.44,.12],[.44,.12],[.45,.25],[-.45,.25]],pants);P.layer([[-.07,.13],[.07,.13],[.07,.25],[-.07,.25]],'#c9aa6b');for(const x of [-.26,.26])P.layer(rect(.18,.19).map(([a,b])=>[a+x,b+.37]),cloth);P.layer([[.29,.77],[.42,.77],[.42,.93],[.29,.93]],'#d2b575');P.rim();});
 const head=new THREE.Group();head.name='head';head.position.set(0,1.79,.1);chest.add(head);
 sheet(head,'hair-back',ellipse(0,.02,.73,.73),hair,-.08,P=>{P.gradient(hair,'#344449');P.layer([[-.66,.15],[-.62,-.51],[-.41,-.77],[-.44,-.2]],'#74614c');P.rim();});
 if(variant===2||variant===5){sheet(head,'ponytail',[[-.48,.3],[-.89,.2],[-.92,-.5],[-.75,-.91],[-.48,-.59],[-.55,-.1]],hair,-.12);}
 for(const s of [-1,1])sheet(head,'ear-'+s,ellipse(s*.61,-.06,.14,.2),'#dca980',.015);
 for(const state of states){sheet(head,'face-'+state,ellipse(0,-.02,.64,.65),'#e5bb91',.05,P=>{
  P.gradient('#f0cda5','#d7a783');P.layer(ellipse(-.41,-.22,.12,.055),'#cb8d78');P.layer(ellipse(.41,-.22,.12,.055),'#cb8d78');
  const happy=state==='display',effort=state==='fight'||state==='hoist',startled=state==='bite',sad=state==='regret';
  P.layer(g=>{for(const x of [-.23,.23]){g.strokeStyle='#3c4146';g.lineWidth=.055;g.fillStyle='#f7e6c5';if(happy||state==='blink'){g.beginPath();g.moveTo(x-.12,.06);g.quadraticCurveTo(x,.22,x+.12,.06);g.stroke();}else{g.beginPath();g.ellipse(x,.07,.145,startled?.225:.185,0,0,7);g.fill();g.fillStyle='#35444a';g.beginPath();g.ellipse(x+.022,effort?.035:.07,.078,startled?.145:.11,0,0,7);g.fill();g.fillStyle='#fff1d4';g.beginPath();g.ellipse(x,.12,.027,.036,0,0,7);g.fill();}g.strokeStyle=hair;g.lineWidth=.065;g.beginPath();g.moveTo(x-.12,startled?.41:sad?.32:.31);g.lineTo(x+.12,effort?.23:startled?.42:sad?.39:.31);g.stroke();}
   g.fillStyle='#875249';g.beginPath();if(startled)g.ellipse(0,-.27,.13,.18,0,0,7);else if(happy){g.moveTo(-.23,-.15);g.quadraticCurveTo(0,-.57,.23,-.15);g.closePath();}else if(effort)g.roundRect(-.17,-.29,.34,.13,.035);else if(sad){g.lineWidth=.045;g.strokeStyle='#875249';g.moveTo(-.14,-.32);g.quadraticCurveTo(0,-.16,.14,-.32);g.stroke();}else{g.moveTo(-.13,-.22);g.quadraticCurveTo(0,-.32,.13,-.22);g.lineWidth=.04;g.strokeStyle='#875249';g.stroke();}g.fill();if(happy||effort){g.fillStyle='#f4e2ba';g.fillRect(-.12,-.21,.24,.055);}
  });P.rim();
 });}
 const fringes=[
 [[-.68,.18],[-.67,.62],[-.39,.82],[-.15,.71],[.13,.87],[.14,.67],[.56,.6],[.69,.22],[.39,.36],[.24,.06],[.13,.39],[-.1,.2],[-.21,.48],[-.46,.25]],
 [[-.7,.22],[-.62,.6],[-.42,.68],[-.3,.91],[-.08,.71],[.15,.83],[.35,.64],[.62,.54],[.69,.16],[.44,.29],[.25,.12],[.14,.44],[-.13,.29],[-.39,.4],[-.52,.15]],
 [[-.7,-.13],[-.73,.43],[-.48,.72],[.05,.78],[.48,.66],[.7,.3],[.61,-.35],[.47,-.47],[.46,.24],[.24,.36],[-.05,.18],[-.24,.4],[-.52,.23],[-.55,-.4]],
 [[-.67,.17],[-.75,.53],[-.46,.68],[-.42,.91],[-.13,.72],[.05,.96],[.23,.68],[.59,.7],[.55,.47],[.73,.3],[.6,.1],[.4,.28],[.22,.05],[.07,.36],[-.11,.21],[-.33,.46]],
 [[-.69,.19],[-.6,.62],[-.31,.8],[.02,.7],[.31,.84],[.59,.57],[.72,.22],[.48,.29],[.3,.06],[.19,.4],[-.02,.14],[-.2,.39],[-.46,.16]],
 [[-.7,-.12],[-.68,.51],[-.45,.76],[-.01,.81],[.43,.66],[.68,.43],[.64,-.26],[.5,-.5],[.47,.19],[.34,.34],[.05,.25],[-.11,.49],[-.29,.25],[-.53,.17],[-.53,-.49]]];
 sheet(head,'hair-fringe',fringes[variant],hair,.16,P=>{P.gradient(hair,'#32414a');P.layer([[-.51,.48],[-.29,.62],[-.13,.59],[-.38,.39]],variant===4?'#eee0bb':'#8d7861');P.layer([[.12,.65],[.35,.56],[.47,.39],[.25,.45]],variant===4?'#f5e8cd':'#79664e');P.rim();});
 if(variant===1||variant===3)sheet(head,'headband',[[-.65,.37],[.64,.37],[.62,.52],[-.62,.52]],accent,.19,P=>{P.gradient(accent,'#bda676');P.layer([[-.13,.38],[.13,.38],[.13,.51],[-.13,.51]],cloth);P.rim();});
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.name=side<0?'arm-left':'arm-right';arm.position.set(side*.45,1.12,side<0?.1:.2);chest.add(arm);
  sheet(arm,'sleeve',[[-.17,.05],[.17,.05],[.19,-.4],[.13,-.56],[-.14,-.56]],cloth,0,P=>{P.gradient(cloth,'#40545b');P.layer([[-.15,-.35],[.17,-.35],[.14,-.5],[-.13,-.5]],accent);P.rim();});
  const elbow=new THREE.Group();elbow.name='elbow';elbow.position.set(0,-.55,side<0?.1:0);arm.add(elbow);sheet(elbow,'forearm',[[-.105,.04],[.105,.04],[.11,-.48],[-.1,-.48]],'#ddb086',.02);
  const hand=new THREE.Group();hand.name=side<0?'hand-left':'hand-right';hand.position.set(0,-.55,.03);elbow.add(hand);sheet(hand,'palm',ellipse(0,0,.15,.165),'#e7bd91',.01,P=>{P.gradient('#e7bd91','#c99977');P.layer([[-.08,-.07],[.08,-.07],[.09,-.025],[-.07,-.025]],'#bd8b6a');P.rim();});
  const leg=new THREE.Group();leg.name=side<0?'leg-left':'leg-right';leg.position.set(side*.23,.97,-.01);puppet.add(leg);sheet(leg,'trouser-thigh',[[-.21,.02],[.2,.02],[.17,-.44],[-.17,-.44]],pants,0,P=>{P.gradient(pants,'#3d4b52');P.layer([[-.15,0],[-.06,0],[-.04,-.41],[-.12,-.41]],accent);P.rim();});
  const knee=new THREE.Group();knee.name='knee';knee.position.set(0,-.43,.015);leg.add(knee);sheet(knee,'trouser-shin',[[-.17,.03],[.17,.03],[.16,-.43],[-.15,-.43]],pants,0);const foot=new THREE.Group();foot.name='foot';foot.position.set(0,-.54,.045);knee.add(foot);sheet(foot,'boot',[[-.2,0],[.25,0],[.28,.12],[.15,.22],[-.15,.22]],'#6a5143',0,P=>{P.gradient('#7b604a','#4b4741');P.layer([[-.19,.05],[.25,.05],[.25,0],[-.2,0]],'#bd9e73');P.rim();});
 }
 cache.set(variant,puppet);return puppet;
}
export function createAnglerModel({p,card,ellipse,rect}){
 const group=new THREE.Group(),body=new THREE.Group();let skinId=p.skinId==='blood-reaper'?'blood-reaper':'classic',puppet=templateFor(skinId==='classic'?Math.abs(p.id)%6:skinId,card,ellipse,rect).clone(true);body.rotation.order='YXZ';body.add(puppet);group.add(body);group.userData.visualStyle='standing-paper-2d';
 let chest=puppet.getObjectByName('chest'),head=puppet.getObjectByName('head'),arms=['arm-left','arm-right'].map(n=>puppet.getObjectByName(n)),hands=['hand-left','hand-right'].map(n=>puppet.getObjectByName(n)),legs=['leg-left','leg-right'].map(n=>puppet.getObjectByName(n)),elbows=arms.map(a=>a.getObjectByName('elbow')),knees=legs.map(l=>l.getObjectByName('knee')),feet=legs.map(l=>l.getObjectByName('foot')),expressions=Object.fromEntries(states.map(n=>[n,head.getObjectByName('face-'+n)]));
 const rodPivot=new THREE.Group();rodPivot.name='rod-grip';chest.add(rodPivot);const rodFactory=rodFactoryFor(card,ellipse,rect),rodMount={current:rodFactory(p.rodId||'bamboo',p.rodSkinId||'classic')};rodPivot.add(rodMount.current.group);
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#e5dfbf'}));group.add(line);const float=card(ellipse(0,0,.11,.17),'#c6816d');group.add(float);
 const upgrade=new THREE.Group();upgrade.name='rod-upgrade';upgrade.visible=false;group.add(upgrade);let upgradeAt=-99,upgradeChips=null,walking=false;
 function showUpgrade(){if(!upgradeTemplates.has(card))upgradeTemplates.set(card,['#9bb99b','#d2b46e'].map(color=>card([[-.07,0],[0,.12],[.07,0],[0,-.12]],color)));upgradeChips ||= Array.from({length:6},(_,i)=>upgradeTemplates.get(card)[i%2].clone());upgrade.add(...upgradeChips);}
 function setRod(id,t=-99,rodSkinId=p.rodSkinId||'classic'){if(rodMount.current.id===id&&rodMount.current.skinId===rodSkinId)return false;rodPivot.remove(rodMount.current.group);rodMount.current=rodFactory(id,rodSkinId);rodPivot.add(rodMount.current.group);upgradeAt=t;return true;}
 function setSkin(id,t=0){id=id==='blood-reaper'?id:'classic';if(id===skinId)return false;body.remove(puppet);puppet=templateFor(id==='classic'?Math.abs(p.id)%6:id,card,ellipse,rect).clone(true);body.add(puppet);skinId=id;chest=puppet.getObjectByName('chest');head=puppet.getObjectByName('head');arms=['arm-left','arm-right'].map(n=>puppet.getObjectByName(n));hands=['hand-left','hand-right'].map(n=>puppet.getObjectByName(n));legs=['leg-left','leg-right'].map(n=>puppet.getObjectByName(n));elbows=arms.map(a=>a.getObjectByName('elbow'));knees=legs.map(l=>l.getObjectByName('knee'));feet=legs.map(l=>l.getObjectByName('foot'));expressions=Object.fromEntries(states.map(n=>[n,head.getObjectByName('face-'+n)]));chest.add(rodPivot);Object.assign(this,{skinId,labelHeight:skinId==='blood-reaper'?4.6:4.1,visualRadius:skinId==='blood-reaper'?1.5:1,puppet,chest,head,arms,hands,legs,feet});animate(t,'idle',walking,group.rotation.y);return true;}
 function armTo(index,x,y){const arm=arms[index],dx=x-arm.position.x,dy=y-arm.position.y,L=.55,d2=Math.min((2*L-.00001)**2,Math.max(.00001,dx*dx+dy*dy)),bend=Math.acos(Math.max(-1,Math.min(1,(d2-2*L*L)/(2*L*L))))*(index?-1:1);arm.rotation.z=Math.atan2(dx,-dy)-Math.atan2(L*Math.sin(bend),L+L*Math.cos(bend));elbows[index].rotation.z=bend;}
 function poseRod(pose,t){const strain=pose.phase==='fight'?Math.sin(t*9)*.025:pose.phase==='line_break'?Math.sin(t*28)*.05:0;
  const big=pose.bigTug&&!walking,load=big?Math.min(1,Math.abs(pose.tugEffort||0)+(pose.brace||0)):0;
  if(big){const lean=pose.lean||0,bend=.30*load,drop=.97*(1-Math.cos(bend));chest.rotation.z=lean;chest.position.y=1-drop;head.rotation.z=-lean*.35+Math.sin(t*8)*.012*load;
   for(let i=0;i<2;i++){legs[i].position.set((i?.23:-.23)+.11*Math.sin(bend),.97*Math.cos(bend),-.01);legs[i].rotation.z=bend;knees[i].rotation.z=-2*bend;feet[i].rotation.z=bend;}
  }
  const scythe=rodMount.current.skinId==='blood-scythe';
  const restBlend=scythe&&big?(pose.phase==='bite'?1-Math.min(1,pose.pull/.1):pose.phase==='recast'?1-Math.min(1,pose.pull/1.05):pose.phase==='recovery'?1-Math.min(1,pose.pull/.88):0):0;
  const angle=walking?-.24+Math.sin(t*9+p.id)*.035:big?pose.rodAngle+.71*restBlend-chest.rotation.z:scythe?-.14+pose.pull*.05-chest.rotation.z:-.85+pose.pull*.59+strain;
  const lift=Math.max(0,Math.min(1,(pose.pull-.8)/.25)),clearance=.12*lift*lift*(3-2*lift);
  const x=big?.32-.045*Math.max(0,pose.tugEffort||0)+clearance+.18*restBlend:scythe?.50:.32,y=big?.57+.35*pose.pull:.57;
  rodPivot.position.set(x,y,.23);rodPivot.rotation.set(0,0,angle);armTo(1,x,y);if(!walking)armTo(0,x-Math.sin(angle)*.25,y+Math.cos(angle)*.25);else{arms[0].rotation.z=Math.sin(t*9+p.id)*.3;elbows[0].rotation.z=.15;}
  group.userData.tugLean=big?pose.lean:0;group.userData.tugEffort=big?pose.tugEffort:0;
 }
 const animationPose={phase:'idle',pull:0};
 function animate(t,phase,moving,yaw){walking=moving;const stride=Math.sin(t*9+p.id),effort=phase==='fight'||phase==='hoist',happy=phase==='display',failed=phase==='missed'||phase==='line_break',sad=phase==='escape'||phase==='recovery',expression=moving?'idle':failed?'bite':sad?'regret':phase==='bite'?'bite':effort?phase:happy?'display':Math.sin(t*1.6+p.id)>.992?'blink':'idle';
  for(const state of states)expressions[state].visible=state===expression;
  body.rotation.set(-.32,-yaw,0,'YXZ');puppet.scale.x=Math.sin(yaw)>=0?1:-1;head.rotation.z=phase==='bite'||failed?-.11:happy?Math.sin(t*8)*.05:effort?-.06+Math.sin(t*8)*.025:sad?.09:Math.sin(t*.8+p.id)*.015;
  chest.rotation.z=moving?stride*.025:effort?-.065+Math.sin(t*8)*.018:happy?Math.sin(t*7)*.018:Math.sin(t*.8+p.id)*.009;
  body.position.y=moving?Math.abs(stride)*.035:0;chest.position.y=1;
  legs.forEach((l,i)=>{l.position.set(i?.23:-.23,.97,-.01);feet[i].rotation.z=0;l.rotation.set(0,0,moving?stride*.31*(i?1:-1):effort?(i?-.07:.07):0);knees[i].rotation.z=moving?Math.max(0,Math.sin(t*9+p.id+(i?Math.PI:0)))*.35*(i?1:-1):0;});
  animationPose.phase=phase;animationPose.pull=happy||phase==='hoist'?1.05:effort?.28:0;poseRod(animationPose,t);
  const age=t-upgradeAt,show=age>=0&&age<1.2;if(show&&!upgrade.visible)showUpgrade();if(!show&&upgrade.visible)upgrade.clear();upgrade.visible=show;if(show)for(let i=0;i<upgrade.children.length;i++){const chip=upgrade.children[i],a=i*Math.PI/3;chip.position.set(.6+Math.cos(a)*(.25+age*.5),2.3+age*.8+Math.sin(a)*.35,.7);chip.rotation.z=a+age*2;chip.scale.setScalar(1-age/1.2);}
  if(skinId==='blood-reaper')animateReaper(puppet,t,moving,phase);
  group.userData.expression=expression;group.userData.animation=moving?'walk':phase;group.userData.stance='standing';
 }
 animate(0,'idle',false,0);return {group,body,skinId,labelHeight:skinId==='blood-reaper'?4.6:4.1,visualRadius:skinId==='blood-reaper'?1.5:1,setSkin,puppet,chest,head,arms,hands,legs,feet,rodPivot,rodMount,setRod,line,float,animate,poseRod};
}
