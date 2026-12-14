"""Check that every exported screen has a reference and local design assets."""
import json,re
from pathlib import Path
frames=json.loads(Path('design-reference/asset-map.json').read_text())
errors=[]
for frame in frames:
 key=frame['id'].replace(':','-')
 image=Path('design-reference/screenshots')/(key+'.png')
 if not image.is_file() or image.stat().st_size==0: errors.append('Missing reference '+key)
 for file in frame['assets'].values():
  asset=Path('assets/figma/shared')/file
  if not asset.is_file() or asset.stat().st_size==0:errors.append('Missing asset '+file)
for path in Path('src').rglob('*.tsx'):
 for asset in re.findall(r"require\(['\"]([^'\"]+)['\"]\)",path.read_text()):
  if asset.startswith('.') and not (path.parent/asset).is_file():errors.append(f'{path}: unresolved {asset}')
print(f'{len(frames)} screen references checked; {len(errors)} asset errors')
for error in errors: print(error)
raise SystemExit(bool(errors))
