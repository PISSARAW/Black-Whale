"""Create the English Power Cleaners social delivery from the V14 master."""

from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
import shutil
import subprocess as sp
import tempfile
import zipfile

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

OUTPUT = Path(__file__).resolve().parents[3] / 'output/sarasa'
MASTER = OUTPUT / 'Mighty-Sweepin-Power-Cleaners-V14-EN.mp4'
NAME = 'Mighty-Sweepin-Power-Cleaners-Social-Pack-V14-EN'
FF = ['ffmpeg', '-v', 'error', '-nostdin', '-y']
FONTS = Path('/System/Library/Fonts/Supplemental')
TITLE = 'POWER CLEANERS'
SITE = 'https://exploreblackwhale.com'
SUBTITLES = [
    ('00:00:54,960', '00:00:56,980', '[Shalnark and Chrollo laugh]'),
    ('00:00:57,125', '00:00:59,620', 'Two men have been found dead\nnear Heavens Arena.'),
    ('00:01:00,833', '00:01:03,174', 'The victims are Shalnark and Kortopi.'),
]


def centered(draw, text, size, style):
    x, y = style['at']
    font = ImageFont.truetype(str(FONTS / style['font']), size)
    draw.text((x, y + 3), text, anchor='mt', font=font, fill=(19, 15, 27), stroke_width=style['stroke'] + 2)
    draw.text((x, y), text, anchor='mt', font=font, fill=style['color'], stroke_width=style['stroke'],
              stroke_fill=(27, 21, 33))


def poster_treatment(im):
    return Image.blend(im, Image.new('RGB', im.size, (25, 16, 29)), .12)


def youth_mark(draw, centre, y):
    centered(draw, 'HUNTER × HUNTER FAN ANIMATION', 30, {
        'at': (centre, y), 'font': 'DIN Alternate Bold.ttf', 'color': (245, 227, 215), 'stroke': 1,
    })


def covers(folder):
    scene = Image.open(BytesIO(sp.check_output(FF + ['-ss', '42.125', '-i', MASTER,
        '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-']))).convert('RGB')
    wide = poster_treatment(scene)
    shadow = Image.new('RGBA', wide.size)
    shade = ImageDraw.Draw(shadow)
    for y in range(225):
        shade.line((0, y, 1280, y), fill=(26, 17, 34, round(165 * (1 - y / 225) ** 1.65)))
    wide.paste(shadow, (0, 0), shadow)
    draw = ImageDraw.Draw(wide)
    centered(draw, 'MIGHTY SWEEPIN’', 32, {
        'at': (640, 38), 'font': 'Arial Bold Italic.ttf', 'color': (255, 230, 173), 'stroke': 2,
    })
    centered(draw, TITLE, 108, {
        'at': (640, 81), 'font': 'Impact.ttf', 'color': (255, 198, 83), 'stroke': 5,
    })
    youth_mark(draw, 640, 615)
    wide.save(folder / 'YouTube-Thumbnail-1280x720.jpg', quality=94, subsampling=0)
    for height, name in [(1920, 'Vertical-Cover-1080x1920.jpg'), (1350, 'Instagram-Feed-Poster-1080x1350.jpg')]:
        size = (1080, height)
        bg = ImageOps.fit(scene, size).filter(ImageFilter.GaussianBlur(52))
        bg = Image.blend(bg, Image.new('RGB', size, (22, 16, 31)), .61)
        scene_strip = ImageOps.fit(scene.crop((222, 90, 1052, 666)), (1080, 746))
        scene_strip = poster_treatment(scene_strip)
        mask = Image.new('L', scene_strip.size, 255)
        fade = ImageDraw.Draw(mask)
        for y in range(115):
            val = round(255 * (y / 115) ** .80)
            fade.line((0, y, 1080, y), fill=val)
            fade.line((0, 745 - y, 1080, 745 - y), fill=val)
        insert = 588 if height == 1920 else 327
        bg.paste(scene_strip, (0, insert), mask)
        draw = ImageDraw.Draw(bg)
        y = 425 if height == 1920 else 155
        centered(draw, 'MIGHTY SWEEPIN’', 40, {
            'at': (540, y), 'font': 'Arial Bold Italic.ttf', 'color': (255, 230, 173), 'stroke': 3,
        })
        centered(draw, TITLE, 114, {
            'at': (540, y + 56), 'font': 'Impact.ttf', 'color': (255, 199, 85), 'stroke': 5,
        })
        youth_mark(draw, 540, insert + 777)
        bg.save(folder / name, quality=94, subsampling=0)


def captions(folder):
    srt = ''.join(f'{index}\n{start} --> {stop}\n{line}\n\n'
                  for index, (start, stop, line) in enumerate(SUBTITLES, 1))
    (folder / 'English.srt').write_text(srt, encoding='utf-8')
    (folder / 'START-HERE.txt').write_text(f"""MIGHTY SWEEPIN’ POWER CLEANERS
V14 · English social pack · 1:05.542

YouTube and X
Video/Mighty-Sweepin-Power-Cleaners-YouTube-X-EN.mp4 — 1920 × 1080
Covers/YouTube-Thumbnail-1280x720.jpg
English.srt contains the closing dialogue captions.

YouTube Shorts, Instagram Reels and TikTok
Video/Mighty-Sweepin-Power-Cleaners-Vertical-EN.mp4 — 1080 × 1920
Covers/Vertical-Cover-1080x1920.jpg
Same full edit, with open English captions for the final news bulletin.
YouTube Shorts specifications: https://support.google.com/youtube/answer/15424877

Instagram feed
Covers/Instagram-Feed-Poster-1080x1350.jpg

Social-Captions-EN.txt contains the post copy.
Explore Black Whale: {SITE}
""", encoding='utf-8')
    (folder / 'Social-Captions-EN.txt').write_text(f"""MIGHTY SWEEPIN’ POWER CLEANERS
English post copy

YOUTUBE

Title
Mighty Sweepin’ Power Cleaners | Hunter × Hunter Fan Animation

Description
Before Chrollo led the Phantom Troupe, he was a kid in Meteor City with a favorite show. Here’s the opening we imagined for Mighty Sweepin’ Power Cleaners.

The final scene contains manga spoilers.
Unofficial fan animation inspired by Hunter × Hunter by Yoshihiro Togashi.
Explore Black Whale: {SITE}

#HunterxHunter #Chrollo #PowerCleaners #FanAnimation

Pinned comment
Which Cleaner would have been your favorite? Please keep the replies spoiler-free.

YOUTUBE SHORTS

Title
Chrollo’s favorite show | Mighty Sweepin’ Power Cleaners #Shorts

Description
A fan-made opening for the show that made young Chrollo laugh.
The final scene contains manga spoilers.

#HunterxHunter #Chrollo #PowerCleaners

INSTAGRAM REELS / TIKTOK

Before the Phantom Troupe, there was a room full of kids watching the Power Cleaners. This is the opening we imagined they saw.

Manga spoilers in the final scene.
#HunterxHunter #Chrollo #PowerCleaners #FanAnimation

INSTAGRAM FEED

Seven Cleaners. One very big fan. Meet the team from our take on Mighty Sweepin’ Power Cleaners, the show young Chrollo watched in Meteor City.

#HunterxHunter #Chrollo #PowerCleaners #FanAnimation

X

Chrollo had a favorite show. We made its opening.

Mighty Sweepin’ Power Cleaners, a Hunter × Hunter fan animation. Manga spoilers in the final scene.

{SITE}
#HunterxHunter
""", encoding='utf-8')


def encode(folder, vertical):
    settings = ['-preset', 'fast', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p',
                '-c:a', 'copy', '-movflags', '+faststart', '-metadata:s:a:0', 'language=eng']
    if not vertical:
        sp.run(FF + ['-i', MASTER, '-vf', 'scale=1920:1080:flags=lanczos,setsar=1',
            *settings, folder / 'Mighty-Sweepin-Power-Cleaners-YouTube-X-EN.mp4'], check=True)
        return
    cards = []
    for index, (_, _, text) in enumerate(SUBTITLES[1:]):
        card = Image.new('RGBA', (960, 154))
        draw = ImageDraw.Draw(card)
        font = ImageFont.truetype(str(FONTS / 'Arial Bold.ttf'), 44)
        draw.rounded_rectangle((36, 10, 924, 144), 18, fill=(13, 17, 26, 230))
        draw.multiline_text((480, 71), text.replace('are Shalnark', 'are\nShalnark'), anchor='mm',
                            font=font, fill='white', align='center', spacing=5)
        file = folder.parent.parent / f'bulletin-{index}.png'
        card.save(file)
        cards.extend(['-i', file])
    graph = (
        '[0:v]split[rear][front];'
        '[rear]scale=320:180,crop=102:180,boxblur=12:1,'
        'eq=brightness=-0.23:saturation=0.63,scale=1080:1920[ambience];'
        '[front]scale=1080:608:flags=lanczos[shot];'
        '[ambience][shot]overlay=(W-w)/2:610,setsar=1[framed];'
        "[framed][1:v]overlay=60:1257:enable='between(t,57.125,59.620)'[first];"
        "[first][2:v]overlay=60:1257:enable='between(t,60.833,63.174)'[video]"
    )
    sp.run(FF + ['-i', MASTER, *cards, '-filter_complex', graph, '-map', '[video]', '-map', '0:a:0',
        *settings, folder / 'Mighty-Sweepin-Power-Cleaners-Vertical-EN.mp4'], check=True)



def package():
    if not MASTER.is_file():
        raise FileNotFoundError(MASTER)
    final = OUTPUT / NAME
    if final.exists() or final.with_suffix('.zip').exists():
        raise FileExistsError(final)
    with tempfile.TemporaryDirectory(prefix='.power-cleaners-social-', dir=OUTPUT) as scratch:
        root = Path(scratch) / NAME
        pictures, video = root / 'Covers', root / 'Video'
        pictures.mkdir(parents=True)
        video.mkdir()
        covers(pictures)
        captions(root)
        with ThreadPoolExecutor(max_workers=2) as pool:
            jobs = [pool.submit(encode, video, vertical) for vertical in (False, True)]
            for job in jobs:
                job.result()
        archive = Path(scratch) / (NAME + '.zip')
        with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_STORED) as bundle:
            for file in sorted(root.rglob('*')):
                if file.is_file():
                    bundle.write(file, file.relative_to(root.parent))
        shutil.move(root, final)
        shutil.move(archive, final.with_suffix('.zip'))
    print(final.with_suffix('.zip'))


if __name__ == '__main__':
    package()
