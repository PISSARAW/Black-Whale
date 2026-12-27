from pathlib import Path
from xml.etree import ElementTree as ET
import json,zipfile
out=Path(__file__).resolve().parents[6]/'output/sarasa/Nigen'
ref=json.loads((out.parent/'Shusei/Reperes.json').read_text())
assert ref==json.loads((out/'Reperes.json').read_text())
with zipfile.ZipFile(out/'Dessins-Nigen.zip') as archive:
 assert archive.testzip() is None
 files=[p for p in archive.namelist() if p.endswith('.svg')]
 assert len(files)==183
 for shot in ref:
  for key in shot['cles']:
   i=key['image']
   p=f"S0{shot['sequence']}/{shot['plan']}/{key['repere']}-{i:04}.svg"
   doc=archive.read(p)
   assert doc==(out/f'dessins/{i}.svg').read_bytes()
   svg=ET.fromstring(doc)
   ids=[el.get('id') for el in svg.iter() if el.get('id')]
   assert len(set(ids))==len(ids) and 'papier' in ids and ('prise' in ids or 'trait' in ids),p
   assert not svg.findall('.//{*}image') and svg.findall('.//{*}path') and b'data:image' not in doc
   assert svg.get('width')=='1600' and svg.get('height')=='900'
 print(len(files),'SVG contrôlés')
