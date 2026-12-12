from pathlib import Path
import json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
base=Path(__file__).parent/'renders/downstream-landscape'
before=json.loads((base/'before/validation.json').read_text());after=json.loads((base/'after/validation.json').read_text())
assert before['metrics']['inheritedSignatures']==after['metrics']['inheritedSignatures'],'An original scene mesh changed'
a=np.asarray(Image.open(base/'before/falls-1080x1920.png').convert('RGB')).astype(np.int16)
b=np.asarray(Image.open(base/'after/falls-1080x1920.png').convert('RGB')).astype(np.int16)
changed=int(np.any(a!=b,axis=2).sum())
fields=['meshes','triangles','usedMaterials','extensionMeshes','extensionTriangles']
result={'unchangedInheritedMeshes':len(before['metrics']['inheritedSignatures']),'inheritedSignaturesIdentical':True,'fallsComparison':{'changedPixels':changed,'totalPixels':1080*1920,'maxChannelDelta':int(np.abs(a-b).max())},'geometry':{k:{'before':before['metrics'][k],'after':after['metrics'][k],'delta':after['metrics'][k]-before['metrics'][k]} for k in fields},'frames':[],'fpsMeasured':False,'fpsReason':'Static viewer renders on demand; capture uses software SwiftShader, not target mobile hardware.'}
for old,new in zip(before['frames'],after['frames']):
 assert [old[k] for k in ['view','width','height']]==[new[k] for k in ['view','width','height']]
 result['frames'].append({k:new[k] for k in ['view','width','height']}|{'drawCalls':{'before':old['drawCalls'],'after':new['drawCalls'],'delta':new['drawCalls']-old['drawCalls']},'renderedTrianglesIncludingShadowPass':{'before':old['triangles'],'after':new['triangles']},'paperPanels':{'before':old['sheets'],'after':new['sheets']}})
(base/'comparison.json').write_text(json.dumps(result,indent=2)+'\n')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',27);small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',21)
board=Image.new('RGB',(2016,1500),'#eef2e7');d=ImageDraw.Draw(board)
d.text((24,20),'SÔNG MƠ · HẠ LƯU — ẢNH RENDER THỰC TẾ',font=font,fill='#104c58')
for i,(view,phase,label) in enumerate([('full','before','TOÀN MAP · TRƯỚC'),('full','after','TOÀN MAP · SAU'),('downstream','before','HẠ LƯU · TRƯỚC'),('downstream','after','HẠ LƯU · SAU')]):
 x=24+i*498;d.text((x,75),label,font=small,fill='#225c56');im=Image.open(base/f'{phase}/{view}-1080x1920.png').convert('RGB');im.thumbnail((474,843),Image.Resampling.LANCZOS);board.paste(im,(x,110))
for i,(view,label) in enumerate([('grove','VƯỜN LÁ RỘNG / LIỄU'),('bamboo','KHÚC SÔNG RỪNG TRE'),('meadow','BÃI ĐÁ / THẢM HOA')]):
 x=24+i*664;d.text((x,980),label,font=small,fill='#225c56');im=Image.open(base/f'after/{view}-1920x1080.png').convert('RGB');im.thumbnail((640,360),Image.Resampling.LANCZOS);board.paste(im,(x,1020))
d.text((24,1410),'Cùng camera / ánh sáng giữa ảnh trước và sau. Prototype độc lập, giữ 52 + 8 vị trí bố trí.',font=small,fill='#104c58')
board.save(base/'comparison-board.png')
print(json.dumps({**result,'frames':result['frames'][:2]},indent=2))
