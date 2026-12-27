from traits import *
from mains import svg
base=Path(__file__).resolve().parents[6]/'output/sarasa'
out=base/'Shusei'
src=base/'Genga-V1'
folder=out/'dessins'
doc=json.loads((src/'Reperes.json').read_text())
for shot in doc:
 for r in shot['cles']:
    n=r['image']
    if (src/f'dessins/{n}.svg').exists():
        data=svg(n)
    else:
        uri=b64encode((folder/f'{n}.png').read_bytes()).decode()
        data=f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><image width="1600" height="900" href="data:image/png;base64,{uri}"/><g id="corrections">{calque(n,folder)}</g></svg>'
    (folder/f'{n}.svg').write_text(data)
