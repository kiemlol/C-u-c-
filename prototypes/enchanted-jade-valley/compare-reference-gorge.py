from pathlib import Path
from PIL import Image, ImageChops
import json
root=Path('renders/reference-gorge')
a=json.loads((root/'before/validation.json').read_text())
b=json.loads((root/'after/validation.json').read_text())
controls={}
for view in ['overview','falls']:
    x=Image.open(root/'before'/f'{view}-without-gorge.png').convert('RGB')
    y=Image.open(root/'after'/f'{view}-without-gorge.png').convert('RGB')
    diff=ImageChops.difference(x,y)
    changed=sum(any(p) for p in diff.getdata())
    controls[view]={'changedPixels':changed,'totalPixels':x.width*x.height,'maxChannelDifference':max(p[1] for p in diff.getextrema())}
    assert changed==0, controls
for phase in ['before','after']:
    for p in (root/phase).glob('*.png'):
        assert Image.open(p).size in [(1080,1920),(1920,1080)],p
metrics=[]
for key in ['sheets','meshes','geometries','usedMaterials','drawCalls','triangles','gorgeMeshes']:
    before,after=a['metrics'][key],b['metrics'][key]
    metrics.append({'metric':key,'before':before,'after':after,'change':after-before,'percent':(after/before-1)*100})
result={'outsideScopePixelControls':controls,'renderCost':metrics,'fpsMeasured':False,'note':'Actual static render counters, same overview camera and 1080x1920 viewport. No FPS or player-load benchmark.'}
(root/'render-comparison.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
