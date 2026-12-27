"""Génère les planches de layout autonomes depuis les trois e-konte et les repérages locaux."""
from pathlib import Path
import base64,re,html
here=Path(__file__).resolve().parent
repo=here.parents[5]
out=repo/'output/sarasa'
doc=''.join((here.parent/f'e-konte-{i:02}.md').read_text() for i in range(1,4))
shots={int(n):(title,a,b,frame,scale,path) for n,title,a,b,frame,scale,path in re.findall(r'## C(\d+) · (.*?) · (\S+) → (\S+) · (\d+) images\n\n\*\*(.*?)\*\*.*?Repérage 3D · `(.*?)`',doc,re.S)}
ends=dict(re.findall(r'Fin du mouvement C(\d+) · `(.*?)`',doc))
def fr(t):
 m,s,f=map(int,t.split(':'));return (60*m+s)*24+f
def tc(f):return f'{f//1440:02}:{f//24%60:02}:{f%24:02}'
pages=[]
pos=0
for row in (here/'implantation.txt').read_text().splitlines():
 if not row or row.startswith('#'):continue
 id,lens,coords,kind,stage,depth=row.split('|')
 n=int(id[:3]);title,a,b,length,scale,path=shots[n]
 seq=1 if n<=12 else 2 if n<=32 else 3
 if id.endswith('A'):b=tc({32:1541,44:2084}[n])
 if id.endswith('B'):a=tc({32:1541,44:2084}[n]);path=ends[id[:3]]
 assert fr(a)==pos and fr(b)>pos
 pos=fr(b)
 x,y,xx,yy=map(int,coords.split())
 zoom,u,v={4:(5.6,.45,.36),6:(1.45,.42,.45),7:(2.45,.18,.49),8:(2.7,.84,.48),11:(1.85,.72,.67),19:(1.55,.47,.65),23:(1.2,.54,.48),25:(1.26,.55,.49),34:(1.34,.4,.46)}.get(n,(1,.5,.5))
 def shift(r):return min(0,max(1-zoom,.5-r*zoom))*100
 transform=''
 # Aligner les axes des deux bobines sur (160,112) et (320,112) dans un cadre 480 × 270.
 if id in ('043','044A'):
  from math import atan2,hypot,degrees
  cx,cy,dx,dy=(234.5,116.5,97,-10) if id=='043' else (240.5,114.5,105,21)
  transform=f'transform-origin:{cx/4.8}% {cy/2.7}%;transform:translate({(240-cx)/4.8}%,{(112-cy)/2.7}%) rotate({-degrees(atan2(dy,dx))}deg) scale({160/hypot(dx,dy)});'
 if id=='032B':scale='Plan de profil · fin du recul'
 if id=='044B':scale='Plan rapproché · fin du recul'
 img=base64.b64encode((repo/path).read_bytes()).decode()
 color,what={'reg':('#96f5ff','Regard'),'cam':('#ffc552','Caméra'),'jeu':('#ff8065','Geste ou déplacement')}[kind]
 arrow=f'M{x*9.6} {y*5.4} L{xx*9.6} {yy*5.4}'
 suffix=' • départ' if id.endswith('A') else ' • arrivée' if id.endswith('B') else ''
 pages.append(f'''<section id="C{id}"><header><b>METEOR CITY　 /　 LAYOUT　 S0{seq}</b><span>{a}　→　{b}　 /　 {fr(b)-fr(a)} images</span></header>
 <h1><em>C{id}</em> {title}{suffix}</h1>
 <div class="frame"><img alt="{html.escape(title)}" src="data:image/jpeg;base64,{img}" style="width:{zoom*100}%;left:{shift(u)}%;top:{shift(v)}%;{transform}">
 <svg viewBox="0 0 960 540"><defs><marker id="m{id}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6L1.5 3Z" fill="{color}"/></marker></defs>
 <g class="grid" stroke="white" fill="none"><path d="M320 0V540M640 0V540M0 180H960M0 360H960" opacity=".37" stroke-dasharray="6 6"/><path d="M48 53V27H74M886 27H912V53M48 487V513H74M886 513H912V487M469 270H491M480 259V281" stroke-width="2" opacity=".8"/></g>
 <g class="marks" style="filter:drop-shadow(0 1px 2px #111)"><path d="{arrow}" stroke="{color}" stroke-width="3.5" marker-end="url(#m{id})" stroke-dasharray="{'8 6' if kind=='reg' else 'none'}"/><circle cx="{x*9.6}" cy="{y*5.4}" r="8" fill="none" stroke="{color}" stroke-width="3"/></g></svg></div>
 <aside><h3>CADRAGE</h3><strong>{scale.split(' · ')[0]}</strong><p>{scale.split(' · ')[-1].capitalize()}<br>{lens} mm proposés · équiv. 24 × 36</p>
 <h3>PLACEMENT</h3><p>{stage}</p><h3>PROFONDEUR</h3><p>{depth}</p></aside>
 <footer><span><i style="background:{color}"></i>{what}　 /　 Départ à {x} % de la gauche et {y} % du haut</span><span>16:9　 •　 24 i/s　 •　 Repérage 3D　 /　 {len(pages)+1:02} sur 46</span></footer></section>''')
assert pos==2103 and len(pages)==46 and len(shots)==44
(out/'Meteor-City-Layouts.html').write_text('''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Meteor City — Layouts S01 à S03</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#d9dedc;color:#182b32;font:16px Arial,sans-serif}
nav{position:sticky;top:0;background:#14292f;color:white;z-index:5;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px;padding:13px;font-size:14px}a{color:white}button,select{padding:5px 9px;border:0;border-radius:4px}button,label,select{cursor:pointer}
section{position:relative;background:#fffefa;width:1120px;height:658px;margin:18px auto;break-after:page;scroll-margin-top:78px}section:last-child{break-after:auto}
header,footer{position:absolute;left:34px;right:34px;display:flex;align-items:center;justify-content:space-between;font-size:14px;letter-spacing:.4px}
header{top:26px}b,h3,em{color:#a03923}h1{font-size:31px;position:absolute;top:55px;left:34px;margin:0}em{font-style:normal;margin-right:15px}
.frame{position:absolute;top:114px;left:34px;width:800px;height:450px;overflow:hidden;background:#222}
img,svg{display:block;position:absolute;height:100%;width:100%}img{height:auto;min-height:100%}aside{position:absolute;left:859px;width:228px;top:114px}
h3{margin:0 0 9px;font-size:12px;letter-spacing:1.55px;border-top:1px solid #b9c4c3;padding-top:12px}strong{font-size:17px}p{line-height:1.39;margin:4px 0 17px;font-size:15px}
footer{bottom:33px;border-top:1px solid #bdc9c7;padding-top:17px;color:#42585b;font-size:13px}i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:8px}body.noGrid .grid,body.noMarks .marks{display:none}
@page{size:1120px 658px;margin:0}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}section{margin:0;zoom:1!important}}
</style><nav><a href="#C001">S01</a><a href="#C013">S02</a><a href="#C033">S03</a><select aria-label="Plan" onchange="location.hash=this.value"></select><label><input type="checkbox" checked onchange="document.body.classList.toggle('noGrid',!this.checked)"> Tiers et marge 5 %</label><label><input type="checkbox" checked onchange="document.body.classList.toggle('noMarks',!this.checked)"> Directions</label><button onclick="print()">Imprimer</button></nav>'''+''.join(pages)+'''<script>
const sheets=[...document.querySelectorAll('section')],select=document.querySelector('select');
for(let s of sheets)select.add(new Option(s.id,s.id));
function fit(){for(let s of sheets)s.style.zoom=Math.min(1,innerWidth/1120);for(let s of sheets)s.style.scrollMarginTop=(document.querySelector('nav').offsetHeight+10)/parseFloat(s.style.zoom)+'px'}
onresize=fit;fit();onscroll=()=>{select.value=sheets.reduce((a,b)=>Math.abs(a.getBoundingClientRect().top-70)<Math.abs(b.getBoundingClientRect().top-70)?a:b).id};
</script></html>''')
