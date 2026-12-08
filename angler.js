import * as THREE from 'three';
import {rodFactoryFor} from './rod-assets.js';
const faces=new Map(),upgradeTemplates=new WeakMap();
export function createAnglerModel({p,card,ellipse,rect}){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 const clothes=['#387c75','#b0654e','#526f99','#92744a','#797099'][p.id%5];
 const torso=card([[-.61,0],[.61,0],[.7,.95],[.43,1.28],[-.43,1.28],[-.7,.95]],clothes,P=>{P.gradient(clothes,'#324c54');P.layer([[-.5,.14],[-.12,.14],[-.12,1.1],[-.4,1.18]],'#bcb786');P.layer([[.12,.14],[.5,.14],[.4,1.18],[.12,1.1]],'#c8bd8d');P.layer(rect(.24,.25).map(([x,y])=>[x-.32,y+.29]),'#657b69');P.layer(rect(.24,.25).map(([x,y])=>[x+.32,y+.29]),'#657b69');P.rim();});torso.position.y=1;body.add(torso);
 const side=card(rect(.58,1.15),clothes);side.rotation.y=Math.PI/2;side.position.set(0,1,-.25);body.add(side);
 const head=new THREE.Group();head.position.set(0,2.72,.1);body.add(head);
 const hair=['#78503c','#503e35','#9d7950','#60483c'][p.id%4];const back=card(ellipse(0,.1,.68,.74),hair);back.position.z=-.19;head.add(back);
 const profile=card(ellipse(0,0,.42,.55),'#d4ab80');profile.rotation.y=Math.PI/2;profile.position.z=-.25;head.add(profile);
 const expressions={};for(const state of ['idle','bite','fight','hoist','display','blink','regret']){
  if(!faces.has(state))faces.set(state,card(ellipse(0,0,.59,.6),'#e1b78c',P=>{
   P.gradient('#ecc99c','#c69875');P.layer(g=>{g.fillStyle='#ca8e77';for(const x of [-.39,.39]){g.beginPath();g.ellipse(x,-.19,.12,.065,0,0,7);g.fill();}});
   const regret=state==='regret',startled=state==='bite',effort=state==='fight'||state==='hoist',happy=state==='display';
   P.layer(g=>{for(const x of [-.23,.23]){g.fillStyle='#f5e1b4';g.beginPath();g.ellipse(x,.08,.145,startled?.21:.17,0,0,7);g.fill();g.fillStyle='#354548';if(state==='blink'||happy){g.lineWidth=.065;g.beginPath();g.moveTo(x-.095,.1);g.quadraticCurveTo(x,.22,x+.095,.1);g.strokeStyle='#354548';g.stroke();}else{g.beginPath();g.ellipse(x+(effort?.025:0),effort?.04:.08,.065,startled?.105:.085,0,0,7);g.fill();g.fillStyle='#f7e8c8';g.beginPath();g.arc(x-.018,.12,.022,0,7);g.fill();}g.strokeStyle='#715144';g.lineWidth=.06;g.beginPath();g.moveTo(x-.12,startled?.39:.3);g.lineTo(x+.1,effort?.23:startled?.4:.31);g.stroke();}});
   P.layer(g=>{g.fillStyle='#824f45';g.beginPath();if(startled)g.ellipse(0,-.25,.1,.13,0,0,7);else if(happy){g.moveTo(-.24,-.17);g.quadraticCurveTo(0,-.6,.24,-.17);g.closePath();}else if(effort)g.roundRect(-.17,-.27,.34,.13,.04);else if(regret){g.moveTo(-.15,-.31);g.quadraticCurveTo(0,-.12,.15,-.31);g.lineWidth=.045;g.strokeStyle='#824f45';g.stroke();}else g.ellipse(0,-.23,.12,.035,0,0,Math.PI);g.fill();if(happy||effort){g.fillStyle='#f5dfb5';g.fillRect(-.12,-.22,.24,.06);}});P.rim();
  }));const face=faces.get(state).clone();face.position.z=.16;head.add(face);expressions[state]=face;}
 const fringe=card([[-.58,.25],[-.55,.6],[.4,.64],[.58,.3],[.26,.46],[.06,.25],[-.04,.47],[-.3,.32]],hair);fringe.position.z=.24;head.add(fringe);
 const hat=card(rect(1.05,.47),'#c9a567',P=>{P.gradient(p.id%2?'#b5a06c':'#a6b488','#d3bd8b');P.layer(rect(1.05,.12).map(([x,y])=>[x,y+.07]),clothes);P.rim();});hat.position.set(0,.51,.08);head.add(hat);const brim=card(ellipse(0,0,.82,.14),'#cfb47d');brim.position.set(0,.56,.3);head.add(brim);
 const arms=[],legs=[];for(const s of [-1,1]){const arm=new THREE.Group();arm.position.set(s*.76,2,.05);arm.add(card(rect(.35,.82).map(([x,y])=>[x,-y]),clothes));const hand=card(ellipse(0,0,.2,.22),'#dfb386');hand.position.set(0,-.84,.05);arm.add(hand);body.add(arm);arms.push(arm);
 const leg=new THREE.Group();leg.position.set(s*.35,1.05,-.1);leg.add(card(rect(.4,1.03).map(([x,y])=>[x,-y]),'#455766'));const legSide=card(rect(.3,1.03).map(([x,y])=>[x,-y]),'#455766');legSide.rotation.y=Math.PI/2;legSide.position.z=-.16;leg.add(legSide);const boot=card(rect(.49,.3),'#76553f');boot.position.set(0,-1.03,.12);leg.add(boot);body.add(leg);legs.push(leg);}
 const stool=card(rect(1.35,.78),'#b28d61');stool.position.set(0,.08,-.27);group.add(stool);
 const rodPivot=new THREE.Group();rodPivot.position.set(.76,1.5,.76);body.add(rodPivot);
 const rodFactory=rodFactoryFor(card,ellipse,rect),rodMount={current:rodFactory(p.rodId||'bamboo')};rodPivot.add(rodMount.current.group);
 const upgrade=new THREE.Group();upgrade.name='rod-upgrade';upgrade.visible=false;group.add(upgrade);let upgradeAt=-99,upgradeChips=null;
 function showUpgrade(){if(!upgradeTemplates.has(card))upgradeTemplates.set(card,['#9bb99b','#d2b46e'].map(color=>card([[-.07,0],[0,.12],[.07,0],[0,-.12]],color)));upgradeChips ||= Array.from({length:6},(_,i)=>upgradeTemplates.get(card)[i%2].clone());upgrade.add(...upgradeChips);}
 function setRod(id,t=-99){if(rodMount.current.id===id)return false;rodPivot.remove(rodMount.current.group);rodMount.current=rodFactory(id);rodPivot.add(rodMount.current.group);upgradeAt=t;return true;}
 const handPosition=new THREE.Vector3();
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#e5dfbf'}));group.add(line);
 const float=card(ellipse(0,0,.11,.17),'#c6816d');group.add(float);
 function animate(t,phase,moving,yaw){const stride=Math.sin(t*9+p.id),effort=phase==='fight'||phase==='hoist',happy=phase==='display';
  const failed=phase==='missed'||phase==='line_break',sad=phase==='escape'||phase==='recovery';
  const expression=moving?'idle':failed?'bite':sad?'regret':phase==='bite'?'bite':effort?phase:happy?'display':Math.sin(t*1.6+p.id)>.992?'blink':'idle';for(const [state,node] of Object.entries(expressions))node.visible=state===expression;
  head.rotation.y=-yaw*.82;head.rotation.z=phase==='bite'||failed?-.15:happy?Math.sin(t*10)*.05:effort?Math.sin(t*7)*.06:0;
  head.rotation.x=effort?-.08:0;body.rotation.x=moving?.07:effort?-.16+Math.sin(t*10)*.035:happy?-.07:.025*Math.sin(t*.9+p.id);body.rotation.z=moving?Math.sin(t*9)*.035:effort?Math.sin(t*8)*.045:0;
  body.position.y=moving?Math.abs(stride)*.09:happy?Math.max(0,Math.sin(t*8))*.08:0;
  legs.forEach((l,i)=>{l.rotation.x=moving?stride*.52*(i?1:-1):-.8;l.rotation.z=effort?(i?-.12:.12):0;});
  arms.forEach((arm,i)=>{arm.rotation.x=moving?-stride*.45*(i?1:-1):effort?-1.25+Math.sin(t*10+i)*.16:happy?-1.3:-1.03;arm.rotation.z=effort?(i?-.08:.2):0;});
  // The grip follows the actual right hand, so the pole and line respond to the same pose.
  body.updateMatrixWorld(true);const hand=arms[1].localToWorld(handPosition.set(0,-.84,.05));body.worldToLocal(hand);rodPivot.position.copy(hand);
  const upgradeAge=t-upgradeAt,show=upgradeAge>=0&&upgradeAge<1.2;if(show&&!upgrade.visible)showUpgrade();if(!show&&upgrade.visible)upgrade.clear();upgrade.visible=show;if(upgrade.visible)upgrade.children.forEach((chip,i)=>{const angle=i*Math.PI/3;chip.position.set(.6+Math.cos(angle)*(.25+upgradeAge*.5),2.3+upgradeAge*.8+Math.sin(angle)*.35,.7);chip.rotation.z=angle+upgradeAge*2;chip.scale.setScalar(1-upgradeAge/1.2);});
  stool.visible=!moving;group.userData.expression=expression;group.userData.animation=moving?'walk':phase;
 }
 return {group,body,head,arms,legs,stool,rodPivot,rodMount,setRod,line,float,animate};
}
