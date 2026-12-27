from pathlib import Path
import base64,json,html
p=Path(__file__).parent.resolve()
o=p.parents[3]/'output/tome-0-tour'
story=json.loads((p/'dino-v524.json').read_text())
s="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dino Hunter · La cloche du col des échos</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#24221d;background:#193732;font-family:Georgia,serif}main{max-width:1180px;margin:auto}article,header{background:#fffaea;box-shadow:0 10px 24px #0005;margin:36px 2vw;display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:4%;gap:5%}header{color:#f3d9a1;background:#15302d;border:1px solid #d5ab60;text-align:center}h1{font-size:clamp(35px,5vw,73px);line-height:1;margin:24px 0 0}h2{font-size:clamp(24px,3vw,39px);line-height:1.04;font-weight:normal;margin:14px 0 24px}p{font-size:clamp(17px,1.42vw,21px);line-height:1.43;margin:.45em 0}small,a{font:600 12px system-ui;letter-spacing:.18em;text-transform:uppercase}small{color:#9c4527}header small,a{color:#efd19b}figure{margin:0;background-size:200% 200%;aspect-ratio:1;border:1px solid #614f33;mix-blend-mode:multiply}header figure{mix-blend-mode:normal}.wide{background-size:100% 200%;aspect-ratio:2}article:nth-child(odd) figure{order:2}footer{text-align:center;color:#e5ca93;margin:28px auto 58px}a{text-decoration:none;display:inline-block;padding:14px 0;border-bottom:1px solid}html{scroll-behavior:smooth}
@media(max-width:780px){article,header{display:block;margin:16px;padding:24px}figure{margin-bottom:26px}}
@media print{body{background:white}article,header{margin:0;min-height:90vh;break-after:page;box-shadow:none;print-color-adjust:exact}footer,a{display:none}@page{size:A4 landscape;margin:10mm}}
"""
for i,name in enumerate(['dino-gravures','dino-temple']):
 s+='.plate'+str(i)+'{background-image:url(data:image/png;base64,'+base64.b64encode((p/(name+'.png')).read_bytes()).decode()+')}'
s+='</style><main><header><figure class="plate0"></figure><div><small>Les aventures de</small><h1>Dino Hunter</h1><h2>La cloche du col des échos</h2><a href="#p1">Ouvrir le livre ↓</a></div></header>'
for j,(title,i,body) in enumerate(story,1):
 x=100*(i%2) if i<4 else 0;y=100*(i//2 if i<4 else i-4)
 s+=f'<article id="p{j}"><figure class="plate{int(i>=4)} {"wide" if i>=4 else ""}" style="background-position:{x}% {y}%" role="img" aria-label="{title}"></figure><div><small>Dino Hunter · 0{j}</small><h2>{title}</h2>'+''.join('<p>'+html.escape(t)+'</p>' for t in body.splitlines())+'</div></article>'
s+='<footer>Fin<br><br>Récit original écrit pour <i>Lukso</i> à partir des illustrations du tome 0.</footer></main></html>'
(o/'Dino-Hunter-FR.html').write_text(s)
