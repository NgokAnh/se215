from pathlib import Path
import re,json
assets={};frames=json.loads(Path('design-reference/screens.json').read_text())
for frame in frames:
 key=frame['id'].replace(':','-');p=Path('design-reference')/('home.tsx.txt' if key=='1-66' else key+'.txt')
 s=p.read_text();prefix=re.search(r'const assetPathPrefix = "([^"]+)"',s).group(1)
 defs=re.findall(r'^const (\w+) = `\$\{assetPathPrefix\}/([^`]+)`;',s,re.M)
 mapping={}
 for name,file in defs:
  if '<' in file:continue
  assets[file]={'url':prefix+'/'+file,'path':'assets/figma/shared/'+file}
  mapping[name]=file
 frame['assets']=mapping
Path('assets/figma/shared').mkdir(exist_ok=True)
Path('design-reference/asset-downloads.json').write_text(json.dumps(list(assets.values()),ensure_ascii=False,indent=2))
Path('design-reference/asset-map.json').write_text(json.dumps(frames,ensure_ascii=False,indent=2))
print(len(frames),'screens;',len(assets),'unique assets')
