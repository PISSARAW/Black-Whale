from pathlib import Path
import base64, re, json, zipfile
from mains import svg
here=Path(__file__).resolve().parent
out=here.parents[5]/'output/sarasa/Genga-V1'
def lines(name):return [l.split('|') for l in (here/name).read_text().splitlines() if l and not l.startswith('#')]
def tc(n):return f'{n//1440:02}:{n//24%60:02}:{n%24:02}'
def embed(path):
 return 'data:image/'+('svg+xml' if path.suffix=='.svg' else 'png')+';base64,'+base64.b64encode(path.read_bytes()).decode()
plans=lines('../v2/plans.txt');keys=lines('cles.txt')
assert len(plans)==len(keys)==52
voices=[]
for l in (out.parent/'V2/Voix-V2.md').read_text().splitlines():
 if not re.match(r'^\| \d',l):continue
 _,number,ref,period,actor,en,fr,_=map(str.strip,l.split('|'))
 def f(t):return round((60*int(t[:2])+float(t[3:].replace(',','.')))*24)
 a,b=map(f,period.split(' – '));voices.append((a,b,actor,fr))
assert len(voices)==25
allpages=[];manifest=[];assets=[]
for j,((k,start,ref,lens,angle,title,action,sound),(key,*items)) in enumerate(zip(plans,keys)):
 a=int(start);b=int(plans[j+1][1]) if j<51 else 2103
 assert key==k
 seq=1 if a<960 else 2 if a<1584 else 3
 extra=k in ['018','019','036','043','044A']
 camera=k in ['001','002','003','028']
 typ='Caméra' if camera else 'Prise et accessoire' if extra else 'Objet' if k in ['004','009A','032A','042'] else 'Jeu'
 drawings=[];marks=[];records=[]
 for i,item in enumerate(items):
  num,label=item.split(' ',1);n=int(num)
  end=int(items[i+1].split(' ')[0]) if i+1<len(items) else b
  assert a<=n<end<=b and (i or n==a)
  path=out/'dessins'/f'{n}.png';assert path.exists()
  assets.append(path)
  pic=f'<img src="{embed(path)}" class="base" alt="{label}">'
  if extra:
   vector=path.with_suffix('.svg');vector.write_text(svg(n));assets.append(vector)
   pic+=f'<img class="study" src="{embed(vector)}" alt="Étude de prise">'
  name=f'{"CAM" if camera else "K"}{i+1}'
  drawings.append(f'<figure><div>{pic}</div><figcaption><b>{name}</b><span>{label}</span><code>{n:04}</code></figcaption></figure>')
  marks.append(f'<i style="left:{100*(n-a)/(b-a):.4f}%"></i>')
  records.append(dict(image=n,pose=label,ecart=end-n,repere=name))
 cols=3 if len(items)>4 else 2 if len(items)>1 else 1
 v='　'.join(f'<b>{actor}</b> « {fr} »' for t,e,actor,fr in voices if t<b and e>a)
 if k=='016':action='Angle relevé pour dégager les deux appuis. Absorber le poids dans les genoux, puis seulement dans le buste. Revenir au regard de Franklin.'
 if k=='033':action='Profil dégagé à gauche du cadre. Kuroro fixe le pilote. Tenir le menton jusqu’au départ de la réponse, sans resserrer sur la bouche.'
 if k=='043':action='Souvenir du guidon. Tenir les bobines aux tiers du cadre sur la leçon 20. Repère vertical à 41,5 % de la hauteur.'
 if k=='044A':action='Même axe et même taille des bobines. Passer de la main de Phinks à celle de Kuroro. Le vert de la bande signale le retour au présent.'
 if k=='013A':action='Tenir le regard d’Uvô deux images. Garder la silhouette de Machi derrière lui. Sortir sur le projectile sans pose intermédiaire.'
 nkeys=len(items)
 extraText='Étude de prise · décor masqué' if extra else 'Dessin de repérage · 3D au trait'
 manifest.append(dict(sequence=seq,plan='C'+k,entree=a,sortie=b,categorie=typ,cles=records))
 allpages.append(f'''<section id="C{k}" class="{'hands' if extra else ''}"><header><b>METEOR CITY　 /　 GENGA　 V1　 /　 S0{seq}</b><span>{typ}　 ·　 {angle}　 /　 {lens} mm</span><code>{tc(a)} → {tc(b)}　 ·　 {b-a} im.</code></header>
 <h1><b>C{k}</b>　{title}<small>{extraText}　 ·　 {j+1:02} / 52</small></h1>
 <main class="c{cols} n{nkeys}">{''.join(drawings)}</main>
 <div class="rule">{''.join(marks)}</div><div class="space"><b>ÉCARTS EN IMAGES</b>　{'　·　'.join(str(r['ecart']) for r in records)} <span>Dernier écart jusqu’à la sortie exclue　 /　 24 i/s</span></div>
 <footer><div><b>INTENTION</b><p>{action}</p></div><div><b>SON ET JEU</b><p>{v or sound}</p></div></footer></section>''')
assert sum(sum(x['ecart'] for x in r['cles']) for r in manifest)==2103
print(len(assets),sum(len(s['cles']) for s in manifest))
(out/'Reperes.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(out/'Genga-V1.html').write_text('''<!doctype html><html lang="fr"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meteor City — Genga V1 · S01 à S03</title><style>
*{box-sizing:border-box}body{margin:0;color:#203542;background:#ccd5d7;font:16px Arial,sans-serif}
nav{position:sticky;top:0;padding:12px;background:#152f3a;color:white;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:15px;z-index:5;font-size:14px}nav a{color:white}button,select{padding:5px 9px;border:none;border-radius:4px}button,label,select,figure{cursor:pointer}
section{width:1200px;height:930px;background:#fff;margin:18px auto;padding:32px 38px;position:relative;break-after:page}section:last-child{break-after:auto}
header,h1,figcaption,.space{display:flex;align-items:center}header{justify-content:space-between;font-size:14px;letter-spacing:.3px}b{color:#a03923}code{font:14px monospace}h1{font-size:30px;margin:14px 0 16px}small,.space span{font-size:13px;font-weight:400;margin-left:auto;color:#536870}
main{height:618px;display:grid;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(2,302px);gap:14px 22px;align-items:center}figure{margin:0;min-width:0}figure>div{aspect-ratio:16/9;position:relative;overflow:hidden;background:#faf8f2}figure img{width:100%;display:block}figcaption{padding:6px 0 0;gap:11px;font-size:15px}figcaption b{font:700 14px monospace}figcaption code{margin-left:auto;color:#51616a}
main.c2 figure{width:488px;justify-self:center}main.n3{grid-template-columns:1.28fr 1fr;gap:14px}main.n3 figure:first-child{grid-row:span 2;width:100%}main.n3 figure:first-child figcaption{font-size:17px}
main.c3{grid-template-columns:repeat(3,1fr);height:552px;margin:33px 0;grid-template-rows:repeat(2,269px)}main.c3 figcaption{font-size:14px}main.c1{display:flex;justify-content:center}main.c1 figure{width:990px}
.hands .base,.refs .study{display:none}.refs .hands .base{display:block}
.rule{margin-top:16px;border-top:2px solid #bec9cd;position:relative;height:10px;border-right:2px solid #283f48}.rule i{position:absolute;height:13px;top:-7px;border-left:3px solid #ae4126}.space{font:14px monospace;margin:4px 0 15px}.space b,footer div>b{letter-spacing:1.25px;font:700 12px Arial}footer{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;border-top:1px solid #c6d1d2;padding-top:12px}p{margin:5px 0;line-height:1.29;font-size:15px}dialog{border:none;padding:0;max-width:96vw;max-height:96vh;cursor:zoom-out}dialog::backdrop{background:#10232add}dialog img{max-width:96vw;max-height:95vh;display:block}
@page{size:1200px 930px;margin:0}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}nav,dialog{display:none}section{margin:0;zoom:1!important}}
</style><nav><a href="#C001">S01</a><a href="#C013A">S02</a><a href="#C033">S03</a><select aria-label="Cadrage"></select><label><input type="checkbox"> Voir les prises 3D à la place des études</label><span>Cliquer sur un dessin pour l’agrandir</span><button onclick="print()">Imprimer</button></nav><dialog><img alt="Clé agrandie"></dialog>'''+''.join(allpages)+'''<script>
const sheets=[...document.querySelectorAll('section')],sel=document.querySelector('select'),box=document.querySelector('dialog');
for(let s of sheets)sel.add(new Option(s.id,s.id));sel.onchange=()=>location.hash=sel.value;
document.querySelector('input').onchange=e=>document.body.classList.toggle('refs',e.target.checked);
for(const el of document.querySelectorAll('figure'))el.onclick=()=>{box.firstChild.src=[...el.querySelectorAll('img')].find(im=>im.offsetWidth).src;box.showModal()};box.onclick=()=>box.close()
function fit(){let z=Math.min(1,innerWidth/1200);for(let s of sheets){s.style.zoom=z;s.style.scrollMarginTop=(document.querySelector('nav').offsetHeight+10)/z+'px'}}
onresize=fit;fit();onscroll=()=>{sel.value=sheets.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top-70)<Math.abs(b.getBoundingClientRect().top-70)?a:b).id};
</script></html>''')
with zipfile.ZipFile(out/'Dessins-Genga-V1.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write(out/'Reperes.json','Reperes.json')
 for r in manifest:
  for key in r['cles']:
   for ext in ['png','svg']:
    f=out/'dessins'/f"{key['image']}.{ext}"
    if f.exists():z.write(f,f"S0{r['sequence']}/{r['plan']}/{key['repere']}-{key['image']:04}.{ext}")
