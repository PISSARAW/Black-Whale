"""Assemble the Black Whale dream animatic from the approved opening and three boards."""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FPS = 24
SIZE = (960, 360)
PLATE = (768, 336)
OPENING_END = 336
END = 2196
TITLE = 2152
INK = (5, 7, 12)
GOLD = (246, 190, 113)
BLUE = (144, 191, 224)


@dataclass(frozen=True)
class Shot:
    start: int
    name: str
    panel: tuple[int, int] | None
    camera: tuple[tuple[float, float, float], tuple[float, float, float]]
    fit: bool = False


SHOTS = (
    Shot(336, "momoze", (2, 0), ((.40, .65, 1.12), (.57, .41, 1.03))),
    Shot(426, "coffins", (2, 2), ((.50, .48, 1.02), (.50, .50, .95)), True),
    Shot(510, "kurapika", (0, 2), ((.44, .45, 1.16), (.56, .55, 1.07))),
    Shot(624, "oito", (2, 3), ((.45, .57, 1.07), (.57, .55, 1.13))),
    Shot(720, "camilla", (0, 3), ((.46, .49, 1.12), (.53, .47, 1.12))),
    Shot(828, "halkenburg", (0, 4), ((.44, .56, 1.13), (.57, .49, 1.11))),
    Shot(936, "melody", (2, 1), ((.43, .47, 1.10), (.56, .48, 1.10))),
    Shot(1032, "escape", (0, 5), ((.46, .50, 1.09), (.54, .58, 1.11))),
    Shot(1164, "glass", (1, 0), ((.44, .48, 1.10), (.56, .49, 1.18))),
    Shot(1296, "vhs", (1, 1), ((.45, .62, 1.13), (.53, .42, 1.15))),
    Shot(1416, "morena", (1, 2), ((.45, .51, 1.16), (.54, .52, 1.14))),
    Shot(1536, "beyond", (1, 3), ((.44, .51, 1.09), (.55, .50, 1.10))),
    Shot(1608, "zodiac", None, ((.46, .49, 1.06), (.53, .49, 1.10))),
    Shot(1656, "friends", (2, 4), ((.50, .49, 1.00), (.50, .49, 1.015)), True),
    Shot(1704, "benjamin", (1, 4), ((.46, .48, 1.00), (.55, .50, 1.22))),
    Shot(1836, "card", (2, 5), ((.46, .48, 1.06), (.54, .52, 1.18))),
    Shot(1982, "crown", (1, 5), ((.50, .38, 1.33), (.50, .51, 1.00))),
)


def smooth(value, start, end):
    ratio = max(0, min(1, (value - start) / (end - start)))
    return ratio * ratio * (3 - 2 * ratio)


def mix(start, end, amount):
    return start + (end - start) * amount


def sweep(value, start, end):
    return smooth(value, start, start + end) * (1 - smooth(value, start + end, start + end * 2))


def load_boards(folder):
    sheets = []
    for prefix in ("exec-84", "exec-4a", "exec-6c"):
        path = next(folder.glob(f"{prefix}*.png"))
        sheets.append(Image.open(path).convert("RGB"))
    return sheets


def plate_for(shot, assets):
    boards, zodiac = assets
    if shot.panel is None:
        source = zodiac
        target_height = min(source.height, round(source.width * PLATE[1] / PLATE[0]))
        y = (source.height - target_height) // 2
        return source.crop((0, y, source.width, y + target_height)).resize(PLATE, Image.Resampling.LANCZOS)
    board = boards[shot.panel[0]]
    col, row = shot.panel[1] % 2, shot.panel[1] // 2
    x = (0, 768, 1536)
    y = (0, 341, 680, 1024)
    inset = 4
    box = (x[col] + inset, y[row] + inset, x[col + 1] - inset, y[row + 1] - inset)
    return board.crop(box).resize(PLATE, Image.Resampling.LANCZOS)


def camera(plate, shot, progress):
    position = smooth(progress, 0, 1)
    if shot.name == "benjamin":
        position = progress ** 1.40
    cx, cy, zoom = (mix(a, b, position) for a, b in zip(*shot.camera))
    plate_width, plate_height = PLATE
    width = plate_width / zoom
    if shot.fit:
        width = min(plate_height * SIZE[0] / SIZE[1], width * 1.18)
        # The outer edge of the zénithal and split-screen plates stays visible in 8:3.
        expanded = Image.new("RGB", (1100, plate_height), INK)
        margin = (expanded.width - plate_width) // 2
        mask = Image.new("L", PLATE, 255)
        fade = ImageDraw.Draw(mask)
        for i in range(35):
            edge = int(255 * smooth(i, 0, 34))
            fade.line((i, 0, i, plate_height), fill=edge)
            fade.line((plate_width - 1 - i, 0, plate_width - 1 - i, plate_height), fill=edge)
        expanded.paste(plate, (margin, 0), mask)
        plate = expanded
    else:
        margin = 0
    height = width * SIZE[1] / SIZE[0]
    x = min(max(cx * plate_width + margin, width / 2), plate.width - width / 2)
    y = min(max(cy * plate_height, height / 2), plate_height - height / 2)
    bounds = (x - width / 2, y - height / 2, x + width / 2, y + height / 2)
    return plate.transform(SIZE, Image.Transform.EXTENT, bounds, Image.Resampling.BICUBIC)


class Paint:
    def __init__(self):
        self.layer = Image.new("RGBA", PLATE)
        self.draw = ImageDraw.Draw(self.layer)

    def glow(self, point, look):
        x, y = point
        radius, color, strength = look
        for ring in range(12, 0, -1):
            extent = radius * ring / 12
            alpha = int(max(0, min(255, strength * (1 - ring / 13) ** 2)))
            self.draw.ellipse((x - extent, y - extent, x + extent, y + extent), fill=(*color, alpha))

    def line(self, points, look):
        color, alpha, width = look
        self.draw.line(points, fill=(*color, int(max(0, min(255, alpha)))), width=width, joint="curve")

    def apply(self, target):
        return Image.alpha_composite(target.convert("RGBA"), self.layer).convert("RGB")


def memento(paint, p, shot):
    if shot == "momoze":
        y = mix(244, 36, smooth(p, .16, .9))
        x = 611 + math.sin(p * 8) * 3
        paint.glow((x, y), (24, GOLD, 122))
        paint.line([(x + 2, y + 24), (x, y + 10), (x, y)], (GOLD, 200, 2))
    if shot == "coffins":
        for i in range(14):
            angle = i * math.tau / 14 - math.pi / 2
            x, y = 384 + 127 * math.cos(angle), 165 + 125 * math.sin(angle)
            paint.glow((x, y), (9, GOLD, 164 * (1 - smooth(p, .20 + i * .013, .51 + i * .013))))
    if shot == "kurapika":
        peak = sweep(p, .30, .11)
        paint.glow((477, 184), (24, (247, 66, 59), peak * 188))
        paint.line([(473, 177), (477, 171), (480, 176), (477, 184), (473, 177)], (GOLD, peak * 185, 2))
    if shot == "oito":
        end = smooth(p, .22, .76)
        path = [(614, 326), (594, 254), (554, 216), (525, 202)]
        for index, (a, b) in enumerate(zip(path, path[1:])):
            portion = smooth(end, index / 3, (index + 1) / 3)
            paint.line([a, (mix(a[0], b[0], portion), mix(a[1], b[1], portion))], (GOLD, 74, 3))


def apparitions(paint, p, shot):
    if shot == "camilla":
        intensity = smooth(p, .39, .53) * (1 - smooth(p, .79, 1))
        for x, y in ((584, 157), (616, 155), (580, 51), (622, 49)):
            paint.glow((x, y), (13, GOLD, 162 * intensity))
            paint.line([(x - 3, y), (x + 3, y - 1)], (GOLD, 128 * intensity, 2))
    if shot == "halkenburg":
        front = smooth(p, .26, .77)
        x = mix(195, 614, front)
        y = mix(204, 148, front)
        paint.line([(max(30, x - 85), y + 17), (x, y)], (GOLD, 177 * math.sin(math.pi * front), 3))
        paint.glow((x, y), (22, GOLD, 155 * math.sin(math.pi * front)))
    if shot in ("melody", "escape"):
        is_concert = shot == "melody"
        span = smooth(p, .29, 1) if is_concert else 1 + smooth(p, 0, .37)
        center_x = mix(132, 508, span) if is_concert else 508
        center_y = 209 if is_concert else 195
        color = GOLD if is_concert else BLUE
        strength = smooth(p, .24, .56) if is_concert else 1 - smooth(p, 0, .43)
        points = [
            (center_x + (42 + span * 141) * math.cos(i / 35 * math.pi),
             center_y + (11 + span * 37) * math.sin(i / 35 * math.pi))
            for i in range(36)
        ]
        paint.line(points, (color, strength * 187, 2))
    if shot == "escape":
        for i in range(11):
            x = 330 + i * 36 + math.sin(p * 13 + i) * 10
            y = 215 + (i * 13) % 66
            paint.line([(x, y), (x + 7, y)], (BLUE, 36 + 24 * math.sin(p * 18 + i), 1))


def thresholds(paint, p, shot):
    if shot == "glass":
        strength = smooth(p, .57, .65) * (1 - smooth(p, .75, .91))
        for i in range(10):
            angle = i * math.tau / 10 + math.sin(i) * .15
            x, y = 650 + 42 * math.cos(angle), 128 + 58 * math.sin(angle)
            paint.line([(650, 128), (x - 8, y + 11), (x, y)], (BLUE, strength * 140, 2))
    if shot == "vhs":
        a = smooth(p, .06, .83)
        x, y = mix(231, 606, a), mix(265, 150, a) + 32 * math.sin(a * math.tau)
        paint.glow((x, y), (26, GOLD, 89 * math.sin(a * math.pi)))
    if shot == "morena":
        width = 17 * (1 - smooth(p, .38, .77))
        paint.draw.polygon([(479, 54), (479 + width, 54), (458 + width, 188), (458, 188)],
                           fill=(*GOLD, int(101 * smooth(p, .08, .28))))
    if shot == "beyond":
        for i in range(8):
            alpha = 169 * (1 - smooth(p, .15 + i * .06, .26 + i * .06))
            paint.glow((464 + i * 36, 124 - (i * 19) % 26), (10, GOLD, alpha))
    if shot == "zodiac":
        paint.glow((251, 89), (28, GOLD, 160 * sweep(p, .39, .19)))


def finale(paint, p, shot):
    if shot == "benjamin":
        for index, point in enumerate(((119, 89), (384, 36), (620, 69), (488, 112))):
            alpha = 130 * smooth(p, .07 + index * .15, .16 + index * .15)
            paint.glow(point, (68, (207, 32, 29), alpha))
        width = 15 * (1 - smooth(p, .57, .93))
        paint.draw.rectangle((491 - width / 2, 70, 491 + width / 2, 274), fill=(*GOLD, 104))
    if shot == "card":
        split = smooth(p, .29, .72)
        paint.draw.polygon([(458, 269), (389 - 42 * split, 331), (360 - 19 * split, 331), (448, 272)],
                           fill=(5, 9, 15, 120))
        paint.glow((469, 167), (35, GOLD, 125 * smooth(p, .8, 1)))
    if shot == "crown":
        for i in range(18):
            x = ((i * 223) % 710 + 22) + math.sin(p * 9 + i) * 8
            y = ((i * 91) % 320 + 150 - 190 * p) % 334
            paint.glow((x, y), (3, BLUE, 68 + 35 * math.sin(p * 10 + i)))
        rise = smooth(p, .40, .86)
        x, y = mix(486, 460, rise), mix(248, 67, rise)
        if 0 < rise:
            paint.glow((x, y), (23, GOLD, 126 * (1 - smooth(p, .86, 1))))
            paint.draw.ellipse((x - 6, y - 10, x + 6, y + 10), outline=(*GOLD, 185), width=2)


def crown_title(frame, image):
    if frame < TITLE:
        return image
    opacity = smooth(frame, TITLE - 5, TITLE + 8)
    image = Image.blend(image, Image.new("RGB", SIZE, INK), .76 * opacity)
    draw = ImageDraw.Draw(image, "RGBA")
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia.ttf", 33)
    draw.text((480, 177), "B L A C K   W H A L E", font=font, anchor="mm", fill=(244, 228, 199, int(255 * opacity)))
    return image


def seam_layer(frame, image):
    draw = ImageDraw.Draw(image, "RGBA")
    if 1023 <= frame <= 1044:
        # Keep the crest moving forward over the cut; it changes temperature on the sea.
        phase = (frame - 1023) / 21
        alpha = int(170 * math.sin(math.pi * phase) ** .68)
        x = mix(420, 700, phase)
        y = mix(234, 224, phase)
        points = [(x + i, y + 15 * math.sin(i / 83)) for i in range(-235, 236, 5)]
        draw.line(points, fill=(*(GOLD if frame < 1032 else BLUE), alpha), width=3)
    if 1287 <= frame <= 1306:
        # The bright fractured edge becomes the narrower edge of the ribbon.
        phase = (frame - 1287) / 19
        x, y = mix(757, 482, phase), mix(165, 259, phase)
        width = mix(24, 8, phase)
        light = (*BLUE, int(197 * math.sin(math.pi * phase)))
        draw.polygon([(x - 96, y - 79), (x, y), (x + width, y + 14), (x - 68, y - 88)], fill=light)
    if 1405 <= frame <= 1423:
        # Place the same ivory rectangle and tilt on both sides of the cut.
        phase = (frame - 1405) / 18
        x = mix(492, 451, phase)
        y = mix(139, 194, phase)
        scale = mix(.36, 1.03, phase)
        shape = [(-24, -45), (34, -53), (55, 24), (-2, 37)]
        draw.polygon([(x + dx * scale, y + dy * scale) for dx, dy in shape],
                     fill=(225, 203, 160, int(222 * sweep(phase, 0, .48))))
    if 1825 <= frame <= 1842:
        # The bulkhead seam survives briefly at the entrance to the adjoining corridor.
        phase = (frame - 1825) / 17
        light = (239, 120, 74, int(176 * math.sin(math.pi * phase)))
        draw.line([(525, 26), (525, 334)], fill=light, width=2)
    if 1976 <= frame <= 1993:
        phase = (frame - 1976) / 17
        x = mix(608, 481, phase)
        y = mix(181, 88, phase)
        for i in range(3):
            radius = mix(22, 234, phase) + 22 * i
            light = (*BLUE, int(120 * math.sin(math.pi * phase) / (1 + i)))
            draw.arc((x - radius, y - radius / 5, x + radius, y + radius / 5),
                     start=8, end=171, fill=light, width=2)
    return image


def frame_image(frame, scene, plate):
    shot, end = scene
    p = (frame - shot.start) / max(1, end - shot.start - 1)
    paint = Paint()
    for effect in (memento, apparitions, thresholds, finale):
        effect(paint, p, shot.name)
    image = camera(paint.apply(plate), shot, p)
    return crown_title(frame, seam_layer(frame, image))


def render_plates(plates, path):
    cmd = [
        "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24",
        "-video_size", "960x360", "-framerate", str(FPS), "-i", "-", "-an", "-c:v",
        "libx264", "-threads", "5", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", str(path),
    ]
    ends = [shot.start for shot in SHOTS[1:]] + [END]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for shot, end in zip(SHOTS, ends):
            for frame in range(shot.start, end):
                encoder.stdin.write(frame_image(frame, (shot, end), plates[shot.name]).tobytes())
            print(f"{shot.name} · {end - shot.start} images", flush=True)
        encoder.stdin.close()
        if encoder.wait() != 0:
            raise RuntimeError("Échec du rendu des planches")


def render_ambience(path):
    rate = 48000
    track = np.zeros((round(END / FPS * rate), 2), dtype=np.float32)
    rng = np.random.default_rng(16)
    cues = (
        (22.88, .33, .044, (820, 1485, 2210), .22),
        (54.08, .28, .033, (1270, 2120, 2960), .70),
        (42.68, 1.14, .022, (587, 1174), .48),
        (75.04, .62, .064, (76, 195, 535), .49),
        (86.80, .57, .025, (147, 311, 612), .55),
        (87.46, .81, .015, (130, 179), .50),
    )
    for second, duration, volume, tones, pan in cues:
        length = round(duration * rate)
        t = np.arange(length) / rate
        tone = sum(np.sin(math.tau * frequency * t) for frequency in tones) / len(tones)
        noise = rng.normal(0, 1, length)
        filtered = np.convolve(noise, np.ones(73) / 73, mode="same")
        envelope = np.sin(np.pi * np.minimum(1, t / duration)) ** 1.5
        signal = (tone * .36 + filtered * .64) * envelope * volume
        offset = round(second * rate)
        track[offset:offset + length] += signal[:, None] * np.array([math.sqrt(1 - pan), math.sqrt(pan)])
    with wave.open(str(path), "wb") as file:
        file.setparams((2, 2, rate, 0, "NONE", "not compressed"))
        file.writeframes(np.int16(np.clip(track, -1, 1) * 32767).tobytes())


def assemble(sources, output):
    original, plates, sound = sources
    filters = (
        f"[0:v]trim=end_frame={OPENING_END},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[first];"
        "[1:v]scale=1920:720:flags=lanczos,pad=1920:1080:0:180:color=black,setsar=1,format=yuv420p[dream];"
        "[first][dream]concat=n=2:v=1:a=0[v];"
        f"[0:a][2:a]amix=inputs=2:duration=first:normalize=0,atrim=duration={END / FPS}[a]"
    )
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", str(original), "-i", str(plates), "-i", str(sound),
        "-filter_complex", filters, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-threads", "5",
        "-preset", "veryfast", "-crf", "16", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart",
        str(output),
    ], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for argument in ("opening", "boards", "zodiac", "output"):
        parser.add_argument(argument, type=Path)
    args = parser.parse_args()
    assets = (load_boards(args.boards), Image.open(args.zodiac).convert("RGB"))
    plates = {shot.name: plate_for(shot, assets) for shot in SHOTS}
    with tempfile.TemporaryDirectory(prefix="onirique-") as directory:
        video = Path(directory) / "boards.mp4"
        sound = Path(directory) / "ambience.wav"
        render_plates(plates, video)
        render_ambience(sound)
        assemble((args.opening, video, sound), args.output)


if __name__ == "__main__":
    main()
