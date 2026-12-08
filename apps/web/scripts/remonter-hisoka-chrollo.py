"""Recut a chapter around its original gestures and spoken cues."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction
import importlib
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import wave

import numpy as np

plan = importlib.import_module('plan-hisoka-chrollo-master')
SOURCE, FPS = plan.SOURCE, plan.FPS
RATE = 48000
SAMPLES = RATE // FPS
WIDTH, HEIGHT = 1920, 1080
APERTURE_TOP, APERTURE_HEIGHT = 50, 940
FF = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror']
ENCODER = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-tune', 'animation',
           '-threads', '3', '-g', '120', '-keyint_min', '1', '-bf', '0', '-sc_threshold', '0',
           '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
           '-colorspace', 'bt709', '-color_range', 'tv', '-video_track_timescale', '24000']


def ffmpeg(args):
    subprocess.run([*FF, '-y', *map(str, args)], check=True)


def probe(file):
    command = ['ffprobe', '-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', str(file)]
    return json.loads(subprocess.check_output(command))


def seconds(frame):
    return f'{frame / FPS:.9f}'


def inputs(chapter):
    markers = plan.ffprobe()[chapter - 351]
    origin, end = (round(Fraction(markers[label]) * FPS) for label in ('start_time', 'end_time'))
    length = end - origin
    takes = json.loads((plan.DEMO / 'shots' / f'{chapter}-raccords.json').read_text())
    assert len(takes) == len({take['id'] for take in takes}) == 20
    dialogue = json.loads(SOURCE.with_suffix('.json').read_text())['dialogue']
    cursor = 0
    for take in takes:
        start, stop = take['in'], take['out']
        assert cursor <= start < stop <= length, take['id']
        assert 0 <= take['extra'] <= (stop - start) * .75, take['id']
        if take['extra']:
            assert not any(line['voiceStart'] < (origin + stop) / FPS and
                           line['voiceEnd'] > (origin + start) / FPS
                           for line in dialogue if 'voiceEnd' in line), take['id']
        cursor = stop
    return takes, (origin, end)


def boundaries(takes, length):
    points = {0, length}
    points.update(take[key] for take in takes for key in ('in', 'out'))
    return sorted(points)


def base_parts(points, work, origin):
    cut_times = ','.join(map(seconds, points[1:-1]))
    ffmpeg(['-threads', '4', '-ss', seconds(origin), '-i', SOURCE, '-map', '0:v:0', '-an', '-sn', '-map_chapters', '-1',
            '-frames:v', points[-1], *ENCODER, '-force_key_frames', cut_times, '-f', 'segment',
            '-segment_times', cut_times, '-segment_time_delta', '0.020833333', '-reset_timestamps', '1',
            '-segment_format_options', 'video_track_timescale=24000', work / 'source-%03d.mp4'])
    files = [work / f'source-{index:03d}.mp4' for index in range(len(points) - 1)]
    assert [int(probe(file)['streams'][0]['nb_frames']) for file in files] == [
        y - x for x, y in zip(points, points[1:])]
    return files


def reframing(take, length):
    zoom = take['zoom']
    w = round(WIDTH / zoom / 2) * 2
    h = round(APERTURE_HEIGHT / zoom / 2) * 2
    limits = (WIDTH - w, APERTURE_HEIGHT - h)
    dims = (WIDTH, APERTURE_HEIGHT)
    result = []
    for index, offset in enumerate((w / 2, h / 2)):
        start = round(take['from'][index] * dims[index] - offset)
        end = round(take['to'][index] * dims[index] - offset)
        result.append(f"clip({start}+({end - start})*n/{length - 1},0,{limits[index]})")
    x, y = result
    return f"crop={w}:{h}:'{x}':'{y}',scale={WIDTH}:{APERTURE_HEIGHT}:flags=lanczos"


def picture_graph(take):
    original = take['out'] - take['in']
    count = original + take['extra']
    timing = 'setpts=PTS-STARTPTS'
    if take['extra']:
        # Pad the decode so the last interpolated frame retains the original end pose.
        rate = (count - 1) / (original - 1)
        timing = f'tpad=stop_mode=clone:stop=4,setpts=(PTS-STARTPTS)*{rate:.9f},minterpolate=fps=24:mi_mode=blend'
    return (f'[0:v]trim=end_frame={original},{timing},split[camera][mask];'
            f'[camera]crop={WIDTH}:{APERTURE_HEIGHT}:0:{APERTURE_TOP},{reframing(take, count)}[insert];'
            f'[mask][insert]overlay=0:{APERTURE_TOP}:shortest=1[out]')


def render_take(item):
    take, work, origin = item
    file = work / f"{take['id']}.mp4"
    count = take['out'] - take['in'] + take['extra']
    ffmpeg(['-threads', '2', '-ss', seconds(origin + take['in']), '-i', SOURCE, '-filter_complex_threads', '2',
            '-filter_complex', picture_graph(take), '-map', '[out]', '-an', '-sn', '-map_chapters', '-1',
            '-frames:v', count, *ENCODER, file])
    assert int(probe(file)['streams'][0]['nb_frames']) == count, take['id']
    print(f"{take['id']}  {count} images", flush=True)
    return file


def stretch_audio(original, size):
    command = [*FF, '-f', 's16le', '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0',
               '-af', f'atempo={len(original) / size:.9f},apad=whole_len={size},atrim=end_sample={size}',
               '-f', 's16le', 'pipe:1']
    data = subprocess.check_output(command, input=original.tobytes())
    result = np.frombuffer(data, dtype='<i2').reshape(-1, 2).copy()
    assert len(result) == size
    # Restore the waveform on the boundaries where the original soundtrack resumes.
    edge = 480
    fade = np.linspace(0, 1, edge)[:, None]
    result[:edge] = np.round(original[:edge] * (1 - fade) + result[:edge] * fade)
    result[-edge:] = np.round(result[-edge:] * (1 - fade) + original[-edge:] * fade)
    return result.tobytes()


def soundtrack(takes, source_span, file):
    origin, end = source_span
    length = end - origin
    trim = f'aresample={RATE},atrim=start_sample={origin * SAMPLES}:end_sample={end * SAMPLES},asetpts=PTS-STARTPTS'
    cue = [*FF, '-i', str(SOURCE), '-map', '0:a:0', '-af', trim, '-t', seconds(length), '-ac', '2',
           '-ar', str(RATE), '-f', 's16le', 'pipe:1']
    data = np.frombuffer(subprocess.check_output(cue), dtype='<i2').reshape(-1, 2)
    assert len(data) == length * SAMPLES, (len(data), length * SAMPLES)
    with wave.open(str(file), 'wb') as target:
        target.setparams((2, 2, RATE, 0, 'NONE', ''))
        cursor = 0
        for take in takes:
            if not take['extra']:
                continue
            start, stop = (take[key] * SAMPLES for key in ('in', 'out'))
            target.writeframesraw(data[cursor:start].tobytes())
            target.writeframesraw(stretch_audio(data[start:stop], stop - start + take['extra'] * SAMPLES))
            cursor = stop
        target.writeframesraw(data[cursor:].tobytes())
    return file


def montage(points, table, work):
    cuts = table['cuts']
    names = ['ffconcat version 1.0']
    for file, left, right in zip(table['base'], points, points[1:]):
        recorded, count = cuts.get(left, (file, right - left))
        names += [f"file '{recorded.name}'", f'duration {seconds(count)}']
    manifest = work / 'picture.ffconcat'
    manifest.write_text('\n'.join(names) + '\n')
    return manifest


def completed_manifest(takes, source_span, chapter):
    offset = 0
    placed = []
    for take in takes:
        count = take['out'] - take['in'] + take['extra']
        placed.append({**take, 'masterIn': take['in'] + offset, 'frames': count})
        offset += take['extra']
    original_start, original_end = source_span
    length = original_end - original_start
    return {'chapter': chapter, 'fps': FPS, 'originalStartFrame': original_start,
            'originalFrames': length, 'frames': length + offset, 'takes': placed}


def caption_frame(stamp):
    hours, minutes, seconds, millis = map(int, re.split('[:,]', stamp))
    return ((hours * 3600 + minutes * 60 + seconds) * 1000 + millis) * FPS / 1000


def caption_stamp(frame, takes):
    added = sum(take['extra'] * min(1, max(0, (frame - take['in']) / (take['out'] - take['in'])))
                for take in takes)
    millis = round((frame + added) * 1000 / FPS)
    return f'{millis // 3600000:02}:{millis // 60000 % 60:02}:{millis // 1000 % 60:02},{millis % 1000:03}'


def caption_options(source_span, takes, work):
    if not any(stream['codec_type'] == 'subtitle' for stream in probe(SOURCE)['streams']):
        return [], []
    content = subprocess.check_output([*FF, '-i', str(SOURCE), '-map', '0:s:0',
                                       '-f', 'srt', 'pipe:1'], text=True)
    origin, end = source_span
    cues = []
    for block in content.strip().split('\n\n') if content.strip() else []:
        _, timestamps, body = block.split('\n', 2)
        start, stop = map(caption_frame, timestamps.split(' --> '))
        start, stop = max(origin, start), min(end, stop)
        if start < stop:
            first, last = (caption_stamp(frame - origin, takes) for frame in (start, stop))
            cues.append(f'{len(cues) + 1}\n{first} --> {last}\n{body}')
    if not cues:
        return [], []
    captions = work / 'sous-titres-fr.srt'
    captions.write_text('\n\n'.join(cues) + '\n', encoding='utf-8')
    return (['-i', captions], ['-map', '2:s:0', '-c:s', 'mov_text',
                               '-metadata:s:s:0', 'language=fra', '-disposition:s:0', '0'])


def main(chapter):
    output = plan.OUTPUT / f'reprise-{chapter}'
    movie = output / f'Hisoka-Chrollo-Chapitre-{chapter}-Remonte-EN.mp4'
    output.mkdir(exist_ok=True)
    takes, source_span = inputs(chapter)
    origin, end = source_span
    length = end - origin
    points = boundaries(takes, length)
    with TemporaryDirectory(dir=output) as stage:
        work = Path(stage)
        with ThreadPoolExecutor(max_workers=4) as pool:
            base = pool.submit(base_parts, points, work, origin)
            audio = pool.submit(soundtrack, takes, source_span, work / 'son.wav')
            inserts = list(pool.map(render_take, ((take, work, origin) for take in takes)))
            cuts = {take['in']: (file, take['out'] - take['in'] + take['extra'])
                    for take, file in zip(takes, inserts)}
            edit = montage(points, {'base': base.result(), 'cuts': cuts}, work)
            audio_file = audio.result()
        temp = work / movie.name
        caption_input, caption_output = caption_options(source_span, takes, work)
        ffmpeg(['-f', 'concat', '-safe', '0', '-i', edit, '-i', audio_file, *caption_input,
                '-map', '0:v:0', '-map', '1:a:0', *caption_output,
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-metadata:s:a:0', 'language=eng',
                '-metadata', f'title=Hisoka vs Chrollo — Chapitre {chapter} remonté',
                '-movflags', '+faststart', '-video_track_timescale', '24000', temp])
        computed = completed_manifest(takes, source_span, chapter)
        video, english = probe(temp)['streams'][:2]
        assert int(video['nb_frames']) == computed['frames'], video['nb_frames']
        assert abs(float(english['duration']) - computed['frames'] / FPS) < 1 / FPS
        temp.replace(movie)
    (output / f'montage-{chapter}.json').write_text(json.dumps(computed, ensure_ascii=False, indent=2) + '\n')
    print(f"Chapitre {chapter} · {computed['frames']} images · {seconds(computed['frames'])} s", flush=True)


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('chapter', nargs='?', type=int, default=351, choices=(351, 352, 353, 354, 355, 356))
    main(args.parse_args().chapter)
