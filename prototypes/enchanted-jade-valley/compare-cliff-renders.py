"""Compare actual Stage 0 / targeted-cliff renders. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageChops
import json

root = Path('renders/targeted-cliff')
before = json.loads((root/'before/validation.json').read_text())
after = json.loads((root/'after/validation.json').read_text())
controls = {}
for view in ['overview', 'falls']:
    name = view + '-without-cliffs.png'
    a = Image.open(root/'before'/name).convert('RGB')
    b = Image.open(root/'after'/name).convert('RGB')
    assert a.size == b.size == (1080, 1920)
    diff = ImageChops.difference(a, b)
    changed = sum(any(pixel) for pixel in diff.getdata())
    controls[view] = {'changedPixels': changed, 'totalPixels': a.width*a.height,
                      'maxChannelDifference': max(c[1] for c in diff.getextrema())}
    assert changed == 0, (view, 'Non-cliff context differs', controls[view])

metrics = []
for key in ['sheets', 'meshes', 'geometries', 'usedMaterials', 'drawCalls', 'triangles', 'cliffMeshes']:
    a, b = before['metrics'][key], after['metrics'][key]
    metrics.append({'metric': key, 'stage0': a, 'targeted': b, 'change': b-a,
                    'percent': (b/a-1)*100})
for side in range(2):
    for bound in ['min', 'max']:
        a, b = before['metrics']['cliffBounds'][side][bound], after['metrics']['cliffBounds'][side][bound]
        assert all(abs(x-y) < 2e-5 for x, y in zip(a, b)), (side, bound, a, b)

for phase in ['before', 'after']:
    for p in (root/phase).glob('*.png'):
        with Image.open(p) as im:
            assert im.size in [(1080, 1920), (1920, 1080)], (p, im.size)

result = {'controlsWithoutCliffGeometryAndShadows': controls,
          'cliffEnvelopeMatchesStage0WithinWorldUnits': 2e-5,
          'renderCost': metrics, 'fpsMeasured': False,
          'note': 'No global batching/optimization. Direct cliff and shadow changes are expected; no-cliff controls isolate the rest of the scene.'}
(root/'render-comparison.json').write_text(json.dumps(result, indent=2))
print(json.dumps(result, indent=2))
