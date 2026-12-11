from pathlib import Path
from PIL import Image
import numpy as np
import json
root=Path('renders/rear-shore-correction')
result={}
for view,size in [('reference','1920x1080'),('falls','1080x1920')]:
    mask_before=np.asarray(Image.open(root/'before'/f'{view}-cliff-mask-{size}.png').convert('L'))>250
    mask_after=np.asarray(Image.open(root/'after'/f'{view}-cliff-mask-{size}.png').convert('L'))>250
    a=np.asarray(Image.open(root/'before'/f'{view}-{size}.png').convert('RGB')).astype(np.int16)
    b=np.asarray(Image.open(root/'after'/f'{view}-{size}.png').convert('RGB')).astype(np.int16)
    d=np.max(np.abs(a-b),axis=2)
    row={'originalCliffInteriorPixels':int(mask_before.sum()),'lostCliffPixels':int((mask_before&~mask_after).sum()),'changedOriginalCliffPixels':int(((d>0)&mask_before).sum()),'maximumColorDifference':int(d[mask_before].max())}
    assert row['originalCliffInteriorPixels']>10000
    result[view]=row
for phase in ['before','after']:
    for p in (root/phase).glob('*.png'):
        assert Image.open(p).size in [(1080,1920),(1920,1080)]
(root/'cliff-pixel-comparison.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
# The front-on inspection must retain every originally visible cliff pixel.
assert result['reference']['lostCliffPixels']==0
assert result['reference']['changedOriginalCliffPixels']==0
