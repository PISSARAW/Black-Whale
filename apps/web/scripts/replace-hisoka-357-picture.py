"""Replace complete H.264 shots without duplicating an already verified MP4."""
from argparse import ArgumentParser
from importlib import import_module
import json
import os
from pathlib import Path
from struct import pack
import subprocess


mp4 = import_module('hisoka-mp4-splice')


def picture(movie):
    return next(track for track in movie.content if track.name == b'trak')


def media_index(path):
    boxes = mp4.top_level(path)
    movie = mp4.moov(path, boxes[b'moov'])
    return boxes, movie


def packet_movie(encoded, destination, sound):
    command = ['ffmpeg','-nostdin','-v','error','-xerror','-y','-r','24','-f','h264','-i',str(encoded)]
    if sound:
        command.extend(['-i',str(sound),'-map','0:v:0','-map','1:a:0'])
    command.extend(['-c','copy','-video_track_timescale','24000',str(destination)])
    subprocess.run(command,check=True)


def remap_picture(old, new, cut, displacement):
    table, patch_table = mp4.sample_table(old), mp4.sample_table(new)
    if mp4.embedded(old,b'avcC') != mp4.embedded(new,b'avcC'):
        raise ValueError('Les paramètres H.264 divergent')
    if any(box.name in (b'ctts',b'co64') for track in (table,patch_table) for box in track.content):
        raise ValueError('Disposition des échantillons non prise en charge')
    existing, patch = mp4.sample_offsets(old), mp4.sample_offsets(new)
    frames, clock = mp4.durations(old), mp4.durations(new)
    keys, patch_keys = (set(n for n, in mp4.tuples(t.at(b'stss').content,'I'))
                        for t in (table,patch_table))
    start, length = cut['startFrame'], cut['frames']
    end = start+length
    if start+1 not in keys or 1 not in patch_keys or len(patch) != length or frames[start:end] != clock:
        raise ValueError(f"Frontières de montage invalides pour {cut['id']}")
    existing[start:end] = [mp4.Sample(a.position+displacement,a.size) for a in patch]
    keys.difference_update(range(start+1,end+1))
    keys.update(start+key for key in patch_keys)
    mp4.set_sample_table(old,existing)
    table.at(b'stss').content = mp4.records([(key,) for key in sorted(keys)],'I')


def write_index(output, header, index):
    start, _, stop = header
    extra = stop-start-len(index)
    if extra==0 or extra>=8:
        output.seek(start)
        output.write(index)
        if extra:
            output.write(pack('>I4s',extra,b'free'))
    else:
        output.seek(0,os.SEEK_END)
        output.write(index)
        output.seek(start+4)
        output.write(b'free')


def remap_sound(movie, replacement, displacement):
    old, new = ([box for box in item.content if box.name==b'trak'][1]
                for item in (movie,replacement))
    mp4.validate_description(old,new,'audio')
    if mp4.durations(old)!=mp4.durations(new) or mp4.audio_priming(old)!=mp4.audio_priming(new):
        raise ValueError('Le cadrage de la piste AAC a changé')
    samples = [mp4.Sample(a.position+displacement,a.size) for a in mp4.sample_offsets(new)]
    mp4.set_sample_table(old,samples)


def append_shot(output, movie, cut, encoded, staging, sound):
    # Each encoder run has its own H.264 sequence and random-access start.
    # Let the demuxer parse one sequence at a time to preserve shot boundaries.
    packet_movie(encoded,staging,sound)
    boxes, replacement = media_index(staging)
    start, _, stop = boxes[b'mdat']
    displacement = output.seek(0,os.SEEK_END)-start
    remap_picture(picture(movie),picture(replacement),cut,displacement)
    if sound:
        remap_sound(movie,replacement,displacement)
    with staging.open('rb') as data:
        data.seek(start)
        remaining = stop-start
        while remaining:
            portion = data.read(min(remaining,1024*1024))
            if not portion:
                raise OSError('Clip correctif incomplet')
            output.write(portion)
            remaining -= len(portion)


def replace_movie(source, work, cuts, rendered, audio_patch=None):
    destination = work/source.name
    staging = rendered/'reprises-video.mp4'
    source_boxes, movie = media_index(source)
    mp4.clone(source,destination)
    try:
        with destination.open('r+b') as output:
            for index, cut in enumerate(cuts):
                sound = audio_patch if index == 0 else None
                append_shot(output,movie,cut,rendered/f"{cut['id']}.h264",staging,sound)
            write_index(output,source_boxes[b'moov'],movie.encode())
    except BaseException:
        destination.unlink(missing_ok=True)
        raise
    finally:
        staging.unlink(missing_ok=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('source',type=Path)
    parser.add_argument('timeline',type=Path)
    parser.add_argument('ids',nargs='+')
    parser.add_argument('--audio-patch',type=Path)
    parser.add_argument('--rendered',type=Path,help='Répertoire des plans H.264 rendus')
    args = parser.parse_args()
    work = args.timeline.parent
    cuts = [shot for shot in json.loads(args.timeline.read_text())['shots'] if shot['id'] in args.ids]
    if len(cuts)!=len(args.ids):
        raise ValueError('Plan de remplacement introuvable')
    replace_movie(args.source,work,cuts,args.rendered or work,args.audio_patch)
    print(f'{len(cuts)} plans remplacés',flush=True)


if __name__ == '__main__':
    main()
