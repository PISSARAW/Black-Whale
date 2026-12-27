"""Calques de correction des dessins fixes, dans le cadre 1600 × 900."""
from math import hypot,degrees,atan2
import json
from pathlib import Path
from base64 import b64encode
ink='#172c3c'
skin='#faf8f2'
def visage(data,role,n,gx,gy,opening,voice,smile=0):
    f=data[role];parts=f['parts']
    l,r,m=[parts['face-'+k] for k in ('eye-left','eye-right','mouth')]
    a=degrees(atan2(r[1]-l[1],r[0]-l[0]));d=hypot(l[0]-r[0],l[1]-r[1])
    if not (0<l[0]<1570 and 0<l[1]<890 and 0<r[0]<1600 and d>21 and f['facing']>.42 and abs(a)<36):return ''
    young=role in 'KS'
    w=d*(.303 if young else .26)
    h=w*(1.17 if young else .54)/max(.65,f['facing'])
    if role=='S':h*=.9
    q=[]
    for j,(x,y,*_) in enumerate((l,r)):
        flip=1 if j==0 else -1
        # Le bord externe suit le roulis de la tête. Les deux pupilles visent la même cible.
        q.append(f'<g transform="translate({x} {y}) rotate({a}) scale({flip*w/30} {h/30})">')
        q.append(f'<ellipse rx="32" ry="33" fill="{skin}"/>')
        if opening<.2:
            q.append(f'<path fill="none" stroke="{ink}" stroke-width="4" d="M-29 -6 Q-9 10 27 3M-21 7L-29 12"/>')
        else:
            lid=f'M-30 4 Q-23 {-42*opening} 8 {-26*opening} Q22 {-20*opening} 28 3 Q18 {32*opening} -8 {25*opening} Q-25 {22*opening} -30 4Z'
            name=f'e{n}{role}{j}'
            q.append(f'<clipPath id="{name}"><path d="{lid}"/></clipPath><path d="{lid}" fill="white" stroke="{ink}" stroke-width="2.4"/>')
            q.append(f'<g clip-path="url(#{name})"><g transform="translate({gx*flip*11} {gy*10})"><ellipse rx="17.5" ry="24" fill="#435a68" stroke="{ink}" stroke-width="2"/><ellipse cy="-3" rx="10" ry="17" fill="#0d1d2b"/><path d="M-12 13 Q0 25 12 13 Q0 18 -12 13" fill="#c6d6d5"/><circle cx="{-6*flip}" cy="-10" r="5.6" fill="white"/><circle cx="{8*flip}" cy="7" r="2.3" fill="white"/></g></g>')
            q.append(f'<path fill="{ink}" d="M-33 -5 Q-16 {-52*opening} 16 {-25*opening} L30 5 Q6 {-41*opening} -29 4Z"/>')
        q.append('</g>')
    if m and 0<m[0]<1600 and 0<m[1]<900 and f['facing']>.60 and n not in (538,571,610):
        width=d*(.32 if role in 'PUF' else .25)
        if role=='S':width*=1.24
        mx,my=m[:2]
        if 1584<=n<1674 or 1716<=n<1727:
            mx+=d*.16;my-=d*.16;width*=.76
        if 1303<=n<1313:mx-=d*.2;my-=d*.14;width*=.74
        q.append(f'<g transform="translate({mx} {my}) rotate({a}) scale({width/24})"><ellipse rx="27" ry="13" fill="{skin}"/>')
        if voice>0:
            drop=8+voice*16
            q.append(f'<path d="M-21 -3 Q-3 {-8+smile*3} 21 {-4-smile*4} Q0 {drop+5} -21 -3Z" fill="{ink}" stroke="{ink}" stroke-width="2"/><path d="M-11 0 Q0 -3 13 -2 Q3 2 -11 0" fill="white"/>')
        else:q.append(f'<path d="M-20 1 Q0 {smile*9} 20 {-smile*4}" stroke="{ink}" stroke-width="2.9" fill="none" stroke-linecap="round"/>')
        q.append('</g>')
    return ''.join(q)
def calque(n,folder):
    db=json.loads((folder/f'{n}.json').read_text())
    marks=[]
    def face(r,x,y,o=1,v=0,s=0):
        marks.append(visage(db,r,n,x,y,o,v,s))
    if 298<=n<515:
        face('F',-.55,.85 if n<456 else -.15,.74,.5 if n in [353,401] else 0)
        face('S',.8,.22,.93,.6 if n in [466,490] else 0,.3)
        face('K',-.75,-.53,.81)
    elif 515<=n<611:face('S',.77,.16,.82 if n==538 else 1,.68 if n in [538,571] else 0,.4)
    elif 611<=n<716:face('K',-.7 if n==611 else .82,-.7,.77 if n==674 else .98,.7 if n in [636,674] else 0,-.7)
    elif 766<=n<840:
        face('F',-.7,-.9,.85)
        face('K',-.85,-.7,1)
    elif 893<=n<934 or n==960:face('U',-.6,.75,.73,.75 if n in (893,908) else 0,-.6)
    elif 934<=n<981:
        face('S',-.7,-.6,.1 if 969<=n<=975 else .79 if n==944 else 1,.65 if n in (944,975) else 0,1 if n<960 else -.5)
    elif 1037<=n<1096:face('F',-.9,-.05,.74,.8 if n==1068 else 0,-.45)
    elif 1182<=n<1282:
        face('F',-.83,0,.7,.5 if n in [1252,1281] else 0,-.5)
        face('U',.83,0,.71,.75 if n==1197 else 0,-.5)
    elif 1303<=n<1313:face('K',-.9,-.4,.85,0,-.6)
    elif 1330<=n<1369:
        face('F',.83 if n<1355 else -.88,0,.08 if n in [1337,1343] else .64,0,-.5)
        face('U',-.87,-.16,.06 if n in [1337,1343] else .8,.96 if n==1355 else 0,-.8)
    elif 1369<=n<1400 or 1433<=n<1465:face('K',.88 if n>=1433 else -.28,-.35,.84,0,-.5)
    elif 1505<=n<1525:face('K',-.81,-.4 if n==1505 else -.69,1 if n==1516 else .87,.25 if n==1516 else 0,-.5)
    elif 1584<=n<1674 or 1716<=n<1727:face('K',-.85,.65 if n in (1652,1659,1720) else -.48,.84,.55 if n in [1659,1673,1726] else 0,-.2)
    elif 1674<=n<1716 or 1761<=n<1821:face('P',.68,.22,.64 if n in (1778,1799) else .91,.68 if n in (1698,1715,1778,1813,1820) else 0,.95 if n>=1778 else .12)
    elif 1892<=n<=1930:face('K',-.67 if n<1929 else .4,-.23 if n<1929 else .98,.71 if n>=1929 else 1,0,.1 if n<1929 else .77)
    if n in [968,969]:
        x,y=(681,251) if n==968 else (752,259)
        marks.append(f'<g transform="translate({x} {y})"><path d="M-20 1L-14 -14 5 -19 20 -4 13 13 -7 17Z" fill="#637782" stroke="#1b3042" stroke-width="3"/><path d="M-15 -11L3 -12 12 -5 -5 1Z" fill="#c6d5d9"/><path d="M-110 -14L-28 -4M-78 3L-32 6" stroke="#445a64" stroke-width="2"/></g>')
    if n==1337:
        for actor,side,direction in [('F',1,1),('U',0,-1)]:
            x,y=db[actor]['hands'][side]
            marks.append(f'<g transform="translate({x} {y}) scale({direction} 1) rotate(-23)"><path d="M-28 -21L-9 -29Q3 -44 16 -36L26 -34Q43 -35 45 -22Q59 -16 53 -4L49 10 Q44 22 27 23L6 25L-19 20" fill="#f9f7f1" stroke="#193143" stroke-width="3.5"/><path d="M-6 -26Q21 -25 23 -16L13 -4L-2 -6M18 -34L23 -25M35 -32L36 -21M51 -13L35 -11 24 -14M45 2L22 4 14 -4M41 14L18 15" stroke="#193143" fill="none" stroke-width="2.7"/></g>')
    if 1030<=n<=1036 or 1120<=n<1182 or 1282<=n<1330 or 1369<=n<1400:
        roles='UF' if 1282<=n<1330 and not 1303<=n<1313 else 'U' if n<1037 else 'K'
        for role in roles:
            for x,y,z,size in db[role]['floor']:
                if 0<x<1600 and 0<y<894 and abs(z)<.042:
                    w=min(64,size*.34)
                    marks.append(f'<path d="M{x-w} {y} q{w*.75} -9 {w*2} -2 q{-w*.5} 12 {-w*2} 2" fill="#142838" opacity=".37"/>')
    return ''.join(marks)
