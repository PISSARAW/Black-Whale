#!/usr/bin/env python3
"""Build the timecoded second lot of Tour Céleste inserts into the color-corrected master."""

import argparse
import bisect
import csv
import importlib.util
import json
import math
from pathlib import Path
import re
import subprocess as sp
from array import array
import random
from concurrent.futures import ThreadPoolExecutor
import wave

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / 'output/hisoka-chrollo-120-plans'
BASE = ROOT / 'output/hisoka-chrollo-master-120'
DUB = ROOT / 'output/hisoka-chrollo-doublage-integral'
SOURCE = BASE / 'Hisoka-Chrollo-351-356-Master-120-Raccords-Decor-EN.mp4'
CUTS = OUTPUT / 'calage.json'
FINAL = OUTPUT / 'Hisoka-Chrollo-351-356-Master-Tour-Celeste-240-Plans-EN.mp4'
SOURCES = ROOT / 'apps/web/demos/fighting-hisoka-chrollo'
PLATES = OUTPUT / '.prises-tour'
FPS = 24
SAMPLES = 48000 // FPS
NEW_W, NEW_H = 1280, 720
NEW_BYTES = NEW_W * NEW_H * 3
FULL_BYTES = 1920 * 1080 * 3 // 2
original_frames = 38867
p = Path(__file__).with_name('hisoka-tour-reframes.py')
spec = importlib.util.spec_from_file_location('reframes', p)
frames = importlib.util.module_from_spec(spec)
spec.loader.exec_module(frames)


def ffmpeg(*options, **kwargs):
    return sp.Popen(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', *map(str, options)], **kwargs)


def finish(process):
    if process.wait():
        raise RuntimeError(f'FFmpeg failed ({process.returncode})')


def capture(*args):
    return sp.check_output(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', *map(str, args)])


def metadata(file):
    return json.loads(sp.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', file]))


def frame_read(pipe, size):
    data = pipe.read(size)
    if len(data) != size:
        raise EOFError(f'Expected {size} bytes, received {len(data)}')
    return data


def analysis_rows():
    rows = json.loads(CUTS.read_text())
    assert [r['number'] for r in rows] == list(range(1, 121))
    cursor = 0
    added = 0
    for row in rows:
        assert row['decor'] >= cursor
        row['final'] = row['decor'] + added
        length = row['frames']
        is_extra = row['montage'] == 'Extension'
        cursor = row['decor'] + (0 if is_extra else length)
        added += length if is_extra else 0
        row['plan3d'] = (PLATES / f"{row['number']:03}.h264").is_file()
        assert row['plan3d'] or row['number'] in frames.REFRAMES
    assert cursor < original_frames and added == 162
    return rows


def captions():
    result = json.loads((DUB / 'sous-titres-ocr.json').read_text())
    with (SOURCES / 'full-dubbing.tsv').open() as f:
        for row in csv.DictReader(f, delimiter='\t'):
            if row['id'].isdigit():
                index = int(row['id'])
                if index < len(result):
                    result[index]['text'] = row['text']
    for cue in result:
        cue['text'] = cue['text'].replace('| ', 'I ')
    starts = [round(cue['start'] * FPS) for cue in result]

    def lookup(frame):
        i = bisect.bisect_right(starts, frame) - 1
        return result[i]['text'] if i >= 0 and frame < round(result[i]['end'] * FPS) else ''

    return lookup


def rgb_reader(row):
    id = row['number']
    if row['plan3d']:
        source = ['-framerate', FPS, '-f', 'h264', '-i', PLATES / f'{id:03}.h264']
    else:
        source = ['-ss', f'{frames.source_frame(row) / FPS:.9f}', '-threads', 4, '-i', SOURCE]
    return ffmpeg(*source, '-map', '0:v:0', '-an', '-sn', '-threads', 2, '-filter_threads', 2,
                  '-vf', f'scale={NEW_W}:{NEW_H}:in_color_matrix=bt709:flags=bicubic,format=rgb24',
                  '-frames:v', row['frames'], '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1',
                  stdout=sp.PIPE)


def compile_plate(row, encoder, cue):
    source = rgb_reader(row)
    try:
        for n in range(row['frames']):
            pixels = frame_read(source.stdout, NEW_BYTES)
            frame = Image.frombytes('RGB', (NEW_W, NEW_H), pixels)
            if not row['plan3d']:
                frame = frames.reframe(frame, row['number'], n / (row['frames'] - 1))
            if row['montage'] == 'Remplacement':
                frames.subtitle(frame, cue(row['point'] + n))
            encoder.stdin.write(frame.tobytes())
            if n == row['frames'] // 2:
                frame.resize((320, 180), Image.Resampling.LANCZOS).save(PLATES / f"mix-{row['number']:03}.jpg", quality=87)
    finally:
        source.stdout.close()
        finish(source)


def compile_plates(rows):
    path = OUTPUT / '.inserts-120.mp4'
    pending = OUTPUT / '.inserts-en-cours.mp4'
    ready = metadata(path)['streams'][0] if path.is_file() else {}
    if int(ready.get('nb_frames', 0)) == sum(r['frames'] for r in rows) and path.stat().st_mtime >= max(
        [Path(frames.__file__).stat().st_mtime, Path(__file__).stat().st_mtime, CUTS.stat().st_mtime] +
        [p.stat().st_mtime for p in PLATES.glob('*.h264')]
    ):
        return path
    encoder = ffmpeg('-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-video_size', f'{NEW_W}x{NEW_H}',
                     '-framerate', FPS, '-i', 'pipe:0', '-an', '-vf',
                     'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p',
                     '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 17, '-g', 24, '-bf', 0,
                     '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', 'bt709',
                     '-color_primaries', 'bt709', pending, stdin=sp.PIPE)
    try:
        cue = captions()
        for row in rows:
            compile_plate(row, encoder, cue)
            print(f"Prise {row['number']:03} · {row['frames']} images", flush=True)
    finally:
        encoder.stdin.close()
        finish(encoder)
    assert int(metadata(pending)['streams'][0]['nb_frames']) == sum(r['frames'] for r in rows)
    pending.replace(path)
    return path


def shifted(frame, extra):
    return frame + sum(row['frames'] for row in extra if row['decor'] <= frame)


def stamp(frame):
    total = (frame * 1000 + FPS // 2) // FPS
    whole, ms = divmod(total, 1000)
    hours, left = divmod(whole, 3600)
    minutes, seconds = divmod(left, 60)
    return f'{hours:02}:{minutes:02}:{seconds:02},{ms:03}'


def to_frame(stamp):
    h, m, s, ms = map(int, re.split('[:,]', stamp))
    return round((h * 3600 + m * 60 + s + ms / 1000) * FPS)


def french_subtitles(extra):
    old = capture('-i', SOURCE, '-map', '0:s:0', '-f', 'srt', 'pipe:1').decode()
    pattern = r'(\d\d:\d\d:\d\d,\d{3}) --> (\d\d:\d\d:\d\d,\d{3})'
    def update(match):
        start, end = map(to_frame, match.groups())
        return stamp(shifted(start, extra)) + ' --> ' + stamp(shifted(end, extra))
    path = OUTPUT / '.sous-titres-fr.srt'
    path.write_text(re.sub(pattern, update, old))
    return path


def chapters(extra):
    sections = metadata(SOURCE)['chapters']
    path = OUTPUT / '.chapitres.ffmetadata'
    with path.open('w') as f:
        f.write(';FFMETADATA1\n')
        for i, section in enumerate(sections):
            start = shifted(round(float(section['start_time']) * FPS), extra) if i else 0
            end = shifted(round(float(section['end_time']) * FPS), extra)
            f.write(f"[CHAPTER]\nTIMEBASE=1/24\nSTART={start}\nEND={end}\ntitle={section['tags']['title']}\n")
    return path


def original_opening_noise(extra):
    """Short diegetic shoe steps and locker sound under the first insert."""
    path = OUTPUT / '.vestiaire.wav'
    randomizer = random.Random(351)
    payload = array('h')
    for i in range(extra[0]['frames'] * SAMPLES):
        t = i / 48000
        tone = 0.001 * math.sin(t * 146)
        noise = randomizer.uniform(-1, 1)
        for onset, gain in ((.31, .031), (.61, .028), (.97, .031), (1.31, .07)):
            if t >= onset:
                decay = math.exp(-43 * (t - onset))
                tone += gain * decay * (.60 * noise + .40 * math.sin((t - onset) * (1027 if gain > .04 else 416)))
        payload.extend([int(tone * 31000), int(tone * 27000)])
    with wave.open(str(path), 'wb') as io:
        io.setparams((2, 2, 48000, 0, 'NONE', 'not compressed'))
        io.writeframes(payload.tobytes())
    return path


def voice_spans():
    sections = json.loads((BASE / 'timeline.json').read_text())
    old_extra = sorted((shot['sourceFrame'], shot['frames']) for part in sections for shot in part['shots'])
    lines = json.loads((DUB / 'Hisoka-Chrollo-351-356-Kokoro-EN.json').read_text())['dialogue']
    def master_frame(seconds):
        frame = seconds * FPS
        return frame + sum(length for point, length in old_extra if point <= frame)
    return [(master_frame(line['voiceStart']), master_frame(line['voiceEnd'])) for line in lines]


def ambience_window(row, spans):
    point, length = row['decor'], row['frames']
    starts = [point - length, point]
    for start in starts:
        end = start + length
        if all(end + 2 <= a or b + 2 <= start for a, b in spans):
            return start * SAMPLES, end * SAMPLES
    raise ValueError(f'No clean ambience adjacent to insert {row["number"]}')


def audio_filter(extra):
    parts = ['[4:a:0]asetpts=N/SR/TB[intro]']
    result = ['[intro]']
    begin = 0
    spans = voice_spans()
    for i, row in enumerate(extra[1:]):
        point = row['decor'] * SAMPLES
        duration = row['frames'] * SAMPLES
        parts.append(f'[1:a:0]atrim=start_sample={begin}:end_sample={point},asetpts=N/SR/TB[a{i}]')
        fill_start, fill_end = ambience_window(row, spans)
        parts.append(f'[1:a:0]atrim=start_sample={fill_start}:end_sample={fill_end},asetpts=N/SR/TB,'
                     f'volume=0.28,afade=t=in:ss=0:ns=2400,afade=t=out:ss={duration-2400}:ns=2400[b{i}]')
        result.extend((f'[a{i}]', f'[b{i}]'))
        begin = point
    parts.append(f'[1:a:0]apad,atrim=start_sample={begin}:end_sample={original_frames * SAMPLES},asetpts=N/SR/TB[last]')
    result.append('[last]')
    parts.append(''.join(result) + f'concat=n={len(result)}:v=0:a=1[eng]')
    return ';'.join(parts)


def reader(file, scale=False):
    vf = ['-vf', 'scale=1920:1080:flags=bicubic,format=yuv420p'] if scale else []
    return ffmpeg('-threads', 6, '-i', file, '-map', '0:v:0', '-an', '-sn', *vf, '-threads', 2,
                  '-f', 'rawvideo', '-pix_fmt', 'yuv420p', 'pipe:1', stdout=sp.PIPE)


def copy_frames(source, destination, length):
    for _ in range(length):
        data = frame_read(source.stdout, FULL_BYTES)
        if destination is not None:
            destination.write(data)


def mux_writer(extra, target, bitrate):
    return ffmpeg(
        '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-video_size', '1920x1080', '-framerate', FPS,
        '-i', 'pipe:0', '-i', SOURCE, '-i', french_subtitles(extra), '-i', chapters(extra),
        '-i', original_opening_noise(extra), '-filter_complex', audio_filter(extra),
        '-map', '0:v:0', '-map', '[eng]', '-map', '2:s:0', '-map_metadata', '3', '-map_chapters', '3',
        '-c:v', 'hevc_videotoolbox', '-profile:v', 'main', '-tag:v', 'hvc1', '-b:v', f'{bitrate}k',
        '-maxrate', f'{int(bitrate * 1.5)}k', '-bufsize', f'{bitrate * 3}k', '-g', '96',
        '-spatial_aq', '1', '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', 'bt709',
        '-color_primaries', 'bt709', '-c:a', 'aac', '-b:a', '144k',
        '-metadata:s:a:0', 'language=eng', '-metadata:s:a:0', 'title=English Kokoro dub',
        '-c:s', 'mov_text', '-metadata:s:s:0', 'language=fra', '-disposition:s:0', '0',
        '-movflags', '+faststart', target, stdin=sp.PIPE)


def stream_inserts(rows, pipe):
    cue = captions()
    try:
        for row in rows:
            compile_plate(row, pipe, cue)
    finally:
        pipe.stdin.close()


def insert_reader():
    return ffmpeg(
        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-video_size', f'{NEW_W}x{NEW_H}', '-framerate', FPS,
        '-i', 'pipe:0', '-an', '-vf',
        'scale=1920:1080:flags=bicubic:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-threads', 2, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', 'pipe:1', stdin=sp.PIPE, stdout=sp.PIPE)


def splice_stream(rows, io):
    cursor = 0
    for row in rows:
        point, length = row['decor'], row['frames']
        copy_frames(io['old'], io['destination'].stdin, point - cursor)
        copy_frames(io['new'], io['destination'].stdin, length)
        cursor = point
        if row['montage'] == 'Remplacement':
            copy_frames(io['old'], None, length)
            cursor += length
        print(f"Montage {row['number']:03} · image {row['final']}", flush=True)
    copy_frames(io['old'], io['destination'].stdin, original_frames - cursor)


def splice(rows, bitrate):
    extra = [row for row in rows if row['montage'] == 'Extension']
    target = OUTPUT / ('.master-en-cours' + FINAL.suffix)
    destination = mux_writer(extra, target, bitrate)
    old, new = reader(SOURCE), insert_reader()
    with ThreadPoolExecutor(max_workers=1) as pool:
        work = pool.submit(stream_inserts, rows, new)
        try:
            splice_stream(rows, {'old': old, 'new': new, 'destination': destination})
        finally:
            destination.stdin.close()
            old.stdout.close()
            new.stdout.close()
        work.result()
        for process in (destination, old, new):
            finish(process)
    checked = metadata(target)
    video, audio, sub = checked['streams'][:3]
    expected = shifted(original_frames, extra)
    assert int(video['nb_frames']) == expected
    assert (video['width'], video['height'], video['r_frame_rate'], video['color_space']) == (1920, 1080, '24/1', 'bt709')
    assert abs(float(audio['duration']) * FPS - expected) < 1
    assert [part['tags']['title'] for part in checked['chapters']] == [f'Chapitre {n}' for n in range(351, 357)]
    assert sub['tags']['language'] == 'fra'
    target.replace(FINAL)
    return checked


def contact_sheet(rows, chapter):
    shots = [row for row in rows if row['chapter'] == chapter]
    corpus = Image.new('RGB', (1280, 202 * math.ceil(len(shots) / 4)), (21, 21, 23))
    label = ImageDraw.Draw(corpus)
    for i, row in enumerate(shots):
        x, y = 320 * (i % 4), 202 * (i // 4)
        with Image.open(PLATES / f"mix-{row['number']:03}.jpg") as still:
            corpus.paste(still, (x,y))
        label.text((x+4,y+183), f"{row['number']:03}  {row['titre']}", fill='white')
    corpus.save(OUTPUT / f'Plans-Tour-Celeste-{chapter}.jpg', quality=87)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--prises-only', action='store_true')
    parser.add_argument('--video-kbps', type=int, default=690)
    args = parser.parse_args()
    rows = analysis_rows()
    if args.prises_only:
        compile_plates(rows)
    else:
        checked = splice(rows, args.video_kbps)
    for chapter in range(351, 357):
        contact_sheet(rows, chapter)
    if args.prises_only:
        return
    report = {'output': FINAL.name, 'images': int(checked['streams'][0]['nb_frames']),
              'plans_3d': sum(r['plan3d'] for r in rows), 'plans': rows, 'streams': checked['streams'],
              'chapters': checked['chapters']}
    (OUTPUT / 'verification-240-plans.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(FINAL, flush=True)


if __name__ == '__main__':
    main()
