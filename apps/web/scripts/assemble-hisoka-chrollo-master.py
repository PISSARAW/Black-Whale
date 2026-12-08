"""Frame-accurate edit of the new Grand Écran dub with the 120 film takes."""

from concurrent.futures import ThreadPoolExecutor
import argparse
import importlib
import json
from pathlib import Path
import re
import subprocess

plan = importlib.import_module('plan-hisoka-chrollo-master')
sound = importlib.import_module('hisoka-chrollo-master-audio')
stream = importlib.import_module('hisoka-chrollo-master-stream')
SOURCE, OUTPUT, BASE, FPS = plan.SOURCE, plan.OUTPUT, plan.BASE, plan.FPS
WORK = OUTPUT / '.montage'
SCORE = BASE / 'apps/web/static/audio/clash/heavens-arena.mp3'
FINAL = OUTPUT / 'Hisoka-Chrollo-351-356-Master-120-Plans-EN.mp4'
RACCORDS = OUTPUT / 'Hisoka-Chrollo-351-356-Master-120-Raccords-EN.mp4'
DECOR = OUTPUT / 'Hisoka-Chrollo-351-356-Master-120-Raccords-Decor-EN.mp4'
RATE = '7000k'
COLOUR = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']
ENCODE = ['-c:v', 'h264_videotoolbox', '-allow_sw', '1', '-b:v', RATE, '-g', '144',
          '-bf', '0', '-profile:v', 'high', '-pix_fmt', 'yuv420p', *COLOUR]


def run(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-y', *map(str, args)], check=True)


def show(path):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', str(path),
    ]))


def read_sections(selected):
    return [json.loads((OUTPUT / f'timeline-{n}.json').read_text()) for n in selected]


def bounds(section):
    return sorted({section['sourceStartFrame'], section['sourceEndFrame'],
                   *(shot['sourceFrame'] for shot in section['shots'])})


def time(frame):
    return f'{frame / FPS:.9f}'


def base_parts(section):
    points = bounds(section)
    start, end = points[0], points[-1]
    destination = WORK / f"base-{section['chapter']}"
    destination.mkdir(exist_ok=True)
    files = [destination / f'{i:02d}.mp4' for i in range(len(points) - 1)]
    expected = [last - first for first, last in zip(points, points[1:])]
    if all(path.is_file() for path in files):
        verify_frames(files, expected)
        return files
    cuts = ','.join(time(n - start) for n in points[1:-1])
    run('-ss', time(start), '-i', SOURCE, '-map', '0:v:0', '-map_chapters', -1,
        '-frames:v', end - start, '-an', '-sn', *ENCODE, '-force_key_frames', cuts,
        '-f', 'segment', '-segment_times', cuts, '-segment_time_delta', '0.020833333',
        '-reset_timestamps', '1', '-segment_format_options', 'video_track_timescale=24000',
        destination / '%02d.mp4')
    verify_frames(files, expected)
    print(f"{section['chapter']}: {len(files)} intervalles source vérifiés", flush=True)
    return files


def verify_frames(files, lengths):
    observed = [int(show(f)['streams'][0]['nb_frames']) for f in files]
    assert observed == lengths, (list(zip(files, observed, lengths)))


def shot_file(shot):
    origin = OUTPUT / 'prises-film' / f"{shot['id']}.h264"
    assert origin.is_file() and origin.stat().st_size, origin
    video = WORK / f"{shot['id']}.mp4"
    if not video.is_file() or video.stat().st_mtime_ns < origin.stat().st_mtime_ns:
        run('-r', FPS, '-f', 'h264', '-i', origin, '-map', '0:v:0', '-c:v', 'copy',
            '-video_track_timescale', '24000', video)
    stream = show(video)['streams'][0]
    assert (stream['width'], stream['height']) == (1920, 1080), video
    assert int(stream['nb_frames']) == shot['frames'], (video, stream['nb_frames'], shot['frames'])
    return video


def ordered_parts(section, aliases):
    cuts = bounds(section)
    parts = iter(base_parts(section))
    grouped = {cut: [] for cut in cuts}
    for shot in section['shots']:
        grouped[shot['sourceFrame']].append(aliases[shot['id']])
    for cut in cuts[:-1]:
        yield from grouped[cut]
        yield next(parts)
    assert not grouped[cuts[-1]]


def write_concat(sections, aliases):
    path = WORK / 'edit.ffconcat'
    videos = [item for section in sections for item in ordered_parts(section, aliases)]
    lines = ['ffconcat version 1.0'] + [f"file '{video.name}'" if video.parent == WORK
                                         else f"file '{video.relative_to(WORK)}'" for video in videos]
    path.write_text('\n'.join(lines) + '\n')
    return path


def chapter_metadata(sections):
    end = 0
    lines = [';FFMETADATA1', 'title=Hisoka vs Chrollo — Master 120 plans']
    for item in sections:
        count = item['sourceEndFrame'] - item['sourceStartFrame']
        duration = count + sum(shot['frames'] for shot in item['shots'])
        lines.extend(['[CHAPTER]', 'TIMEBASE=1/24', f'START={end}', f'END={end + duration}',
                      f"title=Chapitre {item['chapter']}"])
        end += duration
    path = WORK / 'chapitres.ffmetadata'
    path.write_text('\n'.join(lines) + '\n')
    return path, end


def timestamp(value):
    h, m, seconds, millis = map(int, re.split('[:,]', value))
    return h * 3600 + m * 60 + seconds + millis / 1000


def subtitle_at(at, insertions):
    extra = sum(shot['frames'] for shot in insertions if shot['sourceFrame'] <= at * FPS)
    millis = round(1000 * (at + extra / FPS))
    return f'{millis // 3600000:02}:{millis // 60000 % 60:02}:{millis // 1000 % 60:02},{millis % 1000:03}'


def retime_subtitles(sections):
    target = WORK / 'sous-titres-fr.srt'
    content = subprocess.check_output([
        'ffmpeg', '-nostdin', '-v', 'error', '-i', str(SOURCE), '-map', '0:s:0', '-f', 'srt', 'pipe:1',
    ], text=True)
    insertions = [shot for section in sections for shot in section['shots']]
    rule = re.compile(r'\d{2}:\d{2}:\d{2},\d{3}')
    target.write_text(rule.sub(lambda match: subtitle_at(timestamp(match[0]), insertions), content))
    return target


def compose_visual(sections):
    shots = [shot for section in sections for shot in section['shots']]
    assert len(shots) == 120 and len({s['id'] for s in shots}) == 120
    with ThreadPoolExecutor(max_workers=6) as pool:
        files = list(pool.map(shot_file, shots))
    return write_concat(sections, {s['id']: path for s, path in zip(shots, files)})


def finalize(temp, destination, count):
    payload = show(temp)
    frames = int(payload['streams'][0]['nb_frames'])
    assert frames == count, (frames, count)
    assert len(payload['chapters']) == 6
    assert abs(float(payload['streams'][1]['duration']) - count / FPS) < 1 / FPS
    temp.replace(destination)
    report = {FINAL: 'verification-master.json', RACCORDS: 'verification-master-raccords.json',
              DECOR: 'verification-master-decor.json'}[destination]
    (OUTPUT / report).write_text(json.dumps(payload, indent=2) + '\n')
    print(f'{destination} · {frames} images · {frames / FPS:.3f} s', flush=True)


def assemble(sections):
    concat = compose_visual(sections)
    metadata, count = chapter_metadata(sections)
    captions = retime_subtitles(sections)
    audio = WORK / 'mixage.wav'
    sound.compose_audio(sections, (SOURCE, SCORE), audio)
    temp = FINAL.with_suffix('.partial.mp4')
    run('-f', 'concat', '-safe', '0', '-i', concat, '-i', audio, '-i', captions,
        '-i', metadata, '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0',
        '-map_metadata', '3', '-map_chapters', '3', *ENCODE, '-r', FPS,
        '-metadata:s:a:0', 'language=eng', '-metadata:s:a:0', 'title=English Kokoro dub',
        '-c:a', 'aac', '-b:a', '256k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=fra',
        '-disposition:s:0', '0', '-movflags', '+faststart', '-video_track_timescale', '24000', temp)
    finalize(temp, FINAL, count)


def assemble_raccords(sections):
    concat = compose_visual(sections)
    _, count = chapter_metadata(sections)
    temp = RACCORDS.with_suffix('.partial.mp4')
    run('-f', 'concat', '-safe', '0', '-i', concat, '-i', FINAL,
        '-map', '0:v:0', '-map', '1:a:0', '-map', '1:s:0',
        '-map_metadata', '1', '-map_chapters', '1', *ENCODE, '-r', FPS,
        '-c:a', 'copy', '-c:s', 'copy', '-movflags', '+faststart',
        '-video_track_timescale', '24000', temp)
    finalize(temp, RACCORDS, count)


def assemble_decor(sections):
    _, count = chapter_metadata(sections)
    temp = DECOR.with_suffix('.partial.mp4')
    stream.assemble_stream(sections, (SOURCE, RACCORDS, OUTPUT / 'prises-decor', temp),
                           [*ENCODE, '-b:v', '5000k'])
    finalize(temp, DECOR, count)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--prepare-source', action='store_true')
    parser.add_argument('--raccords', action='store_true')
    parser.add_argument('--decor', action='store_true')
    parser.add_argument('chapters', nargs='*', type=int, default=list(range(351, 357)))
    args = parser.parse_args()
    WORK.mkdir(exist_ok=True)
    sections = read_sections(args.chapters)
    if args.prepare_source:
        for chapter in sections:
            base_parts(chapter)
    else:
        assert args.chapters == list(range(351, 357))
        if args.decor:
            assemble_decor(sections)
        elif args.raccords:
            assemble_raccords(sections)
        else:
            assemble(sections)


if __name__ == '__main__':
    main()
