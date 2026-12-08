"""Assemble the Without You political cut from V5, the new coverage and the score."""

from concurrent.futures import ThreadPoolExecutor
import itertools
import json
import math
import os
from pathlib import Path
import runpy
import sys

shared = runpy.run_path(str(Path(__file__).with_name('assemble-without-you-chibi.py')))
cmd, probe, metadata, inspect_part = (
    shared[name] for name in ('cmd', 'probe', 'metadata', 'inspect_part')
)
FPS = shared['FPS']
SCALE = shared['SCALE']
STEP = shared['STEP']
COVERAGE = Path(__file__).parents[1] / 'demos/without-you-opening/politicalCoverage.json'
LENGTH = 1340
HEARING_FRAME = 700 * FPS + 22
CHAPTERS = (0, 700, 800, 860, 920, 1072, 1203, LENGTH)


def cold_palette(rgb, strength):
    red, green, blue = rgb
    light = .2126 * red + .7152 * green + .0722 * blue
    weight = min(1, light * 8) * (1 - light)
    blue_spill = .115 * strength * weight
    gain = light + strength * (.020 * math.sin(2 * math.pi * light) - .042 * weight)
    chroma = 1 - .27 * strength
    values = (gain + chroma * (red - light) - .70 * blue_spill,
              gain + chroma * (green - light) + .16 * blue_spill,
              gain + chroma * (blue - light) + blue_spill)
    return [min(1, max(0, v)) for v in values]


def grade_file(work, strength):
    path = work / f'steel-{strength}.cube'
    size = 33
    stops = [i / (size - 1) for i in range(size)]
    with path.open('w') as handle:
        handle.write(f'LUT_3D_SIZE {size}\n')
        for values in itertools.product(stops, repeat=3):
            rgb = cold_palette(values[::-1], strength)
            handle.write(' '.join(f'{v:.7f}' for v in rgb) + '\n')
    return path


def coverage_plan(work):
    assets = []
    for name, first, last in json.loads(COVERAGE.read_text()):
        offset = int(name.split('-')[0]) * FPS
        assets.append((offset + first, offset + last, work / f'{name}_{first}-{last}.mp4'))
    chibis = json.loads(shared['CUES'].read_text())
    assert assets == sorted(assets)
    for start, end, _ in assets:
        assert not any(start < cue['end'] and end > cue['start'] for cue in chibis), (start, end)
    return assets


def layer(inputs, start):
    graph = ['[0:v]setsar=1[base]']
    current = '[base]'
    for i, (left, right, _) in enumerate(inputs, start=1):
        first, last = left - start, right - start
        graph.append(f'[{i}:v]scale=in_range=pc:out_range=pc,format=yuv420p,setsar=1,'
                     f'setpts=PTS-STARTPTS+{first}/({FPS}*TB)[shot{i}]')
        graph.append(f"{current}[shot{i}]overlay=repeatlast=0:eof_action=pass:"
                     f"format=yuv420:enable='gte(n,{first+1})*lte(n,{last})'[cut{i}]")
        current = f'[cut{i}]'
    return graph, current


def grade(graph, current, palette):
    graph.append(f"{current}scale=in_range=pc:out_range=pc,format=gbrp,"
                 f"lut3d=file='{palette}':interp=trilinear,"
                 'scale=in_range=pc:out_range=pc,format=yuv420p[graded]')
    return '[graded]'


def join_boundary(graph, current, palette):
    graph.append(f'{current}split[previous][following]')
    frames = HEARING_FRAME - 700 * FPS
    graph.append(f'[previous]trim=end_frame={frames},setpts=PTS-STARTPTS[prior]')
    graph.append(f'[following]trim=start_frame={frames},setpts=PTS-STARTPTS[act]')
    grade(graph, '[act]', palette)
    graph.append('[prior][graded]concat=n=2:v=1:a=0[picture]')
    return '[picture]'


def render(config, bounds):
    at, until = bounds
    start, end = at * FPS, until * FPS
    source, work, prepared, palettes = config
    output = work / f'act-{at}.mp4'
    if output.is_file():
        inspect_part(output, end - start)
        return output, end - start
    args = ['-ss', str(at), '-threads', '2', '-i', str(source)]
    if at:
        inputs = [item for item in prepared if start <= item[0] < end]
        for left, right, clip in inputs:
            assert right <= end and clip.is_file(), clip
            inspect_part(clip, right - left)
            args.extend(['-threads', '1', '-i', str(clip)])
        graph, current = layer(inputs, start)
        palette = palettes[at]
        picture = join_boundary(graph, current, palette) if at == 700 else grade(graph, current, palette)
        args.extend(['-filter_complex_threads', '2', '-filter_complex', ';'.join(graph), '-map', picture,
                     '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads:v', '3',
                     '-pix_fmt', 'yuv420p', '-color_range', 'pc', '-colorspace', 'bt470bg'])
    else:
        args.extend(['-map', '0:v:0', '-c:v', 'copy'])
    partial = output.with_suffix('.part.mp4')
    cmd(*args, '-fps_mode', 'cfr', '-frames:v', str(end - start), '-video_track_timescale', str(SCALE), str(partial))
    inspect_part(partial, end - start)
    partial.rename(output)
    print(f'Picture {at:04d}–{until:04d} seconds', flush=True)
    return output, end - start


def audio(source, work):
    output = work / 'full-audio.m4a'
    if output.is_file():
        return output
    original = work / 'mix.part.m4a'
    # Leave headroom for the added themes without raising the production dialogue.
    cmd('-i', str(source), '-i', str(work / 'themes.wav'),
        '-filter_complex', '[0:a]volume=.978[dialogue];[1:a]aresample=48000[themes];'
        '[dialogue][themes]amix=inputs=2:duration=first:normalize=0[mix]',
        '-map', '[mix]', '-c:a', 'aac_at', '-ar', '48000', '-b:a', '320k', str(original))
    cmd('-copyts', '-i', str(original), '-map', '0:a:0', '-t', str(LENGTH), '-c', 'copy',
        '-bsf:a', f'setts=duration=min(DURATION\\,{LENGTH * 48000}-PTS)',
        '-avoid_negative_ts', 'disabled', str(output))
    assert float(metadata(output)['streams'][0]['duration']) == LENGTH
    original.unlink()
    print('Music and original dialogue mixed', flush=True)
    return output


def verify(candidate, source):
    info = metadata(candidate)
    assert float(info['format']['duration']) == LENGTH
    assert [s['codec_type'] for s in info['streams']] == ['video', 'audio', 'subtitle']
    assert all(float(s['start_time']) == 0 for s in info['streams'])
    assert float(info['streams'][1]['duration']) == LENGTH
    inspect_part(candidate, LENGTH * FPS)
    packets = probe(candidate, '-select_streams', 'v:0', '-show_entries', 'packet=pts,dts', '-of', 'csv=p=0')
    timestamps = [tuple(map(int, line.split(b','))) for line in packets.splitlines()]
    assert sorted(pts for pts, _ in timestamps) == list(range(0, LENGTH * SCALE, STEP))
    assert all(a[1] < b[1] for a, b in zip(timestamps, timestamps[1:]))
    captions = ('-select_streams', 's:0', '-show_entries', 'packet=pts,dts,duration,data_hash',
                '-show_data_hash', 'sha256', '-of', 'csv=p=0')
    assert probe(candidate, *captions) == probe(source, *captions)
    cmd('-threads', '4', '-i', str(candidate), '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-')
    print('Full decode, picture and audio timing, and original subtitles verified', flush=True)


def publish(source, work, destination):
    assert not destination.exists(), destination
    keys = shared['keyframes'](source, LENGTH * FPS)
    assert {second * FPS for second in CHAPTERS} <= set(keys)
    palettes = {second: grade_file(work, strength) for second, strength in
                [(700, 1.0), (800, .94), (860, 1.05), (920, .91), (1072, .98), (1203, 1.06)]}
    config = source, work, coverage_plan(work), palettes
    with ThreadPoolExecutor(max_workers=3) as pool:
        mixed = pool.submit(audio, source, work)
        parts = list(pool.map(lambda bounds: render(config, bounds), zip(CHAPTERS, CHAPTERS[1:])))
        soundtrack = mixed.result()
    manifest = work / 'political-picture.ffconcat'
    manifest.write_text('ffconcat version 1.0\n' + ''.join(
        f"file '{piece}'\nduration {count / FPS:.9f}\n" for piece, count in parts))
    output = work / 'master.mp4'
    cmd('-copyts', '-f', 'concat', '-safe', '0', '-i', str(manifest),
        '-i', str(soundtrack), '-i', str(source), '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0',
        '-map_metadata', '2', '-c', 'copy', '-metadata:s:a:0', 'language=eng',
        '-avoid_negative_ts', 'disabled', '-video_track_timescale', str(SCALE), '-movflags', '+faststart', str(output))
    verify(output, source)
    os.link(output, destination)
    output.unlink()
    print(destination, flush=True)


if __name__ == '__main__':
    publish(*(Path(arg).resolve() for arg in sys.argv[1:]))
