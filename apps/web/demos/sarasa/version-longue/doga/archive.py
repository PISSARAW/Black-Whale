from pathlib import Path
import gzip,json,zipfile,xml.etree.ElementTree as ET
out=Path(__file__).resolve().parents[6]/'output/sarasa/Doga'
data=json.loads((out/'Exposition.json').read_text())
rows=data['rows']
ref=json.loads((out.parent/'Nigen/Reperes.json').read_text())
assert len(rows)==2103 and [r['n'] for r in rows if r['etat']=='clé']==[k['image'] for s in ref for k in s['cles']]
with zipfile.ZipFile(out/'Doga.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write(out/'Exposition.json','Exposition.json')
 z.write('LISEZ-MOI.md','LISEZ-MOI.md')
 for i,r in enumerate(rows):
  assert i==r['n'] and rows[r['source']]['plan']==r['plan'] and r['source']<=i
  if not r['done'] or r['source']!=i:continue
  svg=(out.parent/f'Nigen/dessins/{i}.svg').read_bytes() if r['etat']=='clé' else gzip.decompress((out/f'dessins/{i}.gz').read_bytes())
  root=ET.fromstring(svg)
  assert root.attrib['width']=='1600' and root.findall('.//{*}path') and b'NaN' not in svg
  z.writestr(f"S0{r['seq']}/{r['plan']}/{i:04}-{r['repere']}.svg",svg)
with zipfile.ZipFile(out/'Doga.zip') as z:assert z.testzip()==None and len(z.namelist())==217
for i in [1,2,3]:
 print(i,[sum(r['seq']==i and r['etat']==k for r in rows) for k in ['clé','dessiné','à dessiner','tenue']])
