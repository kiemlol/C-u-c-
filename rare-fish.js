/* RARE FISH PAPER SPEC
References: 12 user-supplied concept images in Drive (manifest in RARE_FISH_REPORT.md).
Forms: cut-card bodies, separate fin/antler/jaw layers, slotted armor, hinged fan tails.
Stock: 0.065-unit matte cardstock; quiet fibre; brown cut lip, no emissive/gloss materials.
Inks: amber/ivory, slate/bone, vermilion/rainbow, teal/bronze, charcoal/fire and glacier blue.
Motion: mouth at (0,0); shared hook attachment; articulated tail and paper fin flutter.
QA: each silhouette, distinctive head, fins and palette; notebook art uses the same cut layers.
*/
export const RARE_FISH=[
 {id:'amber-bonefish',name:'Cốt Ngư Hổ Phách',icon:'♜',size:2.65,points:1400,rarity:'Cổ đại',color:'#b79753',weight:.24,reference:1},
 {id:'obsidian-dragonshark',name:'Hắc Giáp Long Sa',icon:'♜',size:3.55,points:2200,rarity:'Thần thoại',color:'#3d505f',weight:.16,reference:2},
 {id:'rainbow-phoenixfish',name:'Phượng Ngư Ngũ Sắc',icon:'✦',size:3.5,points:2800,rarity:'Thần thoại',color:'#bc593e',weight:.12,reference:3},
 {id:'bronze-dragonshark',name:'Kim Giáp Long Sa',icon:'♜',size:3.3,points:1900,rarity:'Cổ đại',color:'#8d7045',weight:.2,reference:4},
 {id:'tidal-elder-dragon',name:'Thủy Long Cổ Mộc',icon:'❧',size:3.55,points:3000,rarity:'Thần thoại',color:'#3e766c',weight:.1,reference:5},
 {id:'inferno-antlerfish',name:'Viêm Long Xích Diệm',icon:'✦',size:4.05,points:3600,rarity:'Thần thoại',color:'#ba653c',weight:.08,reference:6},
 {id:'jade-cyclops',name:'Bích Giáp Độc Nhãn',icon:'◉',size:2.45,points:1500,rarity:'Cổ đại',color:'#76aaa7',weight:.22,reference:7},
 {id:'blood-eye-devourer',name:'Huyết Nhãn Ma Ngư',icon:'◈',size:3.1,points:2100,rarity:'Thần thoại',color:'#3d4a50',weight:.17,reference:8},
 {id:'crimson-tusk-dragon',name:'Xích Long Nanh Băng',icon:'♜',size:3.8,points:3200,rarity:'Thần thoại',color:'#ac3f40',weight:.1,reference:9},
 {id:'azure-eye-devourer',name:'Lam Nhãn Ma Ngư',icon:'◈',size:3.2,points:2400,rarity:'Thần thoại',color:'#394c53',weight:.14,reference:10},
 {id:'glacier-crystal-dragon',name:'Băng Long Lưu Ly',icon:'❄',size:3.65,points:3400,rarity:'Thần thoại',color:'#69bbd0',weight:.09,reference:11},
 {id:'abyss-ghostfish',name:'U Minh Quỷ Ngư',icon:'◈',size:3.5,points:2600,rarity:'Thần thoại',color:'#476566',weight:.13,reference:12}
];
const ivory='#e9e0bf',ink='#293c3f';
export const oval=(x,y,rx,ry,n=20)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*rx,y+Math.sin(i/n*Math.PI*2)*ry]);
function mix(a,b,t){a=a.replace('#','');b=b.replace('#','');return '#'+[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');}
const layer=(pts,color)=>({pts,color});
function part(pts,color,role='detail',z=.1,layers=[],fold=0){return {pts,color,shade:mix(color,ink,.35),role,z,layers,fold};}
function curve(a,b,c,d,n=18){return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];});}
function ribbon(points,w=.1){const a=[],b=[];for(let i=0;i<points.length;i++){const p=points[i],u=points[Math.max(0,i-1)],v=points[Math.min(points.length-1,i+1)],dx=v[0]-u[0],dy=v[1]-u[1],len=Math.hypot(dx,dy)||1,k=w*(1-i/(points.length-1)*.75)/2;a.push([p[0]-dy/len*k,p[1]+dx/len*k]);b.push([p[0]+dy/len*k,p[1]-dx/len*k]);}return a.concat(b.reverse());}
function comb(x0,x1,y,dir,n,depth=.15){const out=[[x0,y-dir*.04],[x1,y-dir*.04],[x1,y]];for(let i=n-1;i>=0;i--){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;out.push([(a+b)/2,y+dir*depth],[a,y]);}return out;}
function start(spec,body,tailAt){return {id:spec.id,reference:spec.reference,tailAt,parts:[part(body,spec.color,'body',0)],length:4.4};}
function fin(art,pts,color,role='dorsal',z=-.07,fold=.13){const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;const facet=pts.slice(0,Math.ceil(pts.length/2)).concat([[cx,cy]]);art.parts.push(part(pts,color,role,z,[layer(facet,mix(color,ivory,.28))],fold));}
function eye(art,x,y,r,iris,pupil=.45){art.parts.push(part(oval(x,y,r*1.18,r*1.03),ink,'detail',.24),part(oval(x,y,r,r*.86),iris,'detail',.25),part(oval(x+r*.13,y,r*pupil,r*.73),ink,'detail',.26),part(oval(x+r*.33,y+r*.3,r*.2,r*.17),ivory,'detail',.27));}
function mouth(art,pts,x0,x1,y,n=8,depth=.13){art.parts.push(part(pts,ink,'detail',.12),part(comb(x0,x1,y,-1,n,depth),ivory,'detail',.27));}
function scales(art,{rows=3,cols=7,x=-1.15,y=-.32,dx=.29,dy=.25,rx=.2,ry=.14,colors=['#c0c798','#729d95']}={}){const layers=art.parts[0].layers;for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const xx=x-col*dx-(row%2)*dx*.35,yy=y+row*dy;layers.push(layer(oval(xx,yy,rx,ry,12),colors[(col+row)%colors.length]));}}
function antler(art,x,y,color=ivory,flip=1){const pts=[[x,y],[x-.12,y+.48],[x-.34,y+.86],[x-.24,y+.55],[x-.64,y+.93],[x-.47,y+.55],[x-.86,y+.64],[x-.43,y+.36],[x-.32,y+.05]].map(([a,b])=>[x+(a-x)*flip,b]);art.parts.push(part(pts,color,'detail',.12,[layer(pts.slice(0,4),mix(color,'#987549',.3))]));}
function shark(spec,bronze=false){const a=start(spec,[[0,.04],[-.32,.36],[-.76,.54],[-1.3,.51],[-1.72,.65],[-2.38,.48],[-2.95,.24],[-3.4,.06],[-3.34,-.17],[-2.6,-.33],[-1.84,-.55],[-1.25,-.43],[-.54,-.4],[-.1,-.24]],[-3.25,0]);
 const plate=bronze?'#bc985c':'#7f919c';a.parts[0].layers.push(layer([[-.2,-.13],[-1.4,-.37],[-2.65,-.22],[-2.18,-.47],[-1.26,-.51],[-.35,-.3]],'#c3c5b2'));
 fin(a,[[-1.5,.43],[-1.96,1.28],[-2.19,.75],[-2.56,.6],[-2.3,.37]],plate);fin(a,[[-2.3,.4],[-2.88,.86],[-2.9,.34]],plate);
 fin(a,[[-1.15,-.27],[-1.69,-1.03],[-1.86,-.6],[-1.76,-.31]],plate,'lower',.04);fin(a,[[-2.55,-.2],[-2.95,-.72],[-3.08,-.27]],plate,'lower');
 fin(a,[[0,0],[-.65,.92],[-1.07,1.16],[-.91,.44],[-.59,.02],[-.89,-.43],[-1.03,-.99],[-.52,-.68]],plate,'tail',-.06,.07);
 for(let i=0;i<5;i++)a.parts[0].layers.push(layer([[-1.28-i*.35,.38-i*.035],[-1.54-i*.33,.5-i*.045],[-1.6-i*.33,.25-i*.04]],plate));
 for(let i=0;i<3;i++){const x=-.8-i*.24;a.parts.push(part([[x,.27],[x-.3,.49],[x-.38,.13],[x-.23,-.45],[x-.08,-.53],[x-.19,-.03]],ivory,'detail',.1+i*.01));}
 antler(a,-.61,.34);a.parts.push(part([[-.3,.28],[-.46,.66],[-.52,.37]],plate));mouth(a,[[0,.04],[-.22,-.04],[-.76,-.12],[-1,-.28],[-.32,-.34],[-.07,-.2]],-.03,-.96,-.065,10,.15);a.parts.push(part(comb(-.1,-.88,-.26,1,8,.1),'#cbbf9a','detail',.16));eye(a,-.5,.22,.12,bronze?'#cf6c4a':'#d0ad62');return a;}
function bone(spec){const a=start(spec,[[0,0],[-.3,.29],[-.65,.51],[-1,.52],[-1.32,.67],[-2.3,.53],[-3,.29],[-3.3,.09],[-3.27,-.19],[-2.5,-.49],[-1.38,-.51],[-.91,-.4],[-.37,-.32]],[-3.15,0]);a.parts[0].layers.push(layer([[-.2,-.12],[-1,-.29],[-2.9,-.17],[-3.06,-.34],[-2.3,-.55],[-1.15,-.5],[-.42,-.32]],ivory),layer([[-.21,.09],[-.5,.43],[-.8,.4],[-1.12,.02],[-.87,-.28],[-.48,-.25]],'#594d35'));
 for(let row=0;row<3;row++)for(let i=0;i<8;i++)a.parts[0].layers.push(layer(oval(-1.25-i*.24,-.1+row*.22,.055,.09,10),'#e6d5a0'));
 for(let i=0;i<4;i++)fin(a,[[-.8-i*.6,.35],[-1-i*.6,1.07+(i%2)*.16],[-1.3-i*.6,.67],[-1.6-i*.6,.3]],i%2?'#b3773f':ivory);
 fin(a,[[-1.2,-.3],[-1.5,-.94],[-1.76,-.7],[-2,-.37]],'#b77844','lower');fin(a,[[-2.5,-.3],[-2.87,-.87],[-3.1,-.31]],'#d1a060','lower');
 fin(a,[[0,0],[-.8,.69],[-.65,.23],[-1,.02],[-.67,-.18],[-.83,-.68],[-.12,-.28]],'#d1ad6b','tail');a.parts.at(-1).layers.push(layer([[-.2,.04],[-.77,.6],[-.63,.27]],'#503e2d'),layer([[-.18,-.07],[-.73,-.51],[-.58,-.21]],'#503e2d'));
 mouth(a,[[0,0],[-.32,-.12],[-.74,-.21],[-.3,-.24],[-.02,-.12]],-.03,-.66,-.1,8,.08);eye(a,-.5,.17,.1,'#b84b40');return a;}
function phoenix(spec){const a=start(spec,[[0,.04],[-.24,.36],[-.7,.45],[-1,.3],[-1.5,.45],[-2.2,.27],[-2.75,.04],[-2.48,-.27],[-1.6,-.39],[-.99,-.31],[-.5,-.39],[-.05,-.21]],[-2.35,0]);a.length=4.6;scales(a,{rows:2,cols:5,x:-1.08,y:-.1,dx:.25,dy:.25,rx:.19,ry:.12,colors:['#d19b67','#9e4841']});
 const colors=['#6c9b70','#d5b95c','#c96c3e','#a84d40','#e1e0cc','#52636d'];
 for(let i=0;i<7;i++){const x=-1.08-i*.25,h=.9+i*.14;fin(a,[[x,.2],[x-.05,h],[x-.25,h+.32],[x-.5,h+.12],[x-.58,.28]],colors[Math.min(4,i)],'dorsal',-.13-i*.01);}
 for(let i=0;i<6;i++){const u=i/5,yy=1.65-u*3.3,tip=-1.8-Math.sin(u*Math.PI)*.35;fin(a,[[0,0],[-.55,yy*.6],[tip,yy],[-1.4,yy*.65],[-.6,yy*.3]],i===0||i===5?'#e6e5d3':i===1||i===4?'#f0e4c1':'#55616b','tail',-.18+i*.02,.12);}
 fin(a,[[-.7,-.19],[-.94,-.95],[-1.6,-1.15],[-1.38,-.45]],'#d2ae55','lower',.06);fin(a,[[-1.3,-.22],[-1.7,-.85],[-2.3,-.67],[-1.8,-.25]],'#6fa782','lower',.08);antler(a,-.4,.3);a.parts.push(part([[-.65,.26],[-.78,.62],[-1.08,.72],[-.94,.37]],ivory));mouth(a,[[0,.03],[-.42,-.03],[-.83,-.16],[-.44,-.3],[-.04,-.18]],-.03,-.8,-.05,8,.13);a.parts.push(part(comb(-.12,-.73,-.23,1,7,.1),ivory,'detail',.16));eye(a,-.45,.23,.13,'#d39c55');return a;}
function elder(spec,fire=false){const a=start(spec,[[0,.06],[-.2,.28],[-.6,.48],[-1.1,.47],[-1.62,.36],[-2.2,.35],[-2.85,.2],[-3.3,.03],[-3.1,-.24],[-2.4,-.38],[-1.4,-.39],[-.75,-.32],[-.23,-.22]],[-3.03,0]);const bright=fire?'#dd833f':'#759b76',accent=fire?'#eeb653':'#b37946';a.parts[0].layers.push(layer([[-.3,-.03],[-1.24,-.27],[-2.85,-.18],[-2.36,-.4],[-1.2,-.5],[-.4,-.3]],accent));scales(a,{rows:2,cols:6,x:-1.45,y:-.14,dx:.27,dy:.24,rx:.2,ry:.13,colors:fire?['#915340','#bc774b']:['#41796f','#6e966e']});
 for(let i=0;i<5;i++){const x=-.72-i*.46;fin(a,[[x,.32],[x-.12,.82+(i===1?.28:0)],[x-.35,.68],[x-.44,1.04],[x-.62,.37]],fire?'#42433b':'#626e4c','dorsal',-.12);}
 fin(a,[[-1.05,-.25],[-1.6,-.99],[-1.96,-.8],[-1.72,-.33]],bright,'lower',.04);fin(a,[[-2.25,-.24],[-2.9,-.88],[-2.8,-.31]],bright,'lower',.02);
 if(fire){fin(a,[[0,0],[-.56,.72],[-1.4,1.05],[-1.19,.52],[-1.57,.36],[-1.16,.06],[-1.6,-.63],[-1.01,-.44],[-.72,-1.06],[-.47,-.64]],'#393f39','tail');a.parts.at(-1).layers.push(layer([[-.1,0],[-.9,.54],[-1.2,.69],[-.79,.18],[-1.23,-.3],[-.6,-.34]],bright));}
 else{const pts=[];for(let i=0;i<=26;i++){const t=-.3+i/26*5.1,r=.92-i/26*.22;pts.push([-.72+Math.cos(t)*r,.57+Math.sin(t)*r]);}for(let i=26;i>=0;i--){const t=-.3+i/26*5.1,r=.62-i/26*.25;pts.push([-.72+Math.cos(t)*r,.57+Math.sin(t)*r]);}fin(a,[[0,-.12],...pts,[0,.13]],'#4c908e','tail');a.parts.at(-1).layers.push(layer(ribbon([[-.2,.14],[-.18,1.05],[-.75,1.36],[-1.42,1],[-1.46,.5]],.12),'#b7d4c3'));for(let i=0;i<6;i++){const t=.3+i*.43;a.parts.at(-1).layers.push(layer(oval(-.72+Math.cos(t)*.82,.57+Math.sin(t)*.82,.06,.08,10),'#c5ddc4'));}}
 antler(a,-.7,.38,fire?ivory:'#aa9b69');antler(a,-1.13,.43,fire?'#d5c49a':'#7c875c');
 for(let i=0;i<6;i++){const depth=.52+i*.12,end=-1.07-i*.21;const strand=curve([-.06-i*.055,.03-i*.055],[-.04,-depth-.5],[-1.1-i*.13,-depth-.2],[end,-.2-i*.13]);a.parts.push(part(ribbon(strand,.22+i*.014),fire?(i%2?'#eeb354':'#e3893d'):(i%2?'#b08d4a':'#bd7841'),'detail',.12+i*.012));}
 for(let i=0;i<3;i++){const strand=curve([-.24-i*.2,-.17],[-.55,-1.15-i*.1],[-1.5,-1.1],[-1.6-i*.2,-.62]);a.parts.push(part(ribbon(strand,.13),fire?'#d26e35':'#649885','detail',.115+i*.006));}
 a.parts.push(part([[-.08,.12],[-.35,.34],[-.59,.38],[-.73,.25],[-.59,.1],[-.28,.05]],fire?ivory:'#a2814c','detail',.2));
 for(const [pts,c] of [[[[0,.06],[.25,.15],[.45,.4],[.36,.66]],bright],[[[-.1,-.08],[.15,-.19],[.38,-.08],[.5,.17]],accent]])a.parts.push(part(ribbon(pts,.08),c,'detail',.21));
 eye(a,-.36,.22,.1,fire?'#e7b951':'#dc914b');return a;}
function cyclops(spec){const a=start(spec,[[0,.07],[-.14,.39],[-.53,.68],[-1.04,.77],[-1.74,.66],[-2.31,.36],[-2.61,.04],[-2.32,-.4],[-1.64,-.65],[-.8,-.68],[-.3,-.34]],[-2.3,0]);a.length=3.2;scales(a,{rows:4,cols:5,x:-.75,y:-.42,dx:.29,dy:.28,rx:.25,ry:.19,colors:['#b3cdb9','#7eaaa7','#a5c3ab']});fin(a,[[-.78,.52],[-1.12,1.06],[-1.35,.71],[-1.6,.91],[-1.99,.5]],'#5f9797');fin(a,[[-1.65,-.42],[-2,-.94],[-2.23,-.37]],'#cfbd77','lower');fin(a,[[0,0],[-.55,.59],[-.82,.66],[-.77,.19],[-.89,-.33],[-.57,-.56]],'#cbcb93','tail');
 a.parts.push(part([[0,.07],[-.17,.47],[-.49,.51],[-.79,.3],[-.84,-.14],[-.56,-.45],[-.08,-.3]],ivory));a.parts.push(part([[-.22,.51],[-.46,.73],[-.6,1.02],[-.61,.69],[-.82,.83],[-.7,.51],[-.48,.35]],ivory));a.parts.push(part([[-.25,-.15],[-.41,-.95],[-.55,-1.29],[-.61,-.68],[-.75,-.27]],ivory));a.parts.push(part([[-.71,-.22],[-1.02,-1.03],[-1.04,-.45],[-1.25,-.23]],'#d9d2ac'));
 for(let i=0;i<3;i++)a.parts.push(part(ribbon([[-.38-i*.16,-.2],[-.4-i*.22,-.62],[-.67-i*.2,-.91],[-.88-i*.17,-.68]],.14),'#4d9c87','detail',.17));eye(a,-.26,.22,.28,'#dacd99',.62);return a;}
function devourer(spec,blue=false){const a=start(spec,[[0,.08],[-.14,.43],[-.57,.64],[-1.18,.76],[-1.83,.66],[-2.39,.43],[-2.75,.15],[-2.93,.04],[-2.64,-.33],[-1.99,-.67],[-1.2,-.74],[-.54,-.59],[-.11,-.28]],[-2.66,0]);a.length=4.3;const fringe=blue?'#608c7c':'#465b5e';a.parts[0].layers.push(layer([[-.23,.18],[-.92,.51],[-2.18,.34],[-1.74,-.35],[-.52,-.45]],'#4d5d63'),layer([[-.4,-.15],[-1.9,-.41],[-1.27,-.74],[-.35,-.51]],'#333f47'));
 for(let i=0;i<6;i++){const x=-.62-i*.28;fin(a,[[x,.4],[x-.15,.83],[x-.35,.65],[x-.25,.97],[x-.64,.41]],i<2?'#8b9c9b':fringe);}
 for(let i=0;i<2;i++){const x=-1.02-i*.74;fin(a,[[x,-.29],[x-.23,-.72],[x-.85,-1.03-i*.15],[x-1.4,-1.26-i*.15],[x-1.12,-.96-i*.15],[x-1.36,-1.02-i*.1],[x-1.05,-.73],[x-.5,-.46]],fringe,'lower',.05+i*.03);}
 fin(a,[[0,0],[-.68,.58],[-1.31,.69],[-1.04,.31],[-1.5,.27],[-1.11,.02],[-1.5,-.48],[-.91,-.3],[-1.18,-.73],[-.43,-.39]],fringe,'tail');
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){const x=-.88-i*.32,y=.31-row*.25;a.parts[0].layers.push(layer([[x,y],[x-.27,y+.12],[x-.37,y-.05],[x-.18,y+.02]],row===0?'#9baba7':'#53666a'));}
 mouth(a,[[0,.12],[-.18,.05],[-.57,-.12],[-.31,-.38],[-.07,-.27]],-.01,-.57,.045,7,.16);a.parts.push(part(comb(-.08,-.45,-.3,1,6,.13),'#babdad','detail',.16));a.parts.push(part(oval(-.35,.36,.29,.14),blue?'#4f93c5':'#b64f48','detail',.18));eye(a,-.28,.38,.19,blue?'#62afd2':'#cf5f45',.22);return a;}
function crimson(spec){const a=start(spec,[[0,.03],[-.12,.36],[-.58,.51],[-1.1,.43],[-1.65,.42],[-2.44,.3],[-3.35,.12],[-3.55,-.03],[-3.1,-.25],[-2.3,-.31],[-1.39,-.39],[-.65,-.4],[-.13,-.22]],[-3.28,0]);a.length=4.5;scales(a,{rows:3,cols:8,x:-1.04,y:-.21,dx:.27,dy:.21,rx:.19,ry:.14,colors:['#8f3438','#b34b43']});a.parts[0].layers.push(layer([[-.58,-.23],[-1.7,-.25],[-3.1,-.16],[-2.2,-.37],[-1,-.43]],'#adb9ab'));
 for(let i=0;i<5;i++)fin(a,[[-.6-i*.47,.31],[-.9-i*.46,1.4-(i*.13)],[-1.3-i*.45,.57],[-1.1-i*.44,.28]],'#b34840');fin(a,[[-1.4,-.26],[-1.72,-.96],[-2,-.55],[-2.21,-.36]],'#b94e41','lower');fin(a,[[0,0],[-.64,.69],[-1.09,.89],[-.86,.27],[-.53,-.01],[-.94,-.65],[-.43,-.34]],'#b44b43','tail');
 for(const [x,h] of [[-.22,.9],[-.6,1.26],[-.95,.99]])a.parts.push(part([[x,.23],[x-.08,h],[x-.27,h+.13],[x-.23,.45]],'#cbded8','detail',.12));mouth(a,[[0,.02],[-.23,-.09],[-.71,-.06],[-.83,-.31],[-.2,-.27]],-.03,-.76,-.06,6,.16);a.parts.push(part([[-.1,-.06],[-.2,-.77],[-.35,-.41],[-.3,-.05]],ivory,'detail',.18));a.parts.push(part([[-.57,-.1],[-.72,-.61],[-.77,-.33],[-.73,-.05]],ivory,'detail',.19));
 for(let i=0;i<3;i++){const x=-.86-i*.22;a.parts.push(part([[x,.21],[x-.1,.32],[x-.17,.2],[x-.13,.06],[x-.3,.02],[x-.15,-.06],[x+.04,.05]],'#7ac196','detail',.15));}eye(a,-.44,.3,.11,'#9ac779');return a;}
function glacier(spec){const a=start(spec,[[0,.05],[-.15,.27],[-.48,.52],[-.91,.55],[-1.36,.63],[-2.1,.51],[-2.91,.25],[-3.26,.02],[-2.7,-.28],[-1.66,-.43],[-.85,-.32],[-.26,-.27]],[-2.94,0]);a.length=4.3;scales(a,{rows:3,cols:7,x:-.85,y:-.23,dx:.28,dy:.25,rx:.24,ry:.16,colors:['#a0d3d7','#66b5d0','#4c9cbe']});a.parts[0].layers.push(layer([[0,.05],[-.42,.22],[-.69,.43],[-1.05,.17],[-.63,-.19],[-.12,-.17]],'#a8d5d6'));
 for(let i=0;i<6;i++){const x=-.61-i*.32;fin(a,[[x,.35],[x-.1,.97+i*.055],[x-.59,1.18+i*.025],[x-.44,.58],[x-.78,.37]],i%2?'#87c8d6':'#c5e1dc');}
 for(let i=0;i<3;i++){const x=-1-i*.5;fin(a,[[x,-.18],[x-.24,-.89],[x-.43,-.57],[x-.58,-.76],[x-.56,-.22]],i%2?'#72bcd2':'#bddddd','lower',.02);}
 for(let i=0;i<3;i++){const y=(i-1)*.4;fin(a,[[0,y*.2],[-.56,y+.28],[-1.29,y+.42],[-.81,y+.02],[-1.1,y-.25],[-.38,y-.13]],i%2?'#c7e5e0':'#7fc6d9','tail',-.1+i*.025);}
 a.parts.push(part([[-.18,.12],[-.32,.5],[-.77,.69],[-.64,.31]],'#6ba6c8'));mouth(a,[[0,.05],[-.21,-.02],[-.56,-.13],[-.32,-.24],[-.06,-.11]],-.02,-.45,-.03,4,.1);eye(a,-.43,.28,.1,'#4c76a2');return a;}
function ghost(spec){const a=start(spec,[[0,.04],[-.12,.4],[-.45,.67],[-1.1,.79],[-1.94,.72],[-2.58,.43],[-2.94,.14],[-2.86,-.28],[-2.19,-.7],[-1.43,-.89],[-.69,-.73],[-.18,-.38]],[-2.62,.02]);a.length=4.5;a.parts[0].layers.push(layer([[-.13,-.09],[-.6,-.37],[-1.7,-.49],[-2.33,-.2],[-2.06,-.67],[-1.23,-.85],[-.49,-.62]],'#3c5155'),layer([[-.51,.51],[-1.43,.65],[-2.43,.28],[-1.8,.12],[-.86,.3]],'#527573'));
 fin(a,[[-1.47,.49],[-1.78,1.19],[-2.02,.85],[-2.35,.49]],'#415c62');for(let i=0;i<2;i++)fin(a,[[-1.05-i*.7,-.31],[-1.68-i*.58,-.94],[-2.9-i*.35,-1.17],[-2.55-i*.15,-.91],[-3-i*.1,-.95],[-2.35,-.68]],'#365657','lower',.04+i*.02);
 fin(a,[[0,0],[-.53,.45],[-1.53,.68],[-1.22,.34],[-1.78,.35],[-1.29,.06],[-1.76,-.42],[-1.17,-.25],[-1.44,-.68],[-.58,-.34]],'#36595b','tail');a.parts.push(part(ribbon([[-1.27,.3],[-1.44,.05],[-1.33,-.14],[-1.62,-.32]],.045),'#293f43'));
 mouth(a,[[0,.04],[-.24,-.02],[-.73,-.04],[-.99,-.12],[-.65,-.24],[-.16,-.21]],-.02,-.91,-.03,12,.07);eye(a,-.44,.37,.1,'#b0585b');return a;}
export const RARE_FISH_ART=Object.fromEntries(RARE_FISH.map(s=>[s.id,({1:bone,2:x=>shark(x,false),3:phoenix,4:x=>shark(x,true),5:x=>elder(x,false),6:x=>elder(x,true),7:cyclops,8:x=>devourer(x,false),9:crimson,10:x=>devourer(x,true),11:glacier,12:ghost})[s.reference](s)]));
export function rareFishIllustration(spec){
 const a=RARE_FISH_ART[spec.id];if(!a)return null;
 const points=(p,pts)=>pts.map(([x,y])=>`${(x+(p.role==='tail'?a.tailAt[0]:0)).toFixed(3)},${(-y-(p.role==='tail'?a.tailAt[1]:0)).toFixed(3)}`).join(' ');
 let xmin=0,xmax=0,ymin=0,ymax=0;for(const p of a.parts)for(const [x,y] of p.pts){const xx=x+(p.role==='tail'?a.tailAt[0]:0),yy=y+(p.role==='tail'?a.tailAt[1]:0);xmin=Math.min(xmin,xx);xmax=Math.max(xmax,xx);ymin=Math.min(ymin,yy);ymax=Math.max(ymax,yy);}
 const parts=a.parts.map((p,i)=>({...p,index:i})).sort((p,q)=>p.z-q.z);let defs='',paths='';
 for(const p of parts){const id=`fish-${spec.id}-${p.index}`,base=points(p,p.pts);defs+=`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><polygon points="${base}"/></clipPath>`;paths+=`<g><polygon points="${base}" fill="${p.color}" stroke="#5c5543" stroke-width=".016" stroke-linejoin="round"/><g clip-path="url(#${id})">${p.layers.map(l=>`<polygon points="${points(p,l.pts)}" fill="${l.color}" stroke="#5c5543" stroke-width=".009" stroke-linejoin="round"/>`).join('')}</g></g>`;}
 return `<svg viewBox="${xmin-.15} ${-ymax-.15} ${xmax-xmin+.3} ${ymax-ymin+.3}" role="img" aria-label="${spec.name}" width="120" height="82"><defs>${defs}</defs>${paths}</svg>`;
}
