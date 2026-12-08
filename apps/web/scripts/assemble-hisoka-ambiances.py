#!/usr/bin/env python3
"""Join audience cutaways to the continuity master, retaining the original AVC packets."""

from __future__ import annotations

import argparse
from bisect import bisect_left, bisect_right
from dataclasses import dataclass
from importlib import import_module
from itertools import accumulate
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

mp4 = import_module('hisoka-mp4-splice')
ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / 'output/hisoka-chrollo-ambiances'
BASE = ROOT / 'output/hisoka-chrollo-continuite/Hisoka-Chrollo-351-356-Continuite-Kokoro-EN.mp4'
FINAL = OUTPUT / 'Hisoka-Chrollo-351-356-Continuite-Ambiances-EN.mp4'
SPECTATORS = OUTPUT / 'Hisoka-Chrollo-351-356-Continuite-Spectateurs-EN.mp4'
PORTRAITS = OUTPUT / 'Hisoka-Chrollo-351-356-Spectateurs-Visages-EN.mp4'
PLAN = ROOT / 'apps/web/demos/hisoka-chrollo-master/shots/tour-ambiances.json'
DUB = ROOT / 'output/hisoka-chrollo-doublage-integral/Hisoka-Chrollo-351-356-Kokoro-EN.json'
FFMPEG = ['ffmpeg', '-nostdin', '-hide_banner', '-v', 'error', '-xerror']
FPS = 24
SAMPLES_PER_FRAME = 2000
FRAME_BYTES = 1920 * 1080 * 3 // 2


@dataclass(frozen=True)
class Cut:
    number: int
    point: int
    frames: int
    ambience: str | None
    replaced: int
    resume: int
    patch: int

    @property
    def added(self):
        return self.frames - self.replaced

    @property
    def patch_length(self):
        return self.frames + self.resume - self.point - self.replaced


def tracks(movie):
    return [child for child in movie.content if child.name == b'trak']


def sync_frames(track):
    return [index - 1 for index, in mp4.tuples(mp4.sample_table(track).at(b'stss').content, 'I')]


def read_plan(keys, frame_count):
    rows = [row for row in json.loads(PLAN.read_text()) if not row.get('cameo')]
    return plan_cuts(rows, keys, frame_count)


def read_cameos(keys, frame_count, revise=False):
    rows = []
    shift = 0
    for row in json.loads(PLAN.read_text()):
        if row.get('cameo'):
            rows.append({**row, 'point': row['point'] + shift, 'broadcast': revise or row.get('broadcast')})
            if revise and not row.get('broadcast'):
                shift += row['frames']
        elif not row.get('broadcast'):
            shift += row['frames']
    return plan_cuts(rows, keys, frame_count)


def plan_cuts(plan, keys, frame_count):
    boundaries = [*keys, frame_count]
    cursor = patch = 0
    cuts = []
    for row in plan:
        point, frames = row['point'], row['frames']
        replaced = frames if row.get('broadcast') else 0
        assert cursor <= point <= point + replaced <= frame_count
        resume = boundaries[bisect_left(boundaries, point + replaced)]
        cut = Cut(row['number'], point, frames, row.get('ambience'), replaced, resume, patch)
        cuts.append(cut)
        cursor = resume
        patch += cut.patch_length
    return cuts


def ambience_filter(cuts, frame_count):
    lines = json.loads(DUB.read_text())['dialogue']
    voices = [(line['voiceStart'] * FPS, line['voiceEnd'] * FPS) for line in lines]
    room_tone = 705
    parts = []
    order = []
    begin = 0
    for n, cut in enumerate(cut for cut in cuts if cut.added):
        assert all(cut.point + 2 <= start or end + 2 <= cut.point for start, end in voices)
        assert all(room_tone + cut.frames + 2 <= start or end + 2 <= room_tone for start, end in voices)
        if cut.point > begin:
            parts.append(audio_segment(begin, cut.point, f'a{n}'))
            order.append(f'[a{n}]')
        parts.append(ambience_segment(cut, room_tone, f'b{n}'))
        order.append(f'[b{n}]')
        begin = cut.point
    if begin < frame_count:
        parts.append(audio_segment(begin, frame_count, 'tail'))
        order.append('[tail]')
    parts.append(''.join(order) + f'concat=n={len(order)}:v=0:a=1[audio]')
    return ';'.join(parts)


def audio_segment(begin, end, label):
    return (f'[1:a:0]apad,atrim=start_sample={begin * SAMPLES_PER_FRAME}:'
            f'end_sample={end * SAMPLES_PER_FRAME},asetpts=N/SR/TB[{label}]')


def ambience_segment(cut, begin, label):
    gain, lowpass = {'stands': (.82, 5300), 'hall': (.48, 2150), 'outside': (.38, 990)}[cut.ambience]
    end = begin + cut.frames
    length = cut.frames * SAMPLES_PER_FRAME
    return (f'[1:a:0]atrim=start_sample={begin * SAMPLES_PER_FRAME}:end_sample={end * SAMPLES_PER_FRAME},'
            f'asetpts=N/SR/TB,highpass=f=58,lowpass=f={lowpass},volume={gain},'
            f'afade=t=in:ss=0:ns=3000,afade=t=out:ss={length - 3900}:ns=3900[{label}]')


def write_video(pipe, source, span):
    start, count = span
    if not count:
        return
    seek = ['-ss', f'{start / FPS:.9f}'] if start else []
    command = [*FFMPEG, '-threads', '4', *seek, '-i', str(source), '-map', '0:v:0',
               '-an', '-sn', '-frames:v', str(count), '-pix_fmt', 'yuv420p',
               '-threads', '1', '-f', 'rawvideo', 'pipe:1']
    with subprocess.Popen(command, stdout=subprocess.PIPE) as reader:
        for _ in range(count):
            frame = reader.stdout.read(FRAME_BYTES)
            if len(frame) != FRAME_BYTES:
                raise RuntimeError(f'Incomplete picture in {source} at {start}')
            pipe.write(frame)
        if reader.wait():
            raise RuntimeError(f'Could not decode {source}')


def render_patch(path, cuts, settings):
    source, audio, rushes, *encoding = settings
    bitrate = encoding[0] if encoding else '10M'
    keyframes = '+'.join(f'eq(n,{cut.patch})' for cut in cuts)
    sound_input = ['-i', str(BASE), '-filter_complex', audio] if audio else []
    sound_output = ['-map', '[audio]', '-c:a', 'aac', '-b:a', '224k', '-ar', '48000'] if audio else ['-an']
    command = [*FFMPEG, '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-video_size', '1920x1080',
               '-framerate', str(FPS), '-i', 'pipe:0', *sound_input, '-map', '0:v:0', *sound_output,
               '-vf', 'setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
               '-c:v', 'h264_videotoolbox', '-profile:v', 'high', '-b:v', bitrate, '-maxrate', '16M',
               '-force_key_frames', f'expr:{keyframes}', '-video_track_timescale', '24000',
               '-map_chapters', '-1', '-map_metadata', '-1', str(path)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        try:
            for cut in cuts:
                write_video(encoder.stdin, rushes / f'{cut.number:03}.h264', (0, cut.frames))
                bridge = cut.point + cut.replaced
                write_video(encoder.stdin, source, (bridge, cut.resume - bridge))
        except BaseException:
            encoder.kill()
            raise
        finally:
            encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Could not encode the replacement pictures and audio')


def relocate(samples, offset):
    return [mp4.Sample(sample.position + offset, sample.size) for sample in samples]


def append_video(selection, samples, interval):
    result, keys = selection
    source, source_keys = samples
    begin, end = interval
    base = len(result) - begin
    keys.extend((base + index + 1,) for index in source_keys[bisect_left(source_keys, begin):bisect_left(source_keys, end)])
    result.extend(source[begin:end])


def join_video(old, patch, options):
    cuts, offset, milliseconds = options
    base = mp4.sample_offsets(old), sync_frames(old)
    news = relocate(mp4.sample_offsets(patch), offset), sync_frames(patch)
    assert mp4.embedded(old, b'avcC') == mp4.embedded(patch, b'avcC'), 'Different AVC decoder configuration'
    assert all(tick == 1000 for track in (old, patch) for tick in mp4.durations(track))
    assert set(cut.patch for cut in cuts).issubset(news[1]), 'A new cut lacks a keyframe'
    assert len(news[0]) == sum(cut.patch_length for cut in cuts)
    result, keys = [], []
    cursor = 0
    for cut in cuts:
        append_video((result, keys), base, (cursor, cut.point))
        append_video((result, keys), news, (cut.patch, cut.patch + cut.patch_length))
        cursor = cut.resume
    append_video((result, keys), base, (cursor, len(base[0])))
    mp4.set_sample_table(old, result)
    mp4.set_durations(old, [1000] * len(result))
    mp4.sample_table(old).at(b'stss').content = mp4.records(keys, 'I')
    mp4.track_duration(old, {'ms': milliseconds, 'ticks': sum(cut.added for cut in cuts) * 1000})


def replace_audio(old, patch, offset):
    mp4.set_sample_table(patch, relocate(mp4.sample_offsets(patch), offset))
    mp4.sample_table(old).content = mp4.sample_table(patch).content
    old.at(b'edts', b'elst').content = patch.at(b'edts', b'elst').content
    old.at(b'mdia', b'mdhd').content = patch.at(b'mdia', b'mdhd').content
    header = old.at(b'tkhd')
    header.content = mp4.replace32(header.content, 20, mp4.u32(patch.at(b'tkhd').content, 20))


def insert_ambience(old, patch, options):
    cut, offset = options
    mp4.validate_description(old, patch, 'audio')
    times = mp4.durations(old)
    bounds = [0, *accumulate(times)]
    point = cut.point * SAMPLES_PER_FRAME + mp4.audio_priming(old)
    after = bisect_left(bounds, point)
    index = min((after - 1, after), key=lambda i: abs(bounds[i] - point))
    assert abs(bounds[index] - point) <= 512
    new_times = mp4.durations(patch)
    assert new_times[0] == mp4.audio_priming(patch) == 1024
    inserted = new_times[1:]
    assert set(inserted) == {1024} and sum(inserted) == cut.added * SAMPLES_PER_FRAME
    samples = mp4.sample_offsets(old)
    new_samples = relocate(mp4.sample_offsets(patch)[1:], offset)
    mp4.set_sample_table(old, samples[:index] + new_samples + samples[index:])
    mp4.set_durations(old, times[:index] + inserted + times[index:])
    mp4.track_duration(old, {'ms': round(cut.added * 1000 / FPS), 'ticks': sum(inserted)})
    roll = mp4.sample_table(old).at(b'sbgp')
    assert mp4.u32(roll.content, 8) == 1
    roll.content = mp4.replace32(roll.content, 12, mp4.u32(roll.content, 12) + len(new_samples))


def stretch_track(track, timing, mode):
    scale, stretch_end = mode
    ticks = mp4.durations(track)
    index = bisect_right(list(accumulate(ticks)), timing['frame'] * scale / FPS)
    if index == len(ticks):
        if not stretch_end:
            return
        index -= 1
    delta = round(timing['added'] * scale / FPS)
    ticks[index] += delta
    mp4.set_durations(track, ticks)
    mp4.track_duration(track, {'ms': timing['ms'], 'ticks': delta})


def merge_tracks(movie, patch, options):
    cuts, offset, cameos = options
    original, new = tracks(movie), tracks(patch)
    assert len(original) == 4 and len(new) == 2
    milliseconds = round(sum(cut.added for cut in cuts) * 1000 / FPS)
    header = movie.at(b'mvhd')
    assert mp4.u32(header.content, 12) == 1000
    header.content = mp4.replace32(header.content, 16, mp4.u32(header.content, 16) + milliseconds)
    join_video(original[0], new[0], (cuts, offset, milliseconds))
    added = [cut for cut in reversed(cuts) if cut.added]
    if cameos:
        (cut,) = added
        insert_ambience(original[1], new[1], (cut, offset))
    else:
        replace_audio(original[1], new[1], offset)
    for cut in added:
        timing = {'frame': cut.point, 'ms': round(cut.added * 1000 / FPS), 'added': cut.added}
        stretch_track(original[2], timing, (1_000_000, False))
        stretch_track(original[3], timing, (1000, True))
        mp4.extend_chapters(movie, timing)


def write_master(movie, patch_path, options):
    source, base_index, destination = options
    boxes = mp4.top_level(patch_path)
    start, _, end = boxes[b'mdat']
    pending = destination.with_suffix('.partial.mp4')
    assert end == boxes[b'moov'][0] and not pending.exists()
    mp4.clone(source, pending)
    try:
        with pending.open('r+b') as out, patch_path.open('rb') as patch:
            out.seek(0, 2)
            patch.seek(start)
            remaining = end - start
            while remaining:
                block = patch.read(min(remaining, 1024 * 1024))
                assert block
                out.write(block)
                remaining -= len(block)
            out.write(movie.encode())
            out.seek(base_index[b'moov'][0] + 4)
            out.write(b'free')
        pending.replace(destination)
    finally:
        pending.unlink(missing_ok=True)


def main(options):
    paths = {'ambience': (BASE, FINAL), 'cameos': (FINAL, SPECTATORS), 'portraits': (SPECTATORS, PORTRAITS)}
    source, destination = paths[options.mode]
    base_index = mp4.top_level(source)
    movie = mp4.moov(source, base_index[b'moov'])
    video = tracks(movie)[0]
    frame_count = len(mp4.durations(video))
    keys = sync_frames(video)
    if options.mode == 'ambience':
        cuts = read_plan(keys, frame_count)
        audio = ambience_filter(cuts, frame_count)
    else:
        cuts = read_cameos(keys, frame_count, revise=options.mode == 'portraits')
        audio = ambience_segment(next(cut for cut in cuts if cut.added), 680, 'audio') if options.mode == 'cameos' else None
    with TemporaryDirectory(prefix='cutaways-', dir=options.scratch) as work:
        stage = Path(work) / 'patch.mp4'
        render_patch(stage, cuts, (source, audio, options.rushes))
        boxes = mp4.top_level(stage)
        patch = mp4.moov(stage, boxes[b'moov'])
        offset = source.stat().st_size - boxes[b'mdat'][0]
        if options.mode == 'portraits':
            assert all(not cut.added for cut in cuts)
            join_video(video, tracks(patch)[0], (cuts, offset, 0))
        else:
            merge_tracks(movie, patch, (cuts, offset, options.mode == 'cameos'))
        write_master(movie, stage, (source, base_index, destination))
    print(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scratch', type=Path)
    parser.add_argument('--rushes', type=Path, default=OUTPUT / '.prises-tour')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--cameos', dest='mode', action='store_const', const='cameos', help='Include the named spectators in a separate master')
    mode.add_argument('--portraits', dest='mode', action='store_const', const='portraits', help='Replace the two spectator shots in the named-spectator master')
    parser.set_defaults(mode='ambience')
    main(parser.parse_args())
