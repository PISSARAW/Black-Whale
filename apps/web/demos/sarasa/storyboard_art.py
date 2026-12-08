"""Draw the new, original storyboard plates for the Kana volume 38 animatic."""
from functools import lru_cache
import math
import random

from PIL import Image, ImageDraw, ImageFont

SIZE = (1280, 720)
INK = "#272a31"
SKIN = "#e7ccb0"


def polygon(draw, points, color):
    draw.polygon(points, fill=color, outline=INK, width=2)


@lru_cache(maxsize=3)
def paper(mood):
    top, bottom = {
        "stage": ((47, 43, 48), (103, 70, 61)),
        "woods": ((60, 69, 66), (128, 128, 101)),
        "block": ((116, 101, 82), (154, 130, 102)),
    }[mood]
    im = Image.new("RGB", SIZE)
    draw = ImageDraw.Draw(im)
    for y in range(SIZE[1]):
        t = y / SIZE[1]
        draw.line((0, y, SIZE[0], y), fill=tuple(round(a + (b-a)*t) for a, b in zip(top, bottom)))
    return im


def hall(draw, view):
    draw.rectangle((0, 0, 1280, 470), fill="#a38a73")
    draw.rectangle((0, 470, 1280, 720), fill="#705847")
    if view == "audience":
        for k, y in enumerate((119, 234, 350, 457, 557, 647)):
            seat_row(draw, (y, 27 + k * 5, 16 + k * 5), k)
        return
    for x in range(10, 1280, 35):
        draw.line((x, 0, x, 477), fill="#8b7361", width=2)
    for y in (70, 446, 473, 512):
        draw.line((0, y, 1280, y), fill="#655248", width=5)
    for x in range(-600, 1900, 165):
        draw.line((640+(x-640)*.43, 515, x, 720), fill="#8e735a", width=2)
    for x in (94, 1160):
        draw.rectangle((x, 140, x+32, 180), fill="#4d4541", outline=INK, width=2)


def seat_row(draw, spec, seed):
    y, width, height = spec
    rng = random.Random(396 + seed)
    draw.rectangle((0, y, 1280, y+height*2), fill="#61564f")
    for x in range(-width, 1280+width, width + 10):
        tx = x + rng.randrange(0, 14)
        top = y - rng.randrange(6, max(8, height))
        color = rng.choice(("#806c63", "#a38a73", "#c5a587", "#635856"))
        draw.ellipse((tx, top, tx+width*.73, top+height*1.5), fill=color, outline="#4b4140", width=2)
    draw.line((0, y+height*1.15, 1280, y+height*1.15), fill="#322f34", width=4)


def woods(draw):
    rng = random.Random(122)
    polygon(draw, [(0, 399), (540, 366), (690, 366), (1280, 419), (1280, 720), (0, 720)], "#8c8868")
    for i in range(43):
        x, y = rng.randrange(1280), rng.randrange(395, 720)
        draw.line((x, y, x + rng.randrange(8, 39), y-3), fill="#6c6d57", width=2)
    for i in range(43):
        x = rng.randrange(1280)
        if 470 < x < 820 and i > 15:
            continue
        w, low = rng.randrange(6, 34), rng.randrange(397, 671)
        col = rng.choice(("#54564e", "#616055", "#77745e", "#6e6f61"))
        draw.polygon(((x-12, 0), (x+w, 0), (x+w+11, low), (x+4, low+7)), fill=col)
        draw.line((x-8, 0, x+5, low), fill="#404941", width=2)


def block(draw, inside):
    polygon(draw, [(0, 480), (520, 378), (750, 378), (1280, 483), (1280, 720), (0, 720)], "#9a866f")
    if inside:
        for x in (75, 414, 870, 1150):
            draw.rectangle((x, 73, x+158, 448), fill="#6d6154", outline=INK, width=4)
        draw.rectangle((110, 108, 225, 309), outline="#c9ae89", width=5)
        draw.rectangle((923, 116, 1030, 296), outline="#c9ae89", width=5)
        polygon(draw, [(390, 475), (875, 475), (1110, 686), (190, 686)], "#776955")
        return
    for side in (-1, 1):
        for index in range(4):
            x = 640 + side * (129 + index * 124)
            y = 299 - index * 47
            w = 88 + index * 45
            polygon(draw, [(x-w/2, y+28), (x+w/2, y+28), (x+w/2, y+237), (x-w/2, y+249)], "#90785c")
            polygon(draw, [(x-w*.72, y+40), (x-w*.52, y-18), (x+w*.48, y-8), (x+w*.64, y+33)], "#5b5149")
            for n in range(7):
                xx = x-w*.4 + n*w*.13
                draw.line((xx, y+44, xx, y+224), fill="#6e5c4d", width=2)


def projection(draw, mood):
    draw.rectangle((351, 82, 929, 396), fill="#d2c4a5", outline="#433d3b", width=6)
    if mood == "off":
        return
    for k in range(5):
        draw.arc((372+k*21, 100+k*9, 900-k*21, 545-k*11), 193, 344, fill=("#b57f60", "#c08e6b", "#aa9c67")[k%3], width=6)
    if mood.startswith("monster"):
        polygon(draw, [(515, 181), (763, 160), (821, 297), (725, 353), (528, 326), (478, 242)], "#756b64")
        for x, y in ((540, 224), (691, 219), (641, 194)):
            draw.ellipse((x-15, y-12, x+15, y+12), fill="#eadac2", outline=INK, width=3)
            draw.ellipse((x-6, y-6, x+6, y+6), fill=INK)
        draw.arc((560, 219, 748, 315), 5, 170, fill="#291f25", width=12)
        lift = 20 if mood == "monster-move" else 0
        for x in (512, 730):
            draw.rectangle((x, 249-lift, x+32, 306-lift), fill="#685456", outline=INK, width=3)
        return
    for n, col in enumerate(("#a6584c", "#b8824f", "#baa66b", "#638071", "#587486", "#6b5c7e", "#a66879")):
        x = 414 + n * 72
        y = 222 + (n % 2)*30
        polygon(draw, [(x-17, y-26), (x+17, y-26), (x+21, y+34), (x-21, y+34)], col)
        draw.ellipse((x-16, y-61, x+16, y-29), fill=col, outline=INK, width=2)
        draw.line((x-11, y-48, x+11, y-48), fill=INK, width=4)
        draw.line((x-17, y+18, x-25, y+61), fill=INK, width=4)
        draw.line((x+17, y+18, x+26, y+60), fill=INK, width=4)
        rise = -39 if mood == "final" else 6 - n%3*13
        draw.line((x+13, y-19, x+32, y+rise), fill=col, width=10)


# Palette choices are staging. Silhouettes, clothes and props use the observed pages.
CAST = {
    "K": ("#302e37", "#d9c8a9", "page", 1.0),
    "S": ("#69534b", "#ca9b75", "bunches", .89),
    "U": ("#bfb196", "#574a47", "spikes", 1.38),
    "Sh": ("#8d775c", "#baac80", "bow", .96),
    "P": ("#aaa080", "#cec7a6", "crop", 1.08),
    "M": ("#837161", "#aa9080", "ponytail", .97),
    "Ph": ("#7b6959", "#877d60", "cap", 1.03),
    "F": ("#3a353a", "#a59981", "crop", 1.27),
    "Fe": ("#34333a", "#706d64", "spikes", .96),
    "N": ("#51484a", "#a39177", "page", 1.12),
    "L": ("#c2af8d", "#927658", "cleric", 1.31),
    "D": ("#b7a08a", "#988879", "ponytail", 1.17),
    "Extra": ("#666057", "#a2907b", "crop", 1.0),
}


def hair(draw, spec):
    x, y, u, color, kind = spec
    if kind == "spikes":
        pts = [(x+math.cos(a)*u*(1+.25*(i%2)), y+math.sin(a)*u*1.03*(1+.23*(i%2)))
               for i, a in enumerate([math.pi + i*math.pi/14 for i in range(15)])]
        polygon(draw, [(x+u,y+.16*u), *pts[::-1], (x-u,y+.19*u)], color)
    elif kind in ("bunches", "ponytail"):
        for dx in ((-1, 1) if kind == "bunches" else (1,)):
            draw.ellipse((x+(dx*.9-.47)*u, y-.34*u, x+(dx*.9+.47)*u, y+1.24*u),
                         fill=color, outline=INK, width=2)
        draw.ellipse((x-u, y-u, x+u, y+.21*u), fill=color, outline=INK, width=2)
    elif kind in ("cap", "cleric"):
        draw.rounded_rectangle((x-u, y-u, x+u, y-.02*u), radius=max(3, u*.26), fill=color, outline=INK, width=2)
        for pos in (-.6, -.2, .22, .62):
            draw.line((x+pos*u, y-.9*u, x+pos*u, y-.12*u), fill="#5c504a", width=1)
    else:
        draw.ellipse((x-u, y-1.11*u, x+u, y+.17*u), fill=color, outline=INK, width=2)
        if kind == "bow":
            polygon(draw, [(x-.15*u,y-u),(x-.81*u,y-1.52*u),(x-.72*u,y-.65*u)], "#ccb68d")
            polygon(draw, [(x+.12*u,y-u),(x+.65*u,y-1.51*u),(x+.71*u,y-.76*u)], "#ccb68d")


def character(draw, spec):
    name, x, ground, scale, facing, pose, mouth = spec
    hc, cloth, haircut, build = CAST[name]
    h = scale*build
    u = h*.165
    y = ground-h*.83
    if pose == "bow":
        y += h*.23
        x += h*.13
    dirn = -1 if facing == "left" else 1
    skin = "#dcbb9d" if name in ("U", "D", "F") else SKIN
    bw = h*(.21 if name != "U" else .28)
    if facing == "back":
        skin = "#bda38e"
    torso = [(x-bw,ground-h*.62),(x+bw,ground-h*.62),(x+bw*.71,ground-h*.30),(x-bw*.71,ground-h*.30)]
    for sign in (-1,1):
        a,b = x+sign*bw*.4, x+sign*bw*.54
        draw.line((a,ground-h*.24,b,ground-h*.045), fill=INK, width=max(3,round(h*.105)))
        draw.line((a,ground-h*.24,b,ground-h*.048), fill=skin, width=max(2,round(h*.079)))
        draw.ellipse((b-h*.07,ground-h*.062,b+h*.075,ground), fill="#4a4140", outline=INK, width=2)
    polygon(draw, [(x-bw*.76,ground-h*.38),(x+bw*.76,ground-h*.38),(x+bw*.80,ground-h*.19),
                   (x+bw*.10,ground-h*.22),(x,ground-h*.27),(x-bw*.12,ground-h*.22),
                   (x-bw*.80,ground-h*.19)], cloth)
    if name in ("S","Sh","D"):
        polygon(draw, [(x-bw*.65,ground-h*.48),(x+bw*.65,ground-h*.48),(x+bw,ground-h*.15),
                       (x-bw,ground-h*.15)], cloth)
    polygon(draw, torso, cloth)
    if name in ("K", "L") and facing != "back":
        draw.line((x,ground-h*.56,x,ground-h*.33), fill="#927e69", width=2)
    arms(draw, (name,x,ground,h,bw,dirn,skin,pose))
    draw.ellipse((x-u, y-u*.98, x+u, y+u*1.11), fill=hc, outline=INK, width=2)
    if facing != "back":
        draw.ellipse((x-u*.86, y-u*.49, x+u*.86, y+u*1.11), fill=skin, outline=INK, width=2)
    hair(draw,(x,y,u,hc,haircut))
    if name == "K" and facing != "back":
        for side in (-1,1):
            polygon(draw, [(x+side*u*.04,y-u*.95),(x+side*u*.34,y-u*.52),
                          (x+side*u*.86,y+u*.45),(x+side*u,y-u*.15)], hc)
    if facing != "back":
        face(draw,(x,y,u,dirn,facing,pose,mouth))


def arms(draw, spec):
    name,x,ground,h,bw,dirn,skin,pose = spec
    for sign in (-1,1):
        armx, shoulder = x+sign*bw*.91, ground-h*.59
        elbow = (armx+sign*h*.048, ground-h*.43)
        hand = (armx+sign*h*.052, ground-h*.32)
        if pose == "cross":
            hand = (x-sign*bw*.66, ground-h*.435)
        if pose == "grip" and sign == 1:
            hand = (x+bw*.79, ground-h*.28)
        if pose in ("point","hand","key") and sign == dirn:
            elbow = (armx+dirn*h*.14, ground-h*.47)
            hand = (armx+dirn*h*.37, ground-h*(.54 if pose == "point" else .45))
        if pose == "open":
            hand = (armx+sign*h*.30, ground-h*.49)
        if pose in ("mic","count","grip","bow","monster") and sign == -1:
            elbow = (armx-sign*h*.07, ground-h*.51)
            hand = (x-h*.047, ground-h*.685)
        if pose in ("raise","count","monster") and sign == 1:
            elbow = (x+bw+h*.16, ground-h*.74)
            hand = (x+bw+h*.21, ground-h*(.99 if pose != "monster" else .84))
        points = [(armx,shoulder),elbow,hand]
        draw.line(points, fill=INK, width=max(4,round(h*.084)), joint="curve")
        draw.line(points, fill=skin, width=max(2,round(h*.060)), joint="curve")
        if pose == "count" and sign == 1:
            for n in (-1,0,1):
                draw.line((hand[0]+n*h*.020,hand[1],hand[0]+n*h*.031,hand[1]-h*.082),
                          fill=skin,width=max(2,round(h*.011)))
        if pose in ("mic","count","grip","bow","monster") and sign == -1:
            mic(draw, (hand[0],hand[1]-h*.075,h*.11))


def face(draw, spec):
    x,y,u,dirn,facing,pose,mouth = spec
    offset = dirn*u*.13 if facing != "front" else 0
    for shift in (-.43,.43):
        dx=x+offset+shift*u
        if facing != "front" and shift*dirn > 0:
            continue
        draw.ellipse((dx-u*.115,y+u*.11,dx+u*.115,y+u*.275), fill=INK)
        if pose == "monster":
            draw.line((dx-u*.19,y+u*.01,dx+u*.17,y+u*.11),fill=INK,width=3)
    if mouth:
        draw.ellipse((x+offset-u*.22,y+u*.52,x+offset+u*.22,y+u*(.96 if pose=="monster" else .82)),fill="#543f3d")
    else:
        draw.arc((x+offset-u*.27,y+u*.49,x+offset+u*.27,y+u*.79), 4, 176, fill=INK,width=2)


def mic(draw, spec):
    x,y,u = spec
    draw.rounded_rectangle((x-u*.13,y,x+u*.13,y+u*.96), radius=max(2,u*.07), fill="#534d53", outline=INK, width=2)
    draw.ellipse((x-u*.22,y-u*.12,x+u*.22,y+u*.28),fill="#958d84",outline=INK,width=2)


@lru_cache(maxsize=1)
def grain():
    rng = random.Random(2108)
    texture = Image.new("L", (320,180))
    texture.putdata([rng.randrange(80,179) for _ in range(320*180)])
    return texture.resize(SIZE, Image.Resampling.BILINEAR).convert("RGB")


def finish(image):
    return Image.blend(image, grain(), .055)
