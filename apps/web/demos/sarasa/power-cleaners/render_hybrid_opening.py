"""Render the existing illustrated edit with shot-specific relief and camera anchors."""

import argparse
from bisect import bisect_right
from dataclasses import dataclass
from math import ceil, cos, exp, hypot, pi, sin
from pathlib import Path
import subprocess

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import render_team_opening as edit


@dataclass(frozen=True)
class Surface:
    outline: tuple
    depth: int


@dataclass(frozen=True)
class Layer:
    surfaces: tuple = ()
    glow: tuple = ()
    pins: tuple = ()
    twist: tuple = ()
    drift: float = 1.0


def oval(x, y, w, h, depth):
    return Surface((x-w, y-h, x+w, y+h), depth)


def poly(depth, *points):
    return Surface(points, depth)


# Source plate coordinates. Each row describes painted planes in order from back to front.
LAYERS = [
    Layer((poly(159, (0,.26),(.37,.23),(.82,.43),(1,1),(0,1)),
           oval(.53,.58,.34,.44,220), poly(248,(.68,.17),(1,.01),(1,1),(.72,1),(.60,.54))),
          (.27,.24,.31,.30), ((.66,.53,.10),), drift=.73),  # P1-01
    Layer((poly(119,(0,.59),(.4,.60),(.64,.62),(1,.54),(1,1),(0,1)),
           poly(218,(.27,0),(.66,0),(.71,.32),(.72,.60),(.77,1),(.29,1),(.34,.59),(.31,.41))),
          drift=.83),  # P1-02
    Layer((poly(117,(.41,.84),(.55,.65),(.88,.34),(1,.21),(1,.48),(.84,.59),(.75,.79),(.53,1)),
           poly(215,(.37,.07),(.44,0),(.50,.01),(.55,.095),(.65,0),(.76,0),(.80,.15),
                (.78,.29),(.74,.37),(.82,.51),(.87,.67),(.96,.81),(.96,.90),(.82,.87),
                (.77,.70),(.73,.55),(.64,.58),(.61,.74),(.49,.81),(.37,.81),(.39,.66),
                (.36,.61),(.25,.72),(.10,.82),(.07,.68),(.18,.58),(.25,.53),(.34,.46),
                (.29,.37),(.31,.27),(.26,.26),(.22,.31),(.16,.29),(.19,.20),(.29,.13)),
           oval(.493,.66,.125,.151,245),
           poly(242,(0,1),(.18,.88),(.30,.81),(.39,.86),(.59,.78),(.70,.71),(.77,.74),(.88,.84),(1,.95),(1,1))),
          (.16,.35,.24,.38), ((.845,.772,.095),(.72,.741,.075),(.489,.704,.058)), drift=1.30),  # P1-03
    Layer((poly(170,(.12,0),(.43,0),(.56,.23),(.53,.51),(.59,1),(0,1),(0,.31)),
           oval(.80,.77,.24,.30,219), oval(.56,.91,.20,.10,241)),
          (.57,.88,.12,.08), ((.52,.88,.10),)),  # P1-04
    Layer((oval(.51,.68,.44,.47,151),poly(223,(.50,.28),(.65,.27),(.72,.43),(.91,.34),(.94,.49),
          (.77,.57),(.71,.71),(.79,1),(.18,1),(.25,.67),(.36,.60),(.10,.45),(.12,.32),(.36,.44)),
          oval(.27,.81,.21,.23,241)), (.49,.36,.48,.42), drift=1.02),  # P1-05
    Layer((poly(105,(.70,.29),(1,.24),(1,1),(.70,1)),poly(221,(.34,0),(.72,0),(.77,.25),
          (.66,.50),(.73,1),(.18,1),(.24,.57),(.31,.37))), (.91,.30,.15,.13), drift=.78),  # P1-06
    Layer((poly(110,(.50,.77),(1,.29),(1,.56),(.55,.98)),
           poly(226,(.10,.14),(.30,.12),(.39,.29),(.58,.13),(.65,.17),(.61,.27),(.43,.48),
                (.49,.65),(.59,1),(.01,1),(0,.58),(.095,.41))),
          (.70,.17,.33,.23), ((.50,.21,.054),)),  # P1-07
    Layer((oval(.51,.50,.31,.58,207),
           poly(234,(.42,.70),(.62,.67),(.78,.76),(.94,.81),(1,1),(.37,1))),
          (.91,.87,.13,.16), ((.83,.87,.07),), drift=.87),  # P1-08
    Layer((poly(138,(0,.67),(.39,.48),(.81,.17),(1,0),(1,1),(0,1)),
           poly(232,(.48,.08),(.67,.07),(.76,.19),(.73,.33),(.84,.49),(.77,.73),(.73,.91),
                (.64,1),(.53,.91),(.49,.71),(.38,.47),(.39,.29))), (.66,.82,.22,.21),
          ((.63,.93,.062),)),  # P1-09
    Layer((poly(162,(0,0),(.26,0),(.22,.48),(.38,1),(0,1)),
           poly(225,(.44,0),(.70,0),(.75,.30),(.62,.53),(.77,.67),(.90,1),(.13,1),(.20,.42))),
          pins=((.19,.24,.071),), drift=.88),  # P2-01
    Layer((poly(110,(0,0),(1,0),(1,.41),(.56,.34),(0,.52)),oval(.41,.44,.34,.59,211),
           oval(.75,.73,.30,.25,248)), (.34,.23,.25,.13), ((.76,.66,.075),), drift=.91),  # P2-02
    Layer((oval(.10,.57,.15,.47,177),oval(.33,.56,.14,.40,190),oval(.70,.60,.16,.44,200),
           oval(.90,.65,.14,.40,171),oval(.52,.44,.18,.60,244)),
          (.55,.81,.36,.25), drift=1.17),  # P2-03
    Layer((poly(164,(0,.08),(.25,0),(.45,0),(.22,.25),(0,.40)),
           poly(222,(.38,0),(.67,0),(.71,.25),(.81,.46),(.85,.70),(.79,1),(.16,1),(.20,.60),(.31,.32))),
          (.50,.79,.38,.28), drift=1.15),  # P2-04
    Layer((oval(.53,.52,.33,.67,166),oval(.10,.56,.32,.36,238),oval(.87,.54,.30,.33,238)),
          (.51,.51,.49,.49), ((.34,.50,.08),(.67,.50,.08)), drift=.95),  # P2-05
    Layer((poly(153,(0,.11),(.34,.27),(1,.53),(1,.68),(.27,.40),(0,.23)),
           oval(.19,.75,.30,.32,238),oval(.63,.82,.31,.24,221),oval(.83,.19,.09,.16,158)),
          (.20,.74,.24,.31), drift=1.00),  # P2-06
    Layer((poly(213,(.14,.18),(.37,.06),(.56,.01),(.79,.01),(.84,.13),(.89,.15),(.93,.38),(.91,.65),
          (1,.94),(.69,1),(.53,.79),(.43,.81),(.37,1),(0,1),(.10,.63),(.25,.43)),
           poly(239,(0,.95),(.35,.91),(.61,.95),(.84,.88),(1,.89),(1,1),(0,1))),
          (.41,.95,.42,.16), drift=1.07),  # P2-07
    Layer((oval(.50,.3,.43,.27,130),
           poly(218,(0,.46),(.14,.37),(.32,.44),(.49,.34),(.65,.40),(.83,.43),(1,.32),(1,1),(0,1)),
           oval(.49,.79,.40,.18,243)), (.50,.18,.46,.25), drift=.88),  # P2-08
    Layer((oval(.50,.51,.52,.82,187),poly(235,(0,.76),(.21,.89),(.30,1),(0,1)),
           poly(235,(1,.68),(.79,.83),(.71,1),(1,1))),
          (.58,.53,.46,.48), twist=(.49,.515,.465), drift=.86),  # P2-09
    Layer((oval(.51,.47,.29,.62,219),oval(.12,.49,.20,.32,230),oval(.12,.83,.18,.22,217),oval(.91,.75,.18,.27,217)),
          drift=.82),  # P3-01
    Layer((poly(228,(.57,.14),(.63,.07),(.74,.09),(.81,0),(1,0),(.93,.30),(.84,.49),(.67,.67),
           (.54,.76),(.37,1),(.26,1),(.32,.70),(.20,.68),(.12,.56),(.24,.45),(.37,.42),(.48,.38)),
           poly(156,(0,.39),(.96,.02),(1,.06),(0,.41))),
          (.47,.50,.37,.45), ((.87,.08,.063),)),  # P3-02
    Layer((poly(154,(0,0),(.27,0),(.29,.64),(.33,1),(0,1)),oval(.64,.53,.34,.51,215),
           oval(.43,.85,.25,.18,236)), (.33,.79,.19,.12), drift=.84),  # P3-03
    Layer((oval(.45,.49,.43,.51,173),
           poly(228,(.46,.13),(.68,.1),(.83,.16),(.84,.31),(.64,.43),(.58,.62),(.42,.82),(.14,1),
                (0,.99),(.05,.81),(.21,.59),(.27,.44),(.40,.39))), (.48,.49,.47,.49), drift=1.17),  # P3-04
    Layer((poly(194,(.28,.21),(.39,0),(.76,0),(.91,.33),(1,.92),(.89,1),(.24,1),(.06,.68)),
           poly(241,(0,.43),(.28,.64),(.44,.88),(.49,1),(0,1))), (.64,.32,.26,.23), drift=1.25),  # P3-05
    Layer((poly(211,(.54,0),(1,0),(1,1),(.43,1),(.38,.85),(.53,.64),(.45,.27)),
          oval(.8,.71,.3,.41,221)), (.18,.23,.23,.30), drift=.82),  # P3-06
    Layer((oval(.85,.64,.19,.38,165),oval(.68,.63,.18,.44,178),oval(.48,.53,.18,.49,201),
           oval(.30,.41,.19,.66,234),oval(.12,.57,.13,.45,219)), (.63,.93,.48,.14), drift=1.20),  # P3-07
    Layer((oval(.27,.51,.30,.42,157),oval(.74,.49,.28,.45,159),oval(.49,.45,.16,.30,207),
           oval(.10,.76,.14,.30,237),oval(.88,.74,.17,.31,235)), (.50,.47,.43,.37), drift=1.06),  # P3-08
    Layer((poly(188,(0,.63),(.18,.51),(.31,.41),(.41,.37),(.47,.19),(.56,.21),(.65,.40),
           (.84,.51),(1,.62),(1,1),(0,1)), poly(232,(0,.96),(.22,.9),(.45,.92),(.64,.87),(1,.92),(1,1),(0,1))),
          (.51,.41,.33,.39), drift=.72),  # P3-09
]

OPEN_STARTS = [shot.start for shot in edit.OPEN]
ACTION_STARTS = [shot.start for shot in edit.ACTION]
ORANGE_START = 25.54
ORANGE_END = 26.56
ORANGE_ANCHOR = round((ORANGE_START+ORANGE_END)/2*edit.FPS)


def cue(t):
    if 4.55 <= t < edit.CARDS_END:
        span = (edit.CARDS_END-4.55)/len(edit.TITLES)
        i = min(len(edit.TITLES)-1, int((t-4.55)/span))
        first = 4.55+i*span
        split = first+.33*span
        return (first,split) if t < split else (split,first+span)
    starts = OPEN_STARTS if t < 4.55 else ACTION_STARTS
    i = bisect_right(starts,t)-1
    end = starts[i+1] if i+1 < len(starts) else (4.55 if t < 4.55 else edit.LENGTH)
    return starts[i],end


def mask(surfaces):
    matte = Image.new("L",edit.SIZE,76)
    d = ImageDraw.Draw(matte)
    for layer in surfaces:
        if isinstance(layer.outline[0],tuple):
            d.polygon([(round(x*edit.WIDTH),round(y*edit.HEIGHT)) for x,y in layer.outline],fill=layer.depth)
        else:
            x0,y0,x1,y1=layer.outline
            d.ellipse((round(x0*edit.WIDTH),round(y0*edit.HEIGHT),round(x1*edit.WIDTH),round(y1*edit.HEIGHT)),fill=layer.depth)
    return matte.filter(ImageFilter.GaussianBlur(radius=13))


class Relief:
    def __init__(self,index,plate):
        self.plate=plate
        self.config=LAYERS[index]
        self.coords=[]
        W,H=edit.SIZE
        steps_x,steps_y=30,17
        xs=[round(i*W/steps_x) for i in range(steps_x+1)]
        ys=[round(i*H/steps_y) for i in range(steps_y+1)]
        depth=mask(self.config.surfaces)
        self.cells=[]
        for j,y in enumerate(ys):
            for i,x in enumerate(xs):
                u,v=x/W,y/H
                z=depth.getpixel((min(x,W-1),min(y,H-1)))/255-.34
                edge=min(1.,u/.055,(1-u)/.055,v/.066,(1-v)/.066)
                stationary=1.
                for px,py,pr in self.config.pins:
                    stationary*=1-.96*exp(-((u-px)**2+(v-py)**2)/(pr*pr))
                spin_x=spin_y=0
                if self.config.twist:
                    px,py,r=self.config.twist
                    dx,dy=u-px,(v-py)*H/W
                    spin=max(0.,min(1.,(r-hypot(dx,dy))/(r*.15)))
                    spin_x=dy*spin*W
                    spin_y=-dx*spin*W
                # Coefficients in pixel space for translation, depth dolly and rotor twist.
                factor=stationary*edge
                self.coords.append((x,y,z*factor,(u-.5)*z*factor,(v-.48)*z*factor,
                                    spin_x*edge,spin_y*edge))
                if i < steps_x and j < steps_y:
                    a=j*(steps_x+1)+i
                    b=a+steps_x+1
                    self.cells.append(((x,y,xs[i+1],ys[j+1]),(a,b,b+1,a+1)))
        self.incandescence=None
        if self.config.glow:
            x,y,rx,ry=self.config.glow
            focus=Image.new("L",edit.SIZE)
            ImageDraw.Draw(focus).ellipse(((x-rx)*W,(y-ry)*H,(x+rx)*W,(y+ry)*H),fill=255)
            focus=focus.filter(ImageFilter.GaussianBlur(radius=52))
            luminous=plate.convert('L').point([round(max(0,(k-147)/108)**1.5*255) for k in range(256)])
            self.incandescence=ImageChops.multiply(focus,luminous)
            self.glow_source=Image.new('RGB',edit.SIZE, '#fff0d6')

    def frame(self,orbit,dolly,rotor,glow):
        if not orbit and not dolly and not rotor and not glow:
            return self.plate
        k=self.config.drift
        point=[
            (x+k*(orbit*z*27+dolly*dx*35)+rotor*spin_x,
             y+k*(orbit*z*13+dolly*dy*27)+rotor*spin_y)
            for x,y,z,dx,dy,spin_x,spin_y in self.coords
        ]
        grid=[(box,tuple(c for i in corners for c in point[i])) for box,corners in self.cells]
        image=self.plate.transform(edit.SIZE,Image.Transform.MESH,grid,Image.Resampling.BICUBIC)
        if glow > .01 and self.incandescence is not None:
            matte=self.incandescence.point([round(i*glow*.21) for i in range(256)])
            image.paste(self.glow_source,(0,0),matte)
        return image


class Reprojection:
    def __init__(self,plates):
        if len(plates)!=len(LAYERS):
            raise ValueError(f"{len(LAYERS)} plans colorés attendus, {len(plates)} reçus")
        self.reliefs=[Relief(i,p) for i,p in enumerate(plates)]
        self.index=0

    def __getitem__(self,i):
        t=self.index/edit.FPS
        start,stop=cue(t)
        anchor=round((start+stop)/2*edit.FPS)
        if self.index==anchor:
            return self.reliefs[i].plate
        half=0.5*(stop-start)
        relative=max(-1.,min(1.,(self.index-anchor)/edit.FPS/max(.15,half)))
        body=sin(relative*pi/2)
        ease=1-cos(relative*pi/2)
        accent=abs(body) * (.54 + .46*sin((t-start)*13+i))
        clockwise=-1 if i%3==0 else 1
        return self.reliefs[i].frame(clockwise*body, ease*.52, body*.12,accent)


def frame_at(plates,index):
    plates.index=index
    return edit.render_frame(plates,index/edit.FPS)


def verify_anchors(source,hybrid):
    cues=set(cue(i/edit.FPS) for i in range(edit.FPS*edit.LENGTH))
    for a,b in sorted(cues):
        mark=round((a+b)*edit.FPS/2)
        expected=edit.render_frame(source,mark/edit.FPS)
        aligned=frame_at(hybrid,mark)
        if ImageChops.difference(expected,aligned).getbbox() is not None:
            raise RuntimeError(f"Image d'ancrage différente à {mark/edit.FPS:.3f}s")
    return len(cues)


def encode(plates, music, output, start, stop):
    temp=output.with_name(f'.{output.stem}.partial.mp4')
    command=[
        'ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y',
        '-f','rawvideo','-pixel_format','rgb24','-video_size',f'{edit.WIDTH}x{edit.HEIGHT}',
        '-framerate',str(edit.FPS),'-i','pipe:0',
        '-ss',f'{start/edit.FPS:.8f}','-t',f'{(stop-start)/edit.FPS:.8f}','-i',str(music),
        '-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',
        '-c:a','aac','-b:a','256k','-movflags','+faststart',str(temp),
    ]
    try:
        with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
            for index in range(start,stop):
                if index%(10*edit.FPS)==0:
                    print(f'{index/edit.FPS:g} s',flush=True)
                encoder.stdin.write(frame_at(plates,index).tobytes())
            encoder.stdin.close()
            if encoder.wait()!=0:
                raise RuntimeError('Échec de l’encodage vidéo')
        temp.replace(output)
    finally:
        temp.unlink(missing_ok=True)


def save_pilot(source, plates, path):
    key=ORANGE_ANCHOR
    reference=edit.render_frame(source,key/edit.FPS)
    projected=frame_at(plates,key)
    following=frame_at(plates,key+8)
    width,height=640,360
    proof=Image.new('RGB',(width*2,height*2+73),'#172032')
    d=ImageDraw.Draw(proof)
    font=edit.font(23,True)
    cols=[
        (0,0,reference,f'V2 illustrée · {key/edit.FPS:.3f} s'),
        (1,0,projected,f'Hybride · {key/edit.FPS:.3f} s'),
        (1,1,following,f'Hybride en mouvement · {(key+8)/edit.FPS:.3f} s'),
        (0,1,edit.render_frame(source,(key+8)/edit.FPS),f'V2 illustrée · {(key+8)/edit.FPS:.3f} s'),
    ]
    for x,y,image,label in cols:
        top=y*(height+36)
        d.text((x*width+11,top+7),label,fill='#fff0cc',font=font)
        proof.paste(image.resize((width,height),Image.Resampling.LANCZOS),(x*width,top+35))
    proof.save(path,quality=95)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('assets',type=Path)
    parser.add_argument('music',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--pilot',action='store_true')
    parser.add_argument('--proof',type=Path)
    args=parser.parse_args()
    source=edit.load_plates([args.assets/f'planches-{i}.png' for i in (1,2,3)])
    hybrid=Reprojection(source)
    if args.pilot:
        start,stop=(ceil(x*edit.FPS) for x in (ORANGE_START,ORANGE_END))
        if args.proof:
            save_pilot(source,hybrid,args.proof)
        anchor=frame_at(hybrid,ORANGE_ANCHOR)
        assert ImageChops.difference(edit.render_frame(source,ORANGE_ANCHOR/edit.FPS),anchor).getbbox() is None
        print(f'Ancrage vérifié à {ORANGE_ANCHOR/edit.FPS:.3f} s',flush=True)
    else:
        start,stop=0,edit.FPS*edit.LENGTH
        print(f'{verify_anchors(source,hybrid)} images d’ancrage identiques avant encodage',flush=True)
    encode(hybrid,args.music,args.output,start,stop)


if __name__=='__main__':
    main()
