"""Place the chibi graphics over their exact frames and remux the master audio and subtitles."""

from bisect import bisect_left, bisect_right
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import subprocess
import sys

CUES = Path(__file__).parents[1] / 'demos/without-you-opening/chibi/cues.json'
FPS = 24
SCALE = 12288
STEP = SCALE // FPS
BAR = 110
FFMPEG = ['ffmpeg', '-nostdin', '-hide_banner', '-v', 'error', '-xerror', '-y']
ENCODE = [
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-threads:v', '3',
    '-pix_fmt', 'yuv420p', '-color_range', 'pc', '-colorspace', 'bt470bg',
]
# x, y, width, height in the 1920 × 1080 master.
LAYOUT = {
    'full': (0, BAR, 1920, 860),
    'right': (844, 144, 1048, 470),
    'left': (28, 144, 1048, 470),
    'lower-left': (26, 512, 980, 440),
    'reveal': (926, 134, 966, 434),
}


def cmd(*args):
    subprocess.run([*FFMPEG, *args], check=True)


def probe(path, *args):
    return subprocess.check_output(['ffprobe', '-v', 'error', *args, str(path)])


def metadata(path):
    return json.loads(probe(path, '-show_streams', '-show_format', '-of', 'json'))


def keyframes(source, frames):
    raw = probe(source, '-select_streams', 'v:0', '-show_entries', 'packet=pts,flags', '-of', 'csv=p=0')
    keys = sorted(int(pts) // STEP for pts, flags in (line.split(b',') for line in raw.splitlines()) if b'K' in flags)
    assert keys[0] == 0
    return [*keys, frames]


def shots(cues, keys):
    marked = []
    for cue in cues:
        start, end = cue['start'], cue['end']
        assert 0 <= start < end <= keys[-1], cue['id']
        left = keys[bisect_right(keys, start) - 1]
        right = keys[bisect_left(keys, end)]
        if marked and marked[-1][1] >= left:
            old_start, old_end, items = marked.pop()
            marked.append((old_start, max(old_end, right), [*items, cue]))
        else:
            marked.append((left, right, [cue]))
    cursor = 0
    for left, right, items in marked:
        if cursor < left:
            yield cursor, left, []
        yield left, right, items
        cursor = right
    if cursor < keys[-1]:
        yield cursor, keys[-1], []


def layer_graph(cues, start):
    graph = []
    source = '[0:v]'
    for i, cue in enumerate(cues, 1):
        x, y, width, height = LAYOUT[cue.get('layout', 'full')]
        offset = cue['start'] - start
        size = cue['end'] - cue['start']
        clear = cue.get('clear')
        if clear:
            py = 0 if clear == 'top' else 1080 - BAR
            sample = 1080 - BAR - py
            graph.append(f'{source}split[full{i}][strip{i}]')
            graph.append(f'[strip{i}]crop=1920:{BAR}:0:{sample}[blank{i}]')
            graph.append(f"[full{i}][blank{i}]overlay=y={py}:format=yuv420:"
                         f"enable='between(n,{offset+1},{offset+size})'[clean{i}]")
            source = f'[clean{i}]'
        fade = 3 if cue['id'] == 'without-you' else 4
        tail = size - fade - 1
        graph.append(
            f'[{i}:v]scale={width}:{height}:out_range=pc,setsar=1,format=yuva420p,'
            f'fade=t=in:s=0:n={fade}:alpha=1,fade=t=out:s={tail}:n={fade}:alpha=1,'
            f'setpts=PTS-STARTPTS+{offset}/({FPS}*TB)[tile{i}]'
        )
        graph.append(f"{source}[tile{i}]overlay=x={x}:y={y}:format=yuv420:"
                     f"repeatlast=0:eof_action=pass:enable='between(n,{offset+1},{offset+size})'[composite{i}]")
        source = f'[composite{i}]'
    graph.append(source + 'format=yuv420p[picture]')
    return ';'.join(graph)


def inspect_part(path, frames):
    stream = metadata(path)['streams'][0]
    info = (stream['codec_name'], stream['width'], stream['height'], stream['time_base'])
    assert info == ('h264', 1920, 1080, f'1/{SCALE}'), (path, info)
    assert int(stream['nb_frames']) == frames and float(stream['start_time']) == 0, (path, stream)
    assert abs(float(stream['duration']) - frames / FPS) < 1e-5, (path, stream)
    return stream


def render(source, work, part):
    start, end, cues = part
    path = work / f'master-part-{start:05}-{end:05}.mp4'
    count = end - start
    if path.exists():
        inspect_part(path, count)
        return path, count
    original = ['-ss', f'{start/FPS:.9f}', '-threads', '2', '-i', str(source)]
    if cues:
        graphics = []
        for cue in cues:
            clip = work / (cue['id'] + '.mp4')
            assert int(metadata(clip)['streams'][0]['nb_frames']) == cue['end'] - cue['start'], cue['id']
            graphics.extend(['-threads', '1', '-i', str(clip)])
        encode = [*graphics, '-filter_complex_threads', '1', '-filter_complex', layer_graph(cues, start),
                  '-map', '[picture]', *ENCODE]
    else:
        encode = ['-map', '0:v:0', '-c:v', 'copy']
    temp = path.with_suffix('.part.mp4')
    cmd(*original, *encode, '-frames:v', str(count), '-video_track_timescale', str(SCALE), str(temp))
    inspect_part(temp, count)
    temp.rename(path)
    if cues:
        print('Inserted', ', '.join(cue['id'] for cue in cues), flush=True)
    return path, count


def verify_timeline(candidate, source, frames):
    assert inspect_part(candidate, frames)['r_frame_rate'] == '24/1'
    packets = probe(candidate, '-select_streams', 'v:0', '-show_entries', 'packet=pts,dts', '-of', 'csv=p=0')
    stamps = [tuple(map(int, line.split(b','))) for line in packets.splitlines()]
    assert sorted(pts for pts, _ in stamps) == list(range(0, frames * STEP, STEP))
    assert all(a[1] < b[1] for a, b in zip(stamps, stamps[1:]))
    for stream in ('a:0', 's:0'):
        args = ['-select_streams', stream, '-show_entries', 'packet=pts,dts,duration,data_hash',
                '-show_data_hash', 'sha256', '-of', 'csv=p=0']
        assert probe(candidate, *args) == probe(source, *args), stream
    print('Frame timing checked, audio and subtitles packet-identical. Decoding complete master.', flush=True)
    cmd('-threads', '4', '-i', str(candidate), '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-')


def master(source, work, destination):
    assert not destination.exists(), destination
    frames = int(metadata(source)['streams'][0]['nb_frames'])
    cues = json.loads(CUES.read_text())
    assert all(a['end'] <= b['start'] for a, b in zip(cues, cues[1:]))
    assert len({cue['id'] for cue in cues}) == len(cues)
    parts = list(shots(cues, keyframes(source, frames)))
    with ThreadPoolExecutor(max_workers=3) as pool:
        pictures = list(pool.map(lambda part: render(source, work, part), parts))
    assert sum(count for _, count in pictures) == frames
    manifest = work / 'master-picture.ffconcat'
    manifest.write_text('ffconcat version 1.0\n' + ''.join(
        f"file '{piece}'\nduration {count / FPS:.9f}\n" for piece, count in pictures
    ))
    output = work / 'master.mp4'
    cmd('-copyts', '-f', 'concat', '-safe', '0', '-i', str(manifest), '-i', str(source),
        '-map', '0:v:0', '-map', '1:a:0', '-map', '1:s:0', '-map_metadata', '1', '-c', 'copy',
        '-avoid_negative_ts', 'disabled', '-video_track_timescale', str(SCALE), '-movflags', '+faststart',
        str(output))
    verify_timeline(output, source, frames)
    os.link(output, destination)
    output.unlink()
    print(f'{len(cues)} animated inserts. {destination}', flush=True)


if __name__ == '__main__':
    master(*(Path(arg).resolve() for arg in sys.argv[1:]))
