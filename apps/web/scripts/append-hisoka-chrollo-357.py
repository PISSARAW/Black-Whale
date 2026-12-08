"""Append the standalone chapter 357 to the spectator master, reusing its media."""

import argparse
from bisect import bisect_left
from dataclasses import dataclass
from fractions import Fraction
from importlib import import_module
from itertools import accumulate
import json
from pathlib import Path
from struct import pack
from tempfile import TemporaryDirectory

join = import_module('assemble-hisoka-chrollo-351-357')
spectators = import_module('assemble-hisoka-spectators')
edit, mp4 = spectators.edit, spectators.mp4
DESTINATION = edit.OUTPUT / 'Hisoka-Chrollo-351-357-Tous-les-Spectateurs-Kokoro-EN.mp4'
FPS, PCM, RATE = spectators.FPS, spectators.PCM, spectators.RATE
GUARD = 2


@dataclass(frozen=True)
class SoundSeam:
    old_packets: int
    start_sample: int
    first_picture: int
    chapter_frames: int

    @property
    def samples(self):
        return (self.first_picture + self.chapter_frames) * PCM


def read_movie(path):
    return mp4.moov(path, mp4.top_level(path)[b'moov'])


def prepare_sound(movie, frames):
    first, added = frames
    audio = edit.tracks(movie)[1]
    prime = mp4.audio_priming(audio)
    bounds = [0, *accumulate(mp4.durations(audio))]
    assert bounds[-1] == first * PCM + prime
    # Keep two AAC packets to warm up the new encoder and replace the old
    # movie's fractional final packet so that the chapter starts on its exact sample.
    packets = bisect_left(bounds, bounds[-1]) - 1
    start = bounds[packets-GUARD] - prime
    return SoundSeam(packets, start, first, added)


def conform(path):
    join.ffmpeg(
        '-y', '-i', join.V9, '-map', '0:v:0', '-an', '-sn',
        '-map_metadata', '-1', '-map_chapters', '-1',
        '-vf', 'setparams=range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
        '-c:v', 'h264_videotoolbox', '-profile:v', 'high', '-b:v', '1050k', '-g', '96',
        '-video_track_timescale', '24000', path,
    )


def make_captions(work, base, sound):
    shift = Fraction(sound.first_picture * 1000, FPS)
    french = join.captions(base, 'fra') + join.captions(join.V9, 'fra', shift)
    english = join.captions(join.V9, 'eng', shift)
    join.write_captions(work/'fr.srt', french)
    join.write_captions(work/'en.srt', english)
    return french, english


def make_chapters(work, base, sound):
    starts = [
        (round(Fraction(chapter['start_time'])*FPS), chapter['tags']['title'])
        for chapter in join.describe(base)['chapters']
    ]
    assert [name for _, name in starts] == [f'Chapitre {n}' for n in range(351, 357)]
    starts.append((sound.first_picture, 'Chapitre 357'))
    stops = [at for at, _ in starts[1:]] + [sound.first_picture + sound.chapter_frames]
    (work/'chapters.ffmetadata').write_text(
        ';FFMETADATA1\ntitle=Hisoka vs Chrollo — Chapitres 351 à 357\n'
        + ''.join(
            f'[CHAPTER]\nTIMEBASE=1/{FPS}\nSTART={at}\nEND={stop}\ntitle={title}\n'
            for (at, title), stop in zip(starts, stops)
        )
    )
    return starts


def make_stage(work, base, sound):
    picture = work/'357-picture.mp4'
    if not picture.is_file():
        conform(picture)
    tail = sound.first_picture*PCM - sound.start_sample
    chapter = sound.chapter_frames*PCM
    blend = (
        f'[1:a]apad=whole_len={tail},atrim=end_sample={tail},asetpts=N/SR/TB[tail];'
        f'[2:a]apad=whole_len={chapter},atrim=end_sample={chapter},asetpts=N/SR/TB[next];'
        '[tail][next]concat=n=2:v=0:a=1[audio]'
    )
    stage = work/'357-append.mp4'
    concat = work/'picture.ffconcat'
    picture_input = ['-f', 'concat', '-safe', '0', '-i', concat] if concat.exists() else ['-i', picture]
    join.ffmpeg(
        '-y', *picture_input, '-ss', f'{sound.start_sample/RATE:.12f}', '-i', base, '-i', join.V9,
        '-i', work/'fr.srt', '-i', work/'en.srt', '-f', 'ffmetadata', '-i', work/'chapters.ffmetadata',
        '-filter_complex', blend, '-map', '0:v:0', '-map', '[audio]', '-map', '3:0', '-map', '4:0',
        '-map_metadata', '5', '-map_chapters', '5', '-c:v', 'copy', '-video_track_timescale', '24000',
        '-c:a', 'aac', '-b:a', '192k', '-metadata:s:a:0', 'language=eng', '-c:s', 'mov_text',
        '-metadata:s:s:0', 'language=fra', '-metadata:s:s:1', 'language=eng',
        '-disposition:s:0', 'default', '-disposition:s:1', '0', stage,
    )
    return stage


def repair_pictures(work, base, source):
    movie, reaction = source
    concat = work/'picture.ffconcat'
    concat.unlink(missing_ok=True)
    if reaction is None:
        return []
    rows = json.loads((reaction/'calage-reactions.json').read_text())
    cuts = spectators.cuts_for(rows, edit.tracks(movie)[0])
    assert all(row.get('keepAudio') for row in rows) and not any(cut.added for cut in cuts)
    draft = work/'repaired-cameos.mp4'
    edit.render_patch(draft, cuts, (base, None, reaction/'.prises-tour', '1450k'))
    length = sum(cut.patch_length for cut in cuts)
    concat.write_text(
        f"ffconcat version 1.0\nfile 'repaired-cameos.mp4'\nduration {length/FPS:.9f}\n"
        "file '357-picture.mp4'\n"
    )
    return cuts


def exact_duration(track, milliseconds):
    header = track.at(b'tkhd')
    play = track.at(b'edts', b'elst')
    header.content = mp4.replace32(header.content, 20, milliseconds)
    play.content = mp4.replace32(play.content, 8, milliseconds)


def extend_audio(tracks, sound, offset):
    old, new = tracks
    mp4.validate_description(old, new, 'audio')
    assert mp4.audio_priming(old) == mp4.audio_priming(new) == 1024
    guard = GUARD + 1
    prefix = mp4.sample_offsets(old)[:sound.old_packets]
    rest = edit.relocate(mp4.sample_offsets(new)[guard:], offset)
    ticks = mp4.durations(old)[:sound.old_packets] + mp4.durations(new)[guard:]
    new_duration = sound.samples + mp4.audio_priming(old)
    assert sum(ticks) == new_duration, (sum(ticks), new_duration)
    mp4.set_sample_table(old, prefix + rest)
    mp4.set_durations(old, ticks)
    media = old.at(b'mdia', b'mdhd')
    media.content = mp4.replace32(media.content, 16, new_duration)
    exact_duration(old, round(sound.samples*1000/RATE))
    roll = mp4.sample_table(old).at(b'sbgp')
    assert mp4.u32(roll.content, 8) == 1
    roll.content = mp4.replace32(roll.content, 12, len(ticks))


def adopt(post, offset, identity):
    mp4.set_sample_table(post, edit.relocate(mp4.sample_offsets(post), offset))
    header = post.at(b'tkhd')
    header.content = mp4.replace32(header.content, 12, identity)
    for reference in (box for box in post.content if box.name == b'tref'):
        assert reference.content[:8] == b'\x00\x00\x00\x0cchap'
        reference.content = mp4.replace32(reference.content, 8, 4)
    return post.content


def merge_movie(movie, stage, plan):
    sound, offset, repairs = plan
    old_video, old_audio, old_fr, old_chapters = edit.tracks(movie)
    new_video, new_audio, new_fr, new_en, new_chapters = edit.tracks(stage)
    total_ms = round(sound.samples*1000/RATE)
    patch_start = sum(cut.patch_length for cut in repairs)
    cut = edit.Cut(357, sound.first_picture, sound.chapter_frames, 'chapter', 0, sound.first_picture, patch_start)
    edit.join_video(old_video, new_video, ([*repairs, cut], offset, round(sound.chapter_frames*1000/FPS)))
    exact_duration(old_video, total_ms)
    extend_audio((old_audio, new_audio), sound, offset)
    old_fr.content = adopt(new_fr, offset, 3)
    old_chapters.content = adopt(new_chapters, offset, 4)
    adopt(new_en, offset, 5)
    movie.content.insert(movie.content.index(old_chapters), new_en)
    movie.at(b'udta', b'chpl').content = stage.at(b'udta', b'chpl').content
    header = movie.at(b'mvhd')
    assert mp4.u32(header.content, 12) == 1000
    header.content = mp4.replace32(header.content, 16, total_ms)[:-4] + pack('>I', 6)


def verify(path, plan, expected):
    sound, base, repairs = plan
    french, english, chapters = expected
    result = join.describe(path)
    video, audio = result['streams'][:2]
    assert int(video['nb_frames']) == sound.first_picture + sound.chapter_frames
    assert int(audio['duration_ts']) == sound.samples
    assert video['start_pts'] == audio['start_pts'] == 0
    actual = [(round(Fraction(ch['start_time'])*FPS),ch['tags']['title']) for ch in result['chapters']]
    assert actual == chapters, actual
    assert join.captions(path, 'fra') == french and join.captions(path, 'eng') == english
    old_video, old_audio, *_ = edit.tracks(read_movie(base))
    new_video, new_audio, *_ = edit.tracks(read_movie(path))
    before, after = mp4.sample_offsets(old_video), mp4.sample_offsets(new_video)
    keep = 0
    for cut in repairs:
        assert after[keep:cut.point] == before[keep:cut.point]
        keep = cut.resume
    assert after[keep:sound.first_picture] == before[keep:]
    assert mp4.sample_offsets(new_audio)[:sound.old_packets] == mp4.sample_offsets(old_audio)[:sound.old_packets]
    assert sound.first_picture in edit.sync_frames(new_video)
    join.ffmpeg(
        '-xerror', '-ss', f'{sound.first_picture/FPS-2:.9f}', '-i', path,
        '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-',
    )


def main(work, source, destination):
    base, reaction = source
    base_boxes = mp4.top_level(base)
    movie = mp4.moov(base, base_boxes[b'moov'])
    first = len(mp4.durations(edit.tracks(movie)[0]))
    count = len(mp4.durations(edit.tracks(read_movie(join.V9))[0]))
    sound = prepare_sound(movie, (first, count))
    french, english = make_captions(work, base, sound)
    chapters = make_chapters(work, base, sound)
    repairs = repair_pictures(work, base, (movie, reaction))
    stage = make_stage(work, base, sound)
    stage_boxes = mp4.top_level(stage)
    offset = base.stat().st_size - stage_boxes[b'mdat'][0]
    merge_movie(movie, mp4.moov(stage,stage_boxes[b'moov']), (sound,offset,repairs))
    candidate = destination.with_suffix('.verifier.mp4')
    assert not candidate.exists()
    try:
        edit.write_master(movie, stage, (base, base_boxes, candidate))
        verify(candidate, (sound, base, repairs), (french, english, chapters))
        candidate.replace(destination)
    finally:
        candidate.unlink(missing_ok=True)
    print(f'{destination} · ch. 357 à {first/FPS:.3f}s · {first+count} images')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', type=Path, default=spectators.REMOTE)
    parser.add_argument('--destination', type=Path, default=DESTINATION)
    parser.add_argument('--work', type=Path)
    parser.add_argument('--reactions', type=Path)
    args = parser.parse_args()
    if args.work:
        main(args.work,(args.base,args.reactions),args.destination)
    else:
        with TemporaryDirectory(prefix='chapitre-357-') as name:
            main(Path(name),(args.base,args.reactions),args.destination)
