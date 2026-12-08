"""Conform the escape edit to the 24 fps master and preserve the English subtitles."""

from concurrent.futures import ThreadPoolExecutor
import json
import math
import os
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

DEMO = Path(__file__).parents[1] / 'demos/without-you-opening'
EDIT = json.loads((DEMO / 'escapeEdit.json').read_text())
FPS = EDIT['fps']
START, LENGTH = EDIT['start'], EDIT['duration']
SCALE = 12288
RATE = 48000
TITLE_FONT = '/System/Library/Fonts/Avenir Next.ttc'
CLOCK_FONT = '/System/Library/Fonts/Menlo.ttc'
MATTE = '0x0d1015'
WIDTH, HEIGHT = 1920, 1080
NEUTRAL = '0x09090c'
ENCODE = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-threads:v', '4',
          '-pix_fmt', 'yuv420p', '-color_range', 'pc', '-colorspace', 'bt470bg',
          '-video_track_timescale', str(SCALE)]
FFMPEG = ['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', '-xerror', '-y']
# Each panel is x, y, width, height. The lead image gets most of the available space.
PANELS = {
    1: [(0, 110, 1920, 860)],
    2: [(0, 160, 1096, 760), (1104, 160, 816, 760)],
    3: [(0, 170, 1272, 740), (1280, 170, 640, 366), (1280, 544, 640, 366)],
    4: [(0, 110, 956, 426), (964, 110, 956, 426), (0, 544, 956, 426), (964, 544, 956, 426)],
}


def run(args):
    subprocess.run(FFMPEG + args, check=True)


def ffprobe(path, args):
    return subprocess.check_output(['ffprobe', '-v', 'error', *args, str(path)])


def expected_stream(path, frames):
    raw = ffprobe(path, ['-select_streams', 'v:0', '-show_streams', '-of', 'json'])
    stream = json.loads(raw)['streams'][0]
    assert (
        stream['width'], stream['height'], stream['time_base'], stream['nb_frames']
    ) == (WIDTH, HEIGHT, '1/12288', str(frames)), (path, stream)
    assert float(stream['start_time']) == 0, (path, stream)
    return stream


def conform_sources(work, source):
    before, base, after = (work / (name + '.mp4') for name in ('before', 'base', 'after'))
    total = int(json.loads(ffprobe(source, ['-show_format', '-of', 'json']))['format']['duration'].split('.')[0])
    tail = total - START - LENGTH
    for file, at, frames in [(before, 0, START * FPS), (base, START, LENGTH * FPS), (after, START + LENGTH, tail * FPS)]:
        if not file.exists():
            run(['-ss', str(at), '-i', str(source), '-map', '0:v:0', '-frames:v', str(frames),
                 '-c:v', 'copy', '-video_track_timescale', str(SCALE), str(file)])
        expected_stream(file, frames)
    return total


def picture_ranges():
    at = 0
    for start, end, angles, _ in EDIT['cuts']:
        start, end = round(start * FPS), round(end * FPS)
        assert at <= start < end <= LENGTH * FPS
        if start > at:
            yield at, start, ['main']
        yield start, end, angles
        at = end
    if at < LENGTH * FPS:
        yield at, LENGTH * FPS, ['main']


def location_overlay(work, angles, panels):
    named = [(EDIT['locations'][angle], panel) for angle, panel in zip(angles, panels) if angle in EDIT['locations']]
    if not named:
        return None
    name = '-'.join(angles)
    image = Image.new('RGBA', (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype(TITLE_FONT, 20)
    for title, (x, y, _, _) in named:
        width = math.ceil(draw.textlength(title, font=font))
        draw.rectangle((x + 18, y + 18, x + width + 42, y + 53), fill=(13, 16, 21, 231))
        draw.text((x + 30, y + 23), title, font=font, fill=(244, 234, 210, 255))
    path = work / f'location-{name}.png'
    image.save(path)
    return path


def frame_filters(angle, panel, full):
    _, _, width, height = panel
    trim = 'setpts=PTS-STARTPTS'
    source = trim + (',crop=1920:860:0:110' if angle == 'main' and not full else '')
    if angle != 'main' and full:
        source += ',crop=1920:860:0:110'
    if full:
        if angle != 'main':
            source += f',pad={WIDTH}:{HEIGHT}:0:110:color={NEUTRAL}'
        return source + ',setsar=1'
    return (source + f',scale={width}:{height}:force_original_aspect_ratio=increase:'
            f'force_divisible_by=2:out_range=pc,crop={width}:{height},setsar=1')


def graph_for(angles, panels, has_labels):
    full = len(angles) == 1
    graph = [
        f'[{index}:v]{frame_filters(angle, panel, full)}[v{index}]'
        for index, (angle, panel) in enumerate(zip(angles, panels))
    ]
    if full:
        return graph[0].replace('[v0]', '[picture]')
    rows = ''.join(f'[v{index}]' for index in range(len(angles)))
    layout = '|'.join(f'{x}_{y - panels[0][1]}' for x, y, _, _ in panels)
    out = 'windows' if has_labels else 'picture'
    graph.append(f'{rows}xstack=inputs={len(angles)}:layout={layout}:fill={MATTE},'
                 f'pad={WIDTH}:{HEIGHT}:0:{panels[0][1]}:color={MATTE}[{out}]')
    if has_labels:
        graph.append(f'[windows][{len(angles)}:v]overlay=0:0:format=yuv420[picture]')
    return ';'.join(graph)


def compose(work, shot):
    start, end, angles = shot
    frames = end - start
    destination = work / f'picture-{start:04d}-{end:04d}.mp4'
    if destination.exists():
        expected_stream(destination, frames)
        return destination, frames
    panels = PANELS[len(angles)]
    args = []
    for angle in angles:
        if angle == 'main':
            args.extend(['-ss', f'{start / FPS:.9f}', '-threads', '2', '-i', str(work / 'base.mp4')])
        else:
            file = work / f'{angle}-{start}-{end}.mp4'
            args.extend(['-threads', '2', '-i', str(file)])
    label = location_overlay(work, angles, panels)
    if label:
        args.extend(['-i', str(label)])
    temp = destination.with_suffix('.part.mp4')
    run([*args, '-filter_complex_threads', '1', '-filter_complex',
         graph_for(angles, panels, label is not None), '-map', '[picture]',
         '-frames:v', str(frames), *ENCODE, str(temp)])
    expected_stream(temp, frames)
    temp.rename(destination)
    return destination, frames


def clock_images(work):
    dest = work / 'clock'
    dest.mkdir(exist_ok=True)
    title_font = ImageFont.truetype(TITLE_FONT, 30)
    clock_font = ImageFont.truetype(CLOCK_FONT, 40)
    for tick in range(LENGTH * 2):
        elapsed = tick / 2
        image = Image.new('RGBA', (WIDTH, 110))
        draw = ImageDraw.Draw(image)
        if elapsed < 4:
            draw.text((59, 38), EDIT['title'], font=title_font, fill=(229, 219, 196, 255))
        if any(begin <= elapsed < end for begin, end in EDIT['clock']):
            remaining = 0 if elapsed == LENGTH - 0.5 else math.ceil(LENGTH - elapsed)
            minutes, seconds = divmod(remaining, 60)
            draw.text((WIDTH - 58, 28), f'{minutes:02}:{seconds:02}', anchor='rt',
                      font=clock_font, fill=(239, 218, 174, 255))
            line_width = round(123 * (remaining / LENGTH))
            draw.rectangle((WIDTH - 181, 87, WIDTH - 58, 89), fill=(96, 83, 67, 255))
            draw.rectangle((WIDTH - 181, 87, WIDTH - 181 + line_width, 89), fill=(224, 186, 126, 255))
        image.save(dest / f'{tick:03}.png')
    return dest


def concat_list(manifest, pieces):
    text = 'ffconcat version 1.0\n'
    for path, frames in pieces:
        text += f"file '{path}'\nduration {frames / FPS:.9f}\n"
    manifest.write_text(text)
    return ['-f', 'concat', '-safe', '0', '-i', str(manifest)]


def cut_escape(work):
    with ThreadPoolExecutor(max_workers=3) as pool:
        parts = list(pool.map(lambda shot: compose(work, shot), picture_ranges()))
    print(f'{len(parts)} cuts conformed', flush=True)
    manifest = concat_list(work / 'edit.ffconcat', parts)
    clock = clock_images(work)
    video = work / 'escape-picture.mp4'
    run([*manifest, '-framerate', '2', '-i', str(clock / '%03d.png'), '-filter_complex_threads', '2',
         '-filter_complex', '[0:v][1:v]overlay=0:0:format=yuv420[stamped]', '-map', '[stamped]',
         '-frames:v', str(LENGTH * FPS), *ENCODE, str(video)])
    expected_stream(video, LENGTH * FPS)
    return video


def replace_music(work, source, total):
    audio = work / 'full-audio.m4a'
    original_end = (START + LENGTH) * RATE
    overlay_start = START * RATE
    graph = (
        f'[0:a]asplit[prefix][suffix];[prefix]atrim=end_sample={overlay_start},asetpts=N/SR/TB[first];'
        f'[suffix]atrim=start_sample={original_end}:end_sample={total * RATE},asetpts=N/SR/TB[last];'
        '[1:a]asetpts=N/SR/TB[escape];[first][escape][last]concat=n=3:v=0:a=1[mixed]'
    )
    run(['-i', str(source), '-i', str(work / 'escape-mix.wav'), '-filter_complex', graph,
         '-map', '[mixed]', '-c:a', 'aac', '-b:a', '320k', '-ar', str(RATE), str(audio)])
    return audio


def packet_list(path, stream, fields):
    return ffprobe(path, ['-select_streams', stream, '-show_entries', f'packet={fields}',
                          '-show_data_hash', 'sha256', '-of', 'csv=p=0'])


def verify(output, source, duration):
    assert float(expected_stream(output, duration * FPS)['duration']) == duration
    picture = packet_list(output, 'v:0', 'pts,dts')
    packets = [tuple(map(int, line.split(b','))) for line in picture.splitlines()]
    assert sorted(pts for pts, _ in packets) == list(range(0, duration * SCALE, SCALE // FPS))
    assert all(before[1] < after[1] for before, after in zip(packets, packets[1:]))
    subtitle = 'pts,dts,duration,data_hash'
    assert packet_list(output, 's:0', subtitle) == packet_list(source, 's:0', subtitle)
    streams = json.loads(ffprobe(output, ['-show_streams', '-of', 'json']))['streams']
    assert int(streams[1]['sample_rate']) == RATE and float(streams[1]['duration']) == duration
    print('Picture, audio length and subtitle packets verified. Decoding the full video.', flush=True)
    run(['-threads', '4', '-i', str(output), '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'])


def publish(work, source, destination):
    if destination.exists():
        raise FileExistsError(destination)
    total = conform_sources(work, source)
    video = work / 'escape-picture.mp4'
    track = work / 'full-audio.m4a'
    expected_stream(video, LENGTH * FPS)
    inputs = concat_list(work / 'full-picture.ffconcat', [
        (work / 'before.mp4', START * FPS),
        (video, LENGTH * FPS),
        (work / 'after.mp4', (total - START - LENGTH) * FPS),
    ])
    output = work / 'master.mp4'
    audio_end = f'setts=duration=min(DURATION\\,{total * RATE}-PTS)'
    run(['-copyts', *inputs, '-i', str(track), '-i', str(source), '-map', '0:v:0', '-map', '1:a:0',
         '-map', '2:s:0', '-map_metadata', '2', '-c', 'copy', '-bsf:a', audio_end,
         '-metadata:s:a:0', 'language=eng',
         '-avoid_negative_ts', 'disabled', '-video_track_timescale', str(SCALE), '-movflags', '+faststart',
         str(output)])
    verify(output, source, total)
    os.link(output, destination)
    output.unlink()
    print(destination, flush=True)


def master(work, source, destination):
    if destination.exists():
        raise FileExistsError(destination)
    total = conform_sources(work, source)
    with ThreadPoolExecutor(max_workers=2) as pool:
        audio = pool.submit(replace_music, work, source, total)
        cut_escape(work)
        audio.result()
    publish(work, source, destination)


if __name__ == '__main__':
    args = sys.argv[1:]
    action = publish if args[:1] == ['--finish-only'] else master
    paths = args[1:] if action is publish else args
    action(*(Path(arg).resolve() for arg in paths))
