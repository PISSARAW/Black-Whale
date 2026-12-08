"""Original backgrounds and props for the Meteor City portion of chapter 395."""
from functools import lru_cache
import random

from PIL import Image, ImageDraw, ImageFont

from storyboard_art import INK, SIZE, block, paper, polygon


@lru_cache(maxsize=3)
def font(size):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia.ttf", size)


def ridges(draw, seed):
    randomizer = random.Random(seed)
    for index, (height, color) in enumerate(((205, "#a29b8f"), (280, "#85786b"), (347, "#746b60"))):
        points = [(x, height + randomizer.randrange(-92, 48)) for x in range(-40, 1341, 38)]
        draw.polygon([*points, (1340, 504), (-40, 504)], fill=color)
        for x, y in points:
            draw.line((x, y + 3, x + 24, y + 59 - 4*index), fill="#a19889", width=1)


def debris(draw, seed):
    rng = random.Random(seed)
    colors = ("#7b7467", "#877e6c", "#958a75", "#594f48", "#ada087", "#6f756a", "#947258")
    for x, y, width, tall in ((-75, 468, 492, 200), (1280, 455, 446, 190),
                              (132, 701, 301, 146), (1235, 703, 385, 180)):
        outline = [(x-width, 730)] + [(x + d, y - int(tall*(1-abs(d)/width)) + rng.randint(-40,31))
                                      for d in range(-width,width+1,19)] + [(x+width,730)]
        polygon(draw, outline, "#6f695e")
        for _ in range(430):
            offset = rng.randrange(-width, width)
            crest = y - tall*(1-abs(offset)/width)
            yy = rng.randrange(int(crest)+7,723)
            xx = x+offset
            w, h = rng.randrange(3,30), rng.randrange(3,18)
            draw.polygon([(xx,yy),(xx+w,yy-h),(xx+w+3,yy+2),(xx+4,yy+h//3)],
                         fill=rng.choice(colors), outline="#514d46")
    for _ in range(260):
        x,y = rng.randrange(1280),rng.randrange(380,720)
        draw.line((x,y,x+rng.randrange(2,15),y-1),fill=rng.choice(("#b9a98e","#706658")),width=1)


def dump(draw):
    draw.rectangle((0,0,1280,395),fill="#c9b9a0")
    ridges(draw, 539)
    polygon(draw, [(0,357),(1280,357),(1280,720),(0,720)], "#aa967c")
    polygon(draw, [(472,720),(672,372),(743,369),(1043,720)], "#bea887")
    debris(draw, 395)


def church(draw):
    draw.rectangle((0,0,1280,460),fill="#c6b7a0")
    ridges(draw, 102)
    draw.rectangle((0,468,1280,720),fill="#8d8a71")
    polygon(draw, [(415,720),(579,475),(727,475),(965,720)], "#ac967c")
    for x,y,w,h in ((328,252,116,232),(447,198,103,283),(538,237,212,254),
                    (742,159,153,328),(892,265,90,221)):
        draw.rectangle((x,y,x+w,y+h),fill="#a58970",outline=INK,width=3)
        if w in (212,153):
            draw.ellipse((x-3,y-78,x+w+3,y+21),fill="#8e755f",outline=INK,width=3)
        else:
            polygon(draw,[(x-11,y+2),(x+w/2,y-108),(x+w+11,y+2)],"#7e6961")
        for step in (0,1,2):
            xx = x+w*(.23+.24*step)
            draw.rounded_rectangle((xx-7,y+76,xx+7,y+127),radius=6,fill="#625754")
    draw.rounded_rectangle((604,357,697,488),radius=38,fill="#5d514c",outline=INK,width=4)


def graves(draw):
    draw.rectangle((0,390,1280,720),fill="#8b806d")
    rng = random.Random(102)
    for index in range(8):
        x = 89 + index*161 + rng.randrange(-24,17)
        y = 463 + rng.randrange(10,195)
        draw.ellipse((x-35,y-4,x+71,y+20),fill="#736b5b")
        draw.line((x,y-83,x,y+5),fill="#504e47",width=15)
        draw.line((x-26,y-54,x+29,y-54),fill="#504e47",width=15)
        draw.line((x-3,y-84,x-3,y),fill="#b1a08a",width=5)
        draw.line((x-27,y-57,x+23,y-57),fill="#b1a08a",width=5)


def church_inside(draw, mode):
    draw.rectangle((0,0,1280,459),fill="#b39a79")
    polygon(draw,[(0,720),(0,364),(504,270),(782,270),(1280,368),(1280,720)],"#a68c70")
    for x in range(-330,1710,145):
        draw.line((x,720,640+(x-640)*.37,352),fill="#786550",width=2)
    for x in (93,293,936,1136):
        draw.rounded_rectangle((x,42,x+95,315),radius=44,fill="#7d7267",outline=INK,width=4)
        draw.line((x+47,78,x+47,315),fill="#b5a48a",width=3)
    if mode == "hall":
        draw.rounded_rectangle((465,90,812,400),radius=130,fill="#98846e",outline=INK,width=4)
        draw.rectangle((577,300,704,362),fill="#80705e",outline=INK,width=3)
        for x in (251,805):
            for y in range(386,627,54):
                draw.rectangle((x,y,x+178,y+27),fill="#68574d",outline=INK,width=2)
    if mode == "door":
        draw.rounded_rectangle((581,77,809,528),radius=36,fill="#7d6a5a",outline=INK,width=5)
        draw.polygon(((582,87),(667,118),(667,473),(582,523)),fill="#a78b6e",outline=INK,width=4)


def cassette(draw, spec):
    x,y,scale,label=spec
    w,h=scale,scale*.54
    draw.rounded_rectangle((x-w/2,y-h/2,x+w/2,y+h/2),radius=max(3,scale*.05),
                           fill="#3c383c",outline="#211f22",width=max(2,int(scale*.02)))
    draw.rectangle((x-w*.36,y-h*.28,x+w*.36,y+h*.06),fill="#827363")
    for dx in (-.24,.24):
        r=scale*.075
        at=x+dx*w
        draw.ellipse((at-r,y-r,at+r,y+r),fill="#d6bf9e",outline=INK,width=2)
        draw.ellipse((at-r/3,y-r/3,at+r/3,y+r/3),fill=INK)
    draw.rectangle((x-w*.34,y+h*.18,x+w*.34,y+h*.38),fill="#c3a96f" if label else "#96836f")
    if label and scale>=125:
        draw.text((x,y+h*.28),label,font=font(max(10,int(scale*.056))),fill=INK,anchor="mm")


def tv(draw, screen):
    draw.rectangle((830,391,1125,588),fill="#836955",outline=INK,width=4)
    draw.rounded_rectangle((815,166,1142,395),radius=27,fill="#514d4d",outline=INK,width=5)
    draw.rounded_rectangle((840,188,1096,356),radius=20,fill="#94948a" if screen=="static" else "#c1b6a0",outline=INK,width=4)
    draw.rectangle((865,419,1091,461),fill="#5b5151",outline=INK,width=3)
    draw.rectangle((916,430,1059,445),fill="#262630")
    if screen=="static":
        for i in range(17):
            draw.line((848,206+8*i,1083,209+8*i),fill="#c9c4a8" if i%3==0 else "#757978",width=2)
    if screen=="rangers":
        for i, color in enumerate(("#a6584c","#b8824f","#baa66b","#638071","#587486","#6b5c7e","#a66879")):
            x,y=869+i*31,278+(i%2)*13
            draw.ellipse((x-8,y-48,x+8,y-31),fill=color,outline=INK,width=1)
            polygon(draw,[(x-10,y-29),(x+10,y-29),(x+10,y+8),(x-10,y+8)],color)
            draw.line((x-4,y-42,x+4,y-42),fill=INK,width=2)
            draw.line((x-8,y-21,x-11,y-6),fill=color,width=5)


def bike(draw, at):
    x,y,scale=at
    for px in (x-scale*.62,x+scale*.67):
        r=scale*.27
        draw.ellipse((px-r,y-r,px+r,y+r),fill="#383638",outline=INK,width=4)
        draw.ellipse((px-r*.52,y-r*.52,px+r*.52,y+r*.52),fill="#9a8b7b",outline=INK,width=2)
    polygon(draw,[(x-scale*.59,y-scale*.1),(x-scale*.39,y-scale*.48),(x+scale*.49,y-scale*.42),
                  (x+scale*.65,y-scale*.04),(x+scale*.28,y+scale*.02)],"#90644f")
    draw.line((x+scale*.68,y,x+scale*.37,y-scale*.73,x+scale*.61,y-scale*.77),fill="#554c48",width=6)
    draw.line((x-scale*.55,y-scale*.42,x+scale*.16,y-scale*.45),fill="#423b3d",width=10)


def van(draw, spec):
    x,y,w,opened=spec
    h=w*.49
    corn=x+w*.99
    polygon(draw,[(x,y),(x+w*.05,y-h*.54),(x+w*.24,y-h),(x+w*.88,y-h),
                  (corn,y-h*.69),(corn,y)],"#424349")
    draw.rounded_rectangle((x+w*.27,y-h*.90,x+w*.89,y-h*.52),radius=9,fill="#77807d",outline=INK,width=3)
    if opened:
        draw.rectangle((x+w*.42,y-h*.96,x+w*.85,y-h*.04),fill="#232429",outline=INK,width=3)
        for bx, by, sz in ((.51,.19,.08),(.68,.27,.078),(.76,.19,.072)):
            draw.ellipse((x+w*(bx-sz/2),y-h*(by+.38),x+w*(bx+sz/2),y-h*(by+.23)),fill="#a49b88")
            draw.ellipse((x+w*(bx-sz/2),y-h*(by+.24),x+w*(bx+sz*.62),y-h*(by-.08)),fill="#817a6e")
    for dx in (.18,.82):
        cx=x+w*dx
        r=w*.092
        draw.ellipse((cx-r,y-r,cx+r,y+r),fill="#2c2d31",outline=INK,width=3)
        draw.ellipse((cx-r*.52,y-r*.52,cx+r*.52,y+r*.52),fill="#817b72")


@lru_cache(maxsize=8)
def background(key):
    im = paper("block").copy()
    draw = ImageDraw.Draw(im)
    if key=="dump":
        dump(draw)
    elif key=="church":
        church(draw)
    elif key=="graves":
        church(draw)
        graves(draw)
    elif key=="street":
        block(draw, inside=False)
    else:
        church_inside(draw,key)
    return im
