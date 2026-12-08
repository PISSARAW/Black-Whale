"""Alternative compositions of the original performance, at the new edit points."""

import math
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

# Subject in the original picture, magnification, foreground and pan in normalized coordinates.
# Coordinates exclude the letterbox.
REFRAMES = {
    6: (.49,.57,1.35,'profiles',-.025), 8: (.51,.54,1.07,'screen',.028),
    11: (.46,.62,1.31,'tread',-.021), 12: (.57,.47,1.11,'heads',.044),
    13: (.48,.49,1.24,'seats',.029), 14: (.53,.58,1.28,'seats',-.024),
    15: (.42,.63,1.06,'tread',-.036), 16: (.49,.64,1.24,'',.028),
    17: (.49,.64,1.18,'dust',.009), 18: (.36,.70,1.36,'tread',-.019),
    21: (.56,.74,1.46,'',.034), 27: (.51,.68,1.20,'',.029),
    28: (.52,.62,1.04,'profiles',-.021), 29: (.50,.66,1.06,'tread',-.035),
    30: (.35,.42,1.40,'',.014), 31: (.47,.66,1.20,'glass',.018),
    32: (.49,.71,1.43,'',-.055), 33: (.55,.58,1.17,'door',.049),
    35: (.40,.56,1.27,'rails',.018), 36: (.40,.71,1.19,'',.033),
    40: (.53,.58,1.11,'door',.037), 43: (.55,.65,1.27,'heads',-.037),
    47: (.55,.50,1.19,'seats',-.041), 50: (.63,.54,1.18,'post',.043),
    51: (.47,.49,1.14,'profiles',.054), 52: (.56,.63,1.25,'panel',-.047),
    54: (.52,.57,1.13,'rails',-.025), 57: (.49,.58,1.17,'profiles',.042),
    58: (.63,.48,1.33,'heads',-.022), 59: (.52,.59,1.19,'',.043),
    61: (.57,.66,1.14,'balcony',-.038), 62: (.59,.51,1.16,'rails',.048),
    64: (.53,.69,1.27,'tread',-.029), 67: (.44,.62,1.18,'post',.044),
    68: (.59,.51,1.24,'door',-.029), 70: (.53,.63,1.07,'heads',.050),
    71: (.70,.54,1.35,'profiles',-.019), 72: (.50,.56,1.12,'seats',.048),
    74: (.66,.68,1.16,'tread',.034), 77: (.49,.62,1.17,'post',-.034),
    78: (.58,.71,1.21,'',-.045),
    82: (.37,.60,1.30,'',.041), 84: (.48,.52,1.14,'heads',-.048),
    91: (.45,.52,1.16,'rails',-.043), 94: (.50,.62,1.12,'balcony',.032),
    96: (.54,.45,1.28,'',-.048), 97: (.53,.61,1.33,'',.027),
    98: (.51,.60,1.12,'monitor',.032), 100: (.48,.58,1.12,'panel',.033),
    101: (.51,.51,1.16,'doublepost',.029), 103: (.54,.48,1.17,'seats',-.022),
    104: (.51,.58,1.46,'',.031), 105: (.37,.69,1.34,'tread',.047),
    107: (.49,.59,1.19,'doublepost',-.048), 109: (.45,.72,1.35,'',.041),
    110: (.58,.48,1.15,'seats',.042), 112: (.51,.45,1.15,'rails',.023),
    113: (.52,.54,1.18,'lamp',-.024), 115: (.49,.47,1.42,'',.036),
    116: (.50,.47,1.14,'door',-.038), 117: (.55,.47,1.23,'profiles',.046),
    118: (.44,.72,1.35,'heads',-.024),
}

SIZE = (1280, 720)
BARS = 32
FONT = '/System/Library/Fonts/Supplemental/Arial.ttf'
CROP_SIZE = SIZE[0], SIZE[1] - BARS * 2
BLACK = (5, 5, 6)
SOURCE_OFFSETS = {100: -35, 110: 67}
THIN = (83, 82, 86, 255)
STEEL = (58, 57, 61, 255)
SHADE = (31, 30, 34, 255)
PLY = (58, 52, 57, 255)
FINE = (108, 106, 105, 191)


def source_frame(row):
    return row['decor'] + SOURCE_OFFSETS.get(row['number'], 0)


def eased(progress):
    return progress * progress * (3 - 2 * progress)


def crop(image, recipe, t):
    cx, cy, zoom, _, shift = recipe
    width, height = CROP_SIZE
    # The midpoint is authored against the picture. The drift stays inside that picture.
    fraction = 1 / (zoom + .024 * math.sin(t * 2.4))
    dx = min(max(cx + shift * (t - .5), .5 * fraction), 1 - .5 * fraction)
    dy = min(max(cy - abs(shift) * .27 * t, .5 * fraction), 1 - .5 * fraction)
    left, top = (dx - fraction / 2) * width, BARS + (dy - fraction / 2) * height
    size = (left, top, left + fraction * width, top + fraction * height)
    return image.resize(CROP_SIZE, Image.Resampling.BICUBIC, box=size)


def edges(draw, mode, t):
    x = int(79 + 37 * t)
    skew = int(34 - 16 * t)
    if mode in ('screen', 'door', 'panel', 'post', 'doublepost'):
        left = x + (63 if mode == 'panel' else 0)
        draw.polygon([(0,0),(left,0),(left-skew,656),(0,656)], fill=SHADE)
        draw.line([(left-7,0),(left-skew-7,656)], fill=THIN, width=9)
        if mode in ('door', 'doublepost', 'screen'):
            right = 1235 - x // 2
            draw.polygon([(right,0),(1280,0),(1280,656),(right-47,656)], fill=STEEL)
            draw.line([(right+2,0),(right-45,656)], width=5, fill=THIN)
    if mode == 'screen':
        draw.polygon([(0,0),(1280,0),(1280,54),(0,82)], fill=SHADE)
        draw.line([(0,84),(1280,55)], width=5, fill=THIN)
    if mode == 'glass':
        draw.polygon([(28,0),(178,0),(420,656),(174,656)], fill=(177,175,171,38))
        draw.polygon([(28,0),(41,0),(195,656),(173,656)], fill=(155,153,150,73))


def horizontal(draw, mode, t):
    n = int(14 * t)
    if mode in ('balcony', 'lamp'):
        thickness = 45 + n if mode == 'lamp' else 78 + n
        draw.polygon([(0,0),(1280,0),(1280,thickness),(0,thickness+43)], fill=SHADE)
        draw.line([(0,thickness+44),(1280,thickness)], fill=THIN, width=7)
        if mode == 'lamp':
            draw.rounded_rectangle((627,22,1050,63), radius=10, fill=(182,180,173,255), outline=(122,120,121,255), width=5)
    if mode in ('rails', 'tread', 'balcony'):
        y = 594 if mode == 'rails' else 625
        draw.polygon([(0,y+n),(1280,y-22+n),(1280,656),(0,656)], fill=STEEL)
        draw.line([(0,y+n),(1280,y-22+n)], fill=THIN, width=5)
        if mode == 'rails':
            for x in (190, 1128):
                draw.polygon([(x,y-9),(x+15,y-9),(x+20,656),(x+4,656)], fill=SHADE)


def spectators(draw, mode, t):
    if mode not in ('profiles', 'heads', 'seats'):
        return
    for side, position in enumerate((int(70 + t * 29), int(1219 + t * 46))):
        if mode == 'heads':
            y = 550
        elif mode == 'profiles':
            y = 351 + side * 43
        else:
            y = 519 - side * 32
        if mode == 'seats':
            draw.rounded_rectangle((position-111,y-44,position+109,713), radius=32, fill=PLY)
            draw.line([(position-103,y+5),(position-105,654)], fill=THIN, width=6)
            continue
        draw.ellipse((position-85,y-111,position+80,y+55), fill=SHADE)
        draw.polygon([(position-20,y+10),(position+16,y+9),(position+30,y+64),
                      (position+153,y+115),(position+196,656),(position-196,656),(position-103,y+104)], fill=PLY)
        draw.ellipse((position-93,y-119,position+32,y+14), fill=(40,37,40,255))


def particles(draw, t):
    for i in range(42):
        x = (573 + i * 193 + int(102 * t)) % 1280
        y = (i * 97 + int(57 * t)) % 481 + 124
        size = 1 + i % 3
        draw.ellipse((x,y,x+size,y+size), fill=(184,177,164,43 + i % 52))


def overlay(picture, mode, t):
    layer = Image.new('RGBA', CROP_SIZE)
    draw = ImageDraw.Draw(layer)
    edges(draw, mode, t)
    horizontal(draw, mode, t)
    spectators(draw, mode, t)
    if mode == 'dust':
        particles(draw, t)
    softness = 6 if mode in ('heads', 'profiles', 'dust') else 2
    picture.paste(layer, (0,0), layer.filter(ImageFilter.GaussianBlur(softness)).getchannel('A'))


def monitor(picture, t):
    room = Image.new('RGB', CROP_SIZE, (54,53,56))
    draw = ImageDraw.Draw(room)
    draw.polygon([(0,0),(364,0),(350,459),(0,536)], fill=(73,72,74))
    draw.polygon([(0,495),(1280,468),(1280,656),(0,656)], fill=(47,44,46))
    for i in range(14):
        y = 41 + 26 * i
        draw.line([(0,y+32),(287,y)], width=12, fill=(88,86,87))
        draw.line([(0,y+43),(288,y+10)], width=2, fill=(109,106,107))
    x = int(447 - 24 * t)
    draw.rounded_rectangle((x-21,86,x+723,532), radius=20, fill=(24,24,27), outline=(100,97,100), width=3)
    draw.polygon([(x+315,517),(x+400,517),(x+431,568),(x+275,568)], fill=(31,31,34))
    draw.rectangle((x+259,569,x+450,580), fill=(37,37,40))
    surface = picture.resize((696,391), Image.Resampling.LANCZOS)
    room.paste(surface, (x+2,106))
    draw.ellipse((x+696,509,x+704,517), fill=(145,158,149))
    return room


def reframe(image, number, progress):
    recipe = REFRAMES[number]
    t = eased(progress)
    picture = crop(image, recipe, t)
    mode = recipe[3]
    if mode == 'monitor':
        picture = monitor(picture, t)
    elif mode:
        overlay(picture, mode, t)
    frame = Image.new('RGB', SIZE, BLACK)
    frame.paste(picture, (0, BARS))
    return frame


def subtitle(frame, text):
    if not text:
        return
    draw = ImageDraw.Draw(frame)
    font = ImageFont.truetype(FONT, 23)
    lines, line = [], ''
    for word in text.split():
        candidate = ' '.join((line, word)).strip()
        if draw.textlength(candidate, font=font) > 1090 and line:
            lines.append(line)
            line = word
        else:
            line = candidate
    lines.append(line)
    for index, content in enumerate(lines):
        y = 700 - 25 * (len(lines) - index - 1)
        draw.text((640,y), content, anchor='mm', font=font, fill=(249,249,248),
                  stroke_width=2, stroke_fill=(8,8,9))
