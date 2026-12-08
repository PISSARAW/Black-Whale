"""Render the Power Cleaners team opening from its original cel-art plates."""

import argparse
from bisect import bisect_right
from dataclasses import dataclass
from functools import lru_cache
import math
from pathlib import Path
import random
import subprocess

from PIL import Image, ImageDraw, ImageFont, ImageOps

FPS = 24
WIDTH, HEIGHT = 1280, 720
LENGTH = 52
SIZE = WIDTH, HEIGHT
RESAMPLE = Image.Resampling.BICUBIC
IVORY = '#fff3d3'
TITLES = [
    ('RED', 'e44948', 18, 19),
    ('PINK', 'eb5793', 3, 4),
    ('BLUE', '348ff4', 20, 21),
    ('YELLOW', 'f1b83d', 7, 8),
    ('GREEN', '32b7a3', 9, 10),
    ('PURPLE', '9161df', 5, 6),
    ('ORANGE', 'f48636', 1, 2),
]


@dataclass(frozen=True)
class Shot:
    start: float
    plate: int
    zoom: tuple[float, float] = (1.0, 1.13)
    travel: tuple[float, float] = (-0.2, 0.2)
    accent: str = ''
    composition: str = ''


OPEN = [
    Shot(0, 12, (1.16, 1.00), (0, 0.35)),
    Shot(0.88, 22, (1.08, 1.25), (0.1, -0.5)),
    Shot(2.07, 0, (1.14, 1.34), (-0.16, 0.42), 'ed8c46'),
    Shot(3.64, 13, (1.13, 1.02), (0.34, -0.16), 'f6c56a'),
]

CARDS_END = 22.46
ACTION = [
    Shot(22.46, 14, (1.22, 1.02), (-0.22, 0.13), 'f4a85d'),
    Shot(23.17, 15, (1.06, 1.19), (-0.56, 0.22)),
    Shot(24.42, 11, (1.30, 1.04), (0.2, -0.15), 'ffcb74'),
    Shot(25.54, 2, (1.22, 1.03), (0.38, -0.34)),
    Shot(26.56, 6, (1.05, 1.17), (-0.36, 0.44)),
    Shot(27.46, 12, (1.04, 1.12), (0.12, -0.21)),
    Shot(28.42, 24, (1.19, 1.02), (0.51, 0.16), 'ed6546'),
    Shot(29.48, 4, (1.05, 1.17), (-0.21, 0.36), 'e45282'),
    Shot(29.86, 21, (1.21, 1.06), (0.37, -0.34), '5dacff'),
    Shot(30.24, 8, (1.28, 1.07), (-0.44, 0.23), 'f5b62a'),
    Shot(30.65, 19, (1.18, 1.06), (0.37, -0.31), 'ea5848'),
    Shot(31.52, 16, (1.12, 1.20), (0.10, -0.23), 'f1a652'),
    Shot(34.56, 25, (1.08, 1.03), (-0.4, 0.37)),
    Shot(36.03, 23, (1.22, 1.39), (0.04, 0.18), 'ef873b'),
    Shot(37.25, 26, (1.15, 1.02), (0.05, 0.0), 'f0bb70'),
    Shot(40.37, 10, (1.02, 1.16), (-0.3, 0.41)),
    Shot(41.55, 24, (1.04, 1.18), (-0.28, 0.24), '74d6d3'),
    Shot(43.16, 15, (1.20, 1.04), (0.34, -0.15), 'ffce80'),
    Shot(45.03, 17, (1.14, 1.01), (0.13, 0.0)),
    Shot(46.43, 26, (1.04, 1.13), (0, -0.08), 'fff0b0'),
    Shot(48.21, 17, (1.14, 1.04), (0, 0.03), 'ffe296', 'title'),
]


def eased(p):
    p = max(0, min(p, 1))
    return p * p * (3 - 2 * p)


def lerp(a, b, p):
    return a * (1 - p) + b * p


def rgb(code):
    return tuple(int(code[i:i + 2], 16) for i in (0, 2, 4))


def load_plates(sheets):
    plates = []
    for path in sheets:
        with Image.open(path) as image:
            image = image.convert('RGB')
            w, h = image.size
            for row in range(3):
                for col in range(3):
                    inset = max(3, round(w * .003))
                    crop = image.crop((
                        round(col * w / 3) + inset, round(row * h / 3) + inset,
                        round((col + 1) * w / 3) - inset, round((row + 1) * h / 3) - inset,
                    ))
                    plates.append(ImageOps.fit(crop, SIZE, RESAMPLE))
    return plates


def reframed(plate, zoom, shift, vertical=0.0):
    over_x = WIDTH * (1 - 1 / zoom)
    over_y = HEIGHT * (1 - 1 / zoom)
    left = over_x * (1 + shift) / 2
    top = over_y * (1 + vertical) / 2
    return plate.transform(SIZE, Image.Transform.EXTENT, (left, top, left + WIDTH / zoom, top + HEIGHT / zoom), RESAMPLE)


@lru_cache(maxsize=24)
def font(size, serif=False):
    name = 'Arial Bold Italic.ttf' if serif else 'Impact.ttf'
    for folder in (Path('/System/Library/Fonts/Supplemental'), Path('/usr/share/fonts/truetype/dejavu')):
        mac = folder / name
        fallback = folder / 'DejaVuSans-Bold.ttf'
        for candidate in (mac, fallback):
            if candidate.exists():
                return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default(size=size)


@lru_cache(maxsize=1)
def tone_curve():
    return [int(max(0, min(255, (x - 128) * 1.065 + 128))) for x in range(256)] * 3


def scrim(image, strength):
    strip = Image.new('L', (1, HEIGHT))
    strip.putdata([round(strength * max(0, (y - HEIGHT * .58) / (HEIGHT * .42)) ** 1.34) for y in range(HEIGHT)])
    image.paste('#0f1423', (0, 0, WIDTH, HEIGHT), strip.resize(SIZE))


def stroke(image, color, strength, reverse=False):
    layer = Image.new('RGBA', SIZE)
    draw = ImageDraw.Draw(layer)
    x = lerp(-260, WIDTH + 280, strength)
    if reverse:
        x = WIDTH - x
    for d, w, a in [(0, 158, 68), (0, 66, 136), (-32, 7, 210), (39, 3, 146)]:
        xa = x + d
        draw.polygon(((xa + 140, 0), (xa + 140 + w, 0), (xa - 200 + w, HEIGHT),
                      (xa - 200, HEIGHT)), fill=(*rgb(color), a))
    image.paste(layer, (0, 0), layer)


def speed_lines(image, t, code):
    layer = Image.new('RGBA', SIZE)
    draw = ImageDraw.Draw(layer)
    rng = random.Random(217)
    for i in range(22):
        angle = rng.uniform(0, 2 * math.pi)
        radius = 180 + (rng.uniform(0, 540) + t * (350 + i * 19)) % 570
        extent = 14 + (i % 6) * 11
        x, y = WIDTH * .50, HEIGHT * .50
        draw.line((
            x + math.cos(angle) * radius, y + math.sin(angle) * radius * .62,
            x + math.cos(angle) * (radius + extent), y + math.sin(angle) * (radius + extent) * .62,
        ), fill=(*rgb(code), 60 + (i % 4) * 24), width=1 + (i % 3))
    image.paste(layer, (0, 0), layer)


def banner(image, name, color, p):
    enter = eased(p / .25)
    x, y = round(76 - (1 - enter) * 260), 562
    draw = ImageDraw.Draw(image)
    draw.polygon([(x-26, y-12), (x+469, y-12), (x+418, y+94), (x-75, y+94)],
                 fill='#111a2b')
    draw.polygon([(x-29, y-12), (x-12, y-12), (x-61, y+94), (x-78, y+94)],
                 fill='#' + color)
    draw.line((x-26, y-12, x+469, y-12), fill='#' + color, width=3)
    draw.text((x, y + 30), 'CLEAN', font=font(26, True), fill=IVORY)
    draw.text((x + 104, y - 10), name, font=font(79), fill=IVORY, stroke_width=1, stroke_fill='#171532')


def title(image, t):
    image = Image.blend(image, Image.new('RGB', SIZE, '#101626'), .31)
    progress = eased((t - 48.21) / .32)
    alpha = min(1., (t - 48.21) * 5.2)
    radius = 150 + progress * 160
    overlay = Image.new('RGBA', SIZE)
    draw = ImageDraw.Draw(overlay)
    for width, color in [(11, (229, 103, 37, 105)), (3, (239, 177, 83, 242))]:
        for start in [-68, 13, 93, 179]:
            draw.arc((640-radius, 353-radius, 640+radius, 353+radius), start, start + 54,
                     fill=color, width=width)
    for y, heading, scale in [(276, 'POWER', 111), (401, 'CLEANERS', 121)]:
        size = round(scale * lerp(.75, 1, progress))
        draw.text((640+4, y+11), heading, font=font(size), fill='#442d2c', anchor='mm',
                  stroke_width=11, stroke_fill='#0c1525')
        draw.text((640, y), heading, font=font(size), fill=IVORY if y == 276 else '#ffc662', anchor='mm',
                  stroke_width=6, stroke_fill='#172238')
    if alpha < 1:
        overlay.putalpha(overlay.getchannel('A').point(lambda x: round(x * alpha)))
    image.paste(overlay, (0, 0), overlay)
    return image


def card(plates, t):
    duration = (CARDS_END - 4.55) / len(TITLES)
    i = min(len(TITLES)-1, int((t - 4.55) / duration))
    name, color, civil, masked = TITLES[i]
    p = (t - 4.55 - i * duration) / duration
    if p < .33:
        direction = 1 if name in {'PINK', 'YELLOW', 'PURPLE'} else -1
        image = reframed(plates[masked], lerp(1.19, 1.035, eased(p / .33)), direction * .26)
        speed_lines(image, t, color)
    else:
        f = eased((p - .33) / .32)
        hero = reframed(plates[masked], 1.08 + (p - .33) * .12, -.26 + p * .33)
        image = reframed(plates[civil], 1.05 + (p - .33) * .09, .12)
        x = round(lerp(WIDTH + 210, 855 if i % 2 == 0 else 817, f))
        if x < WIDTH + 160:
            matte = Image.new('L', SIZE)
            ImageDraw.Draw(matte).polygon(((x+116,0), (WIDTH,0), (WIDTH,HEIGHT), (x-153,HEIGHT)), fill=255)
            panel_width = 658
            action_panel = ImageOps.fit(hero, (panel_width, HEIGHT), RESAMPLE)
            panel_left = WIDTH - panel_width
            image.paste(action_panel, (panel_left, 0), matte.crop((panel_left, 0, WIDTH, HEIGHT)))
            ImageDraw.Draw(image).line((x+116,0,x-153,HEIGHT), fill='#' + color, width=5)
        scrim(image, 150)
        banner(image, name, color, (p - .33) * 1.9)
    if p < .135:
        stroke(image, color, p / .135, i % 2 == 1)
    return image


def action(plates, t, sequence, end):
    starts = [shot.start for shot in sequence]
    i = max(0, bisect_right(starts, t) - 1)
    shot = sequence[i]
    stop = starts[i + 1] if i + 1 < len(starts) else end
    progress = eased((t - shot.start) / (stop - shot.start))
    image = reframed(plates[shot.plate], lerp(*shot.zoom, progress), lerp(*shot.travel, progress))
    if shot.composition == 'title':
        return title(image, t)
    if shot.accent:
        speed_lines(image, t, shot.accent)
        impact = max(0, .39 * (1 - (t-shot.start) / .16))
        if impact:
            image = Image.blend(image, Image.new('RGB', SIZE, '#' + shot.accent), impact)
    return image


def render_frame(plates, t):
    if t < 4.55:
        image = action(plates, t, OPEN, 4.55)
    elif t < CARDS_END:
        image = card(plates, t)
    else:
        image = action(plates, t, ACTION, LENGTH)
    return image.point(tone_curve())


def render(plates, music, output):
    partial = output.with_name(f'.{output.stem}.partial.mp4')
    command = [
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
        '-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', f'{WIDTH}x{HEIGHT}',
        '-framerate', str(FPS), '-i', 'pipe:0', '-i', str(music),
        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libx264', '-preset', 'fast',
        '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
        '-movflags', '+faststart', str(partial),
    ]
    try:
        with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
            for index in range(LENGTH * FPS):
                if index % (FPS * 10) == 0:
                    print(f'{index // FPS:02} s', flush=True)
                encoder.stdin.write(render_frame(plates, index / FPS).tobytes())
            encoder.stdin.close()
            if encoder.wait() != 0:
                raise RuntimeError('FFmpeg could not encode the opening')
        partial.replace(output)
    finally:
        partial.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('assets', type=Path)
    parser.add_argument('music', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--stills', action='store_true')
    args = parser.parse_args()
    plates = load_plates([args.assets / f'planches-{i}.png' for i in (1, 2, 3)])
    if args.stills:
        frames = [0.2, 2.45, 5.95, 8.3, 11.15, 13.45, 16.20, 18.7, 21.3, 22.57,
                  25.3, 28.7, 31.7, 35.5, 38.6, 43.4, 46.9, 51.3]
        grid = Image.new('RGB', (960, 1080), '#141927')
        for i, t in enumerate(frames):
            image = render_frame(plates, t).resize((320, 180), Image.Resampling.LANCZOS)
            grid.paste(image, ((i % 3) * 320, (i // 3) * 180))
        grid.save(args.output, quality=91)
    else:
        render(plates, args.music, args.output)


if __name__ == '__main__':
    main()
