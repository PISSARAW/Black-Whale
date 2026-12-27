"""Construit les deux éditions autonomes de la V2 depuis les repérages locaux."""
from pathlib import Path
import re,base64,math
from collections import defaultdict
root=Path(__file__).resolve().parent
media=root.parents[5]/'output/sarasa'
out=media/'V2'
def read(name):
 return [s.split('|') for s in (root/name).read_text().splitlines() if s and not s.startswith('#')]
def tc(n):return f'{n//1440:02}:{n//24%60:02}:{n%24:02}'
def embed(path):return 'data:image/jpeg;base64,'+base64.b64encode(path.read_bytes()).decode()
plans=read('plans.txt')
points={k:v for k,*v in read('reperes.txt')}
srt=next(media.glob('Meteor-City-Complete*/Full Film/*.srt')).read_text().strip().split('\n\n')[:25]
voices=defaultdict(list)
assert len(srt)==len(read('voix.txt'))==25
for (k,name,fr),block in zip(read('voix.txt'),srt):
 no,t,*line=block.splitlines()
 a,b=t.split(' --> ')
 voices[k].append((no,a[3:],b[3:],name,fr,' '.join(line)))
def seconds(t):return int(t[:2])*60+float(t[3:].replace(',','.'))
def shot(t):return out/f'reperages/{t}.jpg' if '.' not in t else media/f'meteor-city-moto-v3-reperage/plan-{t}.jpg'
def transform(k):
 if k not in ['043','044A']:return ''
 x,y,dx,dy=(234.5,116.5,97,-10) if k=='043' else (240,115,102,18)
 return f'transform-origin:{x/4.8}% {y/2.7}%;transform:translate({(240-x)/4.8}%,{(112-y)/2.7}%) rotate({-math.degrees(math.atan2(dy,dx))}deg) scale({160/math.hypot(dx,dy)});'
layouts=[];cards=[];md=[];checks=[]
assert len(plans)==len(points)==52
for i,(k,start,ref,lens,angle,title,action,sound) in enumerate(plans):
 a=int(start);b=int(plans[i+1][1]) if i+1<len(plans) else 2103
 assert b>a and ('.' in ref or a<=int(ref)<b),(k,a,ref,b)
 seq=1 if a<960 else 2 if a<1584 else 3
 coords,kind,depth=points[k]
 x,y,u,v=map(int,coords.split())
 color,leg={'cam':('#ffc552','Caméra'),'reg':('#83efff','Regard'),'jeu':('#ff8065','Geste')}[kind]
 if k in ['043','044A']:leg='Axe des bobines'
 img=f'<img src="{embed(shot(ref))}" style="{transform(k)}" alt="{title}">'
 line=f'M{x*9.6} {y*5.4} L{u*9.6} {v*5.4}'
 mark=f'<path d="{line}" stroke="{color}" stroke-width="4" stroke-dasharray="{"8 5" if kind=="reg" else "none"}" marker-end="url(#m{k})"/><circle cx="{x*9.6}" cy="{y*5.4}" r="8" fill="none" stroke="{color}" stroke-width="3"/>'
 if k in ['043','044A']:mark='<path d="M320 224H640" stroke="#ffc552" stroke-dasharray="6 6"/>'+''.join(f'<circle cx="{z}" cy="224" r="44" stroke="#ffc552" stroke-width="3" fill="none"/>' for z in [320,640])
 svg=f'''<svg viewBox="0 0 960 540"><defs><marker id="m{k}" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="{color}"/></marker></defs>
 <g class="grid" stroke="white" fill="none"><path d="M320 0V540M640 0V540M0 180H960M0 360H960" opacity=".37" stroke-dasharray="6 6"/><path d="M48 53V27H74M886 27H912V53M48 487V513H74M886 513H912V487M469 270H491M480 259V281" stroke-width="2" opacity=".8"/></g><g class="marks" style="filter:drop-shadow(0 1px 2px #111)">{mark}</g></svg>'''
 time=f'{tc(a)}　→　{tc(b)}　 /　 {b-a} im.'
 dialogue=''
 for no,t,e,who,fr,en in voices[k]:
  assert a-1<=seconds(t)*24<b+1,(k,t)
  dialogue+=f'<p><b>{who}　{t} – {e}</b><br>« {fr} »</p>'
  checks.append(int(no))
  md.append(f'| {no} | C{k} | {t} – {e} | {who} | {en} | {fr} |')
 layouts.append(f'''<section id="C{k}"><header><b>METEOR CITY　 /　 LAYOUT　 S0{seq}　 /　 V2</b><span>{time}</span></header>
 <h1><em>C{k}</em>　{title}</h1><div class="frame">{img}{svg}</div>
 <aside><h3>CADRAGE</h3><strong>{angle}</strong><p>{lens} mm · équiv. 24 × 36</p>
 <h3>MISE EN SCÈNE</h3><p>{action}</p><h3>PROFONDEUR ET RACCORD</h3><p>{depth}</p></aside>
 <footer><span><i style="background:{color}"></i>{leg}　 /　 {sound}</span><span>16:9　 •　 24 i/s　 /　 {i+1:02} sur 52</span></footer></section>''')
 cards.append(f'''<article id="C{k}"><div><div class="stamp"><b>C{k}</b>　{time}</div><div class="picture">{img}</div></div><div class="notes"><strong>{title}</strong><h4>{angle}　 /　 {lens} mm</h4><p>{action}</p>{dialogue}<p class="fx">{sound}</p></div></article>''')
assert checks==list(range(1,26))
assert [(plans[n][0],int(plans[n][1])) for n in (0,15,38)]==[('001',0),('013A',960),('033',1584)]
(out/'Voix-V2.md').write_text('# Meteor City · V2 · Conduite des voix\n\nTemps cinéma en minutes:secondes,millisecondes. La voix peut précéder le contrechamp d’une fraction d’image ou se poursuivre au raccord.\n\n| N° | Repère | Entrée – sortie | Voix | Anglais cinéma | Français de travail |\n|---|---|---|---|---|---|\n'+'\n'.join(md)+'\n')
pages=layouts
(out/'Layouts-V2.html').write_text('''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Meteor City — Layouts S01 à S03 · V2</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#d9dedc;color:#182b32;font:16px Arial,sans-serif}
nav{position:sticky;top:0;background:#14292f;color:white;z-index:5;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px;padding:13px;font-size:14px}a{color:white}button,select{padding:5px 9px;border:0;border-radius:4px}button,label,select{cursor:pointer}
section{position:relative;background:#fffefa;width:1120px;height:658px;margin:18px auto;break-after:page;scroll-margin-top:78px}section:last-child{break-after:auto}
header,footer{position:absolute;left:34px;right:34px;display:flex;align-items:center;justify-content:space-between;font-size:14px;letter-spacing:.4px}
header{top:26px}b,h3,em{color:#a03923}h1{font-size:31px;position:absolute;top:55px;left:34px;margin:0}em{font-style:normal;margin-right:15px}
.frame{position:absolute;top:114px;left:34px;width:800px;height:450px;overflow:hidden;background:#222}
img,svg{display:block;position:absolute;height:100%;width:100%}img{height:auto;min-height:100%}aside{position:absolute;left:859px;width:228px;top:114px}
h3{margin:0 0 9px;font-size:12px;letter-spacing:1.55px;border-top:1px solid #b9c4c3;padding-top:12px}strong{font-size:17px}p{line-height:1.33;margin:4px 0 17px;font-size:14.5px}
footer{bottom:33px;border-top:1px solid #bdc9c7;padding-top:17px;color:#42585b;font-size:13px}i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:8px}body.noGrid .grid,body.noMarks .marks{display:none}
@page{size:1120px 658px;margin:0}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}section{margin:0;zoom:1!important}}
</style><nav><a href="#C001">S01</a><a href="#C013A">S02</a><a href="#C033">S03</a><select aria-label="Plan" onchange="location.hash=this.value"></select><label><input type="checkbox" checked onchange="document.body.classList.toggle('noGrid',!this.checked)"> Tiers et marge 5 %</label><label><input type="checkbox" checked onchange="document.body.classList.toggle('noMarks',!this.checked)"> Directions</label><button onclick="print()">Imprimer</button><a href="E-konte-V2.html">E-konte</a></nav>'''+''.join(pages)+'''<script>
const sheets=[...document.querySelectorAll('section')],select=document.querySelector('select');
for(let s of sheets)select.add(new Option(s.id,s.id));
function fit(){for(let s of sheets)s.style.zoom=Math.min(1,innerWidth/1120);for(let s of sheets)s.style.scrollMarginTop=(document.querySelector('nav').offsetHeight+10)/parseFloat(s.style.zoom)+'px'}
onresize=fit;fit();onscroll=()=>{select.value=sheets.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top-70)<Math.abs(b.getBoundingClientRect().top-70)?a:b).id};
</script></html>''')
parts=[];idx=0
for seq,counts,name in [(1,[4,3,4,4],'La trouvaille'),(2,[4,4,4,4,4,3],'Le face-à-face et la fuite'),(3,[4,4,3,3],'La moto de Phinks')]:
 for j,num in enumerate(counts):
  parts.append(f'<section><header><b>METEOR CITY　 /　 E-KONTE　 S0{seq}　 /　 V2</b><span>{j+1:02}　 /　 {len(counts):02}</span></header><h1>{name}</h1><main class="n{num}">'+''.join(cards[idx:idx+num])+f'</main><footer>24 i/s　 •　 Sorties exclues　 /　 Voix cinéma en min:s,ms　 /　 Français de travail　 •　 Repérages 3D</footer></section>')
  idx+=num
assert idx==len(cards)
(out/'E-konte-V2.html').write_text('''<!doctype html><html lang="fr"><meta charset="utf-8"><title>Meteor City — E-konte V2</title><style>
*{box-sizing:border-box}body{margin:0;background:#d9dedc;color:#182b32;font:15px Arial,sans-serif}
nav{position:sticky;top:0;background:#14292f;color:white;z-index:5;display:flex;justify-content:center;align-items:center;gap:22px;padding:13px;font-size:14px}a{color:white}button{padding:5px 9px;border:0;border-radius:4px;cursor:pointer}
section{position:relative;background:#fffefa;width:856px;height:1210px;margin:18px auto;padding:42px;break-after:page}section:last-child{break-after:auto}
header,.stamp{display:flex;justify-content:space-between;align-items:center;letter-spacing:.35px;font-size:14px}
b,h4{color:#a03923}h1{font-size:33px;margin:13px 0 20px}main{display:grid;height:1008px}main.n4{grid-template-rows:repeat(4,252px)}main.n3{grid-template-rows:repeat(3,336px)}
article{display:grid;grid-template-columns:350px 1fr;gap:24px;padding-top:14px;border-top:1px solid #aeb9b7;scroll-margin-top:65px}
.n3 article{padding-top:32px}.picture{width:350px;height:196.875px;position:relative;overflow:hidden;margin-top:8px}img{width:100%;display:block}
strong{font-size:19px}h4{font-size:13px;letter-spacing:.2px;margin:5px 0 8px}p{line-height:1.29;margin:5px 0}p b{font-size:13px}p.fx{color:#426363;font-size:14px;font-style:italic}
footer{position:absolute;bottom:32px;left:42px;font-size:13px;color:#42585b}
@page{size:856px 1210px;margin:0}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}section{margin:0;zoom:1!important}}
</style><nav><a href="#C001">S01</a><a href="#C013A">S02</a><a href="#C033">S03</a><a href="Layouts-V2.html">Layouts</a><button onclick="print()">Imprimer</button></nav>'''+''.join(parts)+'''<script>function fit(){for(const s of document.querySelectorAll('section'))s.style.zoom=Math.min(1,innerWidth/856)}onresize=fit;fit()</script></html>''')
controle=[
('C013B · La pierre','968–969','Le repérage montre le choc en 969 puis le recul. Garder la pierre distincte de la bouche à 968 et dégager la joue au dessin.',[969,971]),
('C016 · Le sol','1034','Le bord de la caisse concurrence le pied. Abaisser son arête et vérifier le contact sur toute la flexion avant le passage en amorce.',[1034,1068]),
('C018–019 · Les mains','1105–1116','Les doigts se recouvrent en 1109. Garder deux prises distinctes. La main de Franklin doit être vide en sortie.',[1105,1109,1112,1116]),
('C032 · L’arrêt','1534–1578','La roue puis le profil montrent la position du véhicule. Vérifier la compression et le rebond en mouvement.',[1534,1578]),
('C033 · Le profil','1584 et choix V2','À gauche, le visage disparaît dans le repérage actuel. À droite, le profil retenu pour le layout évite cette occultation. Reporter ce choix à la caméra.',[1584,'6.78']),
('C036 · Le prêt','1734–1754','La main de Phinks doit prendre le poids avant le départ de celle de Kuroro. Détacher le pouce du boîtier sans révéler le texte.',[1734,1742,1745,1754]),
('C043–044A · Les bobines','2045 et 2063','Recadrages V2. Dans un cadre 1 920 × 1 080, centres visés à (640, 448) et (1 280, 448). Conserver le même axe lors de la bascule ocre–vert.',[2045,2063])]
body=''
for title,tag,comment,images in controle:
 body+=f'<article><h2>{title}</h2><p>{comment}</p><div>'
 for num in images:
  k={2045:'043',2063:'044A'}.get(num,'')
  body+=f'<figure><div><img style="{transform(k)}" src="{embed(shot(str(num)))}"></div><figcaption>{"Profil retenu" if isinstance(num,str) else "Image "+str(num)+"　 /　 "+tc(num)}</figcaption></figure>'
 body+='</div></article>'
(out/'Controles-V2.html').write_text('''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Contrôles de raccord · Meteor City V2</title><style>body{max-width:1020px;margin:4% auto;padding:0 4%;font:17px/1.45 Arial;color:#182b32;background:#fffefa}h2,b,a{color:#a03923}article{break-inside:avoid;border-top:1px solid #aeb9b7;margin:30px 0}article>div{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0}figure>div{overflow:hidden}img{width:100%;display:block}figcaption{font-size:14px;margin:6px 0}</style><b>METEOR CITY　 /　 V2</b><h1>Contrôles de raccord</h1><p>Images de repérage et consignes de rendu. La première image porte le numéro 0. Les temps sont exprimés en minutes, secondes et images à 24 i/s.</p><a href="E-konte-V2.html">E-konte</a>　<a href="Layouts-V2.html">Layouts</a>'''+body+'</html>')
