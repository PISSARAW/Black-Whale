#!/usr/bin/env python3
"""Replace rendered chapter 357 shots without moving the original sound or subtitles."""

import argparse
from bisect import bisect_left
from dataclasses import dataclass
from fractions import Fraction
from importlib import import_module
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

edit = import_module('assemble-hisoka-ambiances')
mp4 = edit.mp4
MANIFEST = edit.ROOT / 'output/hisoka-chrollo-master-120/reprise-357-v9/montage-357.json'
SOURCE = edit.OUTPUT / 'Hisoka-Chrollo-351-357-Tous-les-Spectateurs-Kokoro-EN.mp4'
DESTINATION = edit.OUTPUT / 'Hisoka-Chrollo-351-357-Articulations-Kokoro-EN.mp4'


@dataclass(frozen=True)
class Shot:
    start: int
    frames: int
    rush: Path

    @property
    def end(self):
        return self.start + self.frames


def chapter_start(source):
    data = subprocess.check_output(['ffprobe', '-v', 'error', '-show_chapters', '-of', 'json', source])
    chapter, = (row for row in json.loads(data)['chapters'] if row['tags']['title'] == 'Chapitre 357')
    return round(chapter['start'] * Fraction(chapter['time_base']) * edit.FPS)


def read_shots(source, rushes, frame_count):
    start = chapter_start(source)
    manifest = json.loads(MANIFEST.read_text())
    if start + manifest['frames'] != frame_count:
        raise ValueError('Le minutage du 357 ne correspond pas au montage V9')
    shots = []
    for row in manifest['shots']:
        rush = rushes / f"{row['id']}.h264"
        if rush.is_file():
            shots.append(Shot(start + row['startFrame'], row['frames'], rush))
    if not shots:
        raise ValueError(f'Aucun plan corrigé dans {rushes}')
    return shots


def group_shots(shots, keys):
    groups = []
    resume = 0
    for shot in shots:
        if shot.start >= resume:
            groups.append([])
        groups[-1].append(shot)
        resume = keys[bisect_left(keys, shot.end)]
    return groups


def plan_cuts(groups, keys):
    cuts = []
    patch = 0
    for group in groups:
        point, end = group[0].start, group[-1].end
        resume = keys[bisect_left(keys, end)]
        cuts.append(edit.Cut(len(cuts), point, end - point, None, end - point, resume, patch))
        patch += resume - point
    return cuts


def supply_frames(pipe, source, plan):
    for group, cut in plan:
        cursor = cut.point
        for shot in group:
            edit.write_video(pipe, source, (cursor, shot.start - cursor))
            edit.write_video(pipe, shot.rush, (0, shot.frames))
            cursor = shot.end
        edit.write_video(pipe, source, (cursor, cut.resume - cursor))


def render_patch(path, source, plan):
    keys = '+'.join(f'eq(n,{cut.patch})' for _, cut in plan)
    command = [*edit.FFMPEG, '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-video_size', '1920x1080',
               '-framerate', str(edit.FPS), '-i', 'pipe:0', '-an',
               '-vf', 'setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
               '-c:v', 'h264_videotoolbox', '-profile:v', 'high', '-b:v', '1500k', '-g', '96',
               '-force_key_frames', f'expr:{keys}', '-video_track_timescale', '24000', path]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        try:
            supply_frames(encoder.stdin, source, plan)
        except BaseException:
            encoder.kill()
            raise
        finally:
            encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Le raccord vidéo du 357 a échoué')


def verify(base, destination, cuts):
    restored = mp4.moov(destination, mp4.top_level(destination)[b'moov'])
    old_video, *old_tracks = edit.tracks(base)
    new_video, *new_tracks = edit.tracks(restored)
    assert [track.encode() for track in old_tracks] == [track.encode() for track in new_tracks]
    assert [box.encode() for box in base.content if box.name != b'trak'] == [
        box.encode() for box in restored.content if box.name != b'trak']
    original, corrected = map(mp4.sample_offsets, (old_video, new_video))
    assert len(original) == len(corrected)
    cursor = 0
    for cut in cuts:
        assert original[cursor:cut.point] == corrected[cursor:cut.point]
        cursor = cut.resume
    assert original[cursor:] == corrected[cursor:]


def publish(options):
    if options.output.exists():
        raise FileExistsError(options.output)
    index = mp4.top_level(options.source)
    base = mp4.moov(options.source, index[b'moov'])
    movie = mp4.moov(options.source, index[b'moov'])
    video = edit.tracks(movie)[0]
    frame_count = len(mp4.durations(video))
    keys = [*edit.sync_frames(video), frame_count]
    shots = read_shots(options.source, options.rushes, frame_count)
    groups = group_shots(shots, keys)
    cuts = plan_cuts(groups, keys)
    with TemporaryDirectory(prefix='357-articulations-', dir=options.scratch) as work:
        patch = Path(work) / 'video.mp4'
        render_patch(patch, options.source, list(zip(groups, cuts)))
        boxes = mp4.top_level(patch)
        revised = edit.tracks(mp4.moov(patch, boxes[b'moov']))[0]
        offset = options.source.stat().st_size - boxes[b'mdat'][0]
        edit.join_video(video, revised, (cuts, offset, 0))
        edit.write_master(movie, patch, (options.source, index, options.output))
    verify(base, options.output, cuts)
    print(f'{len(shots)} plans corrigés, {len(cuts)} raccords vidéo, {frame_count} images au total.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rushes', type=Path)
    parser.add_argument('--scratch', type=Path)
    parser.add_argument('--source', type=Path, default=SOURCE)
    parser.add_argument('--output', type=Path, default=DESTINATION)
    publish(parser.parse_args())
