"""Join the 240-shot 351–356 master and the chapter 357 V9 master."""

from fractions import Fraction
import json
import os
from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / 'output'
COMBAT = OUTPUT / 'hisoka-chrollo-120-plans'
MASTER = OUTPUT / 'hisoka-chrollo-master-120'
DEST = MASTER / 'assemblage-351-357'
PREVIOUS = COMBAT / 'Hisoka-Chrollo-351-356-Master-Tour-Celeste-240-Plans-EN.mp4'
V9 = MASTER / 'reprise-357-v9' / 'Hisoka-Chrollo-Chapitre-357-V9-EN.mp4'
CONFORMED = DEST / 'Hisoka-Chrollo-357-V9-Conforme-HEVC.mp4'
FINAL = DEST / 'Hisoka-Chrollo-351-357-EN.mp4'
FPS = 24
VIDEO_TICKS = 12288
AUDIO_RATE = 48000


def ffmpeg(*args, capture=False):
    result = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', *map(str, args)],
        check=True, stdout=subprocess.PIPE if capture else None,
    )
    return result.stdout.decode('utf-8') if capture else None


def probe(path, *args):
    return subprocess.check_output(['ffprobe', '-v', 'error', *args, str(path)], text=True)


def describe(path):
    return json.loads(probe(path, '-show_streams', '-show_chapters', '-of', 'json'))


def video_config(path):
    return probe(path, '-select_streams', 'v:0', '-show_entries', 'stream=extradata',
                 '-show_data', '-of', 'default=nw=1:nk=1')


def conform():
    if CONFORMED.exists():
        return
    temp = CONFORMED.with_suffix('.en-cours.mp4')
    try:
        ffmpeg(
            '-y', '-i', V9, '-map', '0:v:0', '-map', '0:a:0', '-map', '0:s:0', '-map', '0:s:1',
            '-vf', 'setparams=range=limited:color_primaries=unknown:color_trc=unknown:colorspace=bt709',
            '-c:v', 'hevc_videotoolbox', '-profile:v', 'main', '-tag:v', 'hvc1', '-pix_fmt', 'yuv420p',
            '-b:v', '1600k', '-maxrate', '2400k', '-bufsize', '4800k', '-g', '96', '-spatial_aq', '1',
            '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', '2', '-color_primaries', '2',
            '-video_track_timescale', VIDEO_TICKS, '-c:a', 'copy', '-c:s', 'copy', '-movflags', '+faststart', temp,
        )
        assert video_config(temp) == video_config(PREVIOUS), 'Configurations HEVC différentes'
        temp.replace(CONFORMED)
    finally:
        temp.unlink(missing_ok=True)


def timestamp_ms(stamp):
    hours, minutes, seconds, millis = map(int, re.split('[:,]', stamp))
    return ((hours * 60 + minutes) * 60 + seconds) * 1000 + millis


def timestamp(ms):
    seconds, millis = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours:02}:{minutes:02}:{seconds:02},{millis:03}'


def captions(path, language, offset=Fraction(0)):
    srt = ffmpeg('-i', path, '-map', f'0:s:m:language:{language}', '-f', 'srt', '-', capture=True).strip()
    cues = []
    for block in srt.split('\n\n') if srt else []:
        _, timing, subtitle = block.split('\n', 2)
        start, end = timing.split(' --> ')
        cues.append((round(timestamp_ms(start) + offset), round(timestamp_ms(end) + offset), subtitle))
    return cues


def write_captions(path, cues):
    path.write_text(''.join(f'{index}\n{timestamp(start)} --> {timestamp(end)}\n{subtitle}\n\n'
                            for index, (start, end, subtitle) in enumerate(cues, 1)), encoding='utf-8')


def video_packets(path):
    return probe(path, '-select_streams', 'v:0', '-show_packets', '-show_data_hash', 'sha256',
                 '-show_entries', 'packet=pts,dts,duration,flags,data_hash', '-of', 'csv=p=0').splitlines()


def concat_file(path):
    relative = Path(os.path.relpath(path, DEST)).as_posix().replace("'", "'\\''")
    return f"file '{relative}'\n"


def verify_picture(path, chapter_357, frames):
    combat_packets = video_packets(PREVIOUS)
    v9_packets = video_packets(CONFORMED)
    packets = video_packets(path)
    assert len(combat_packets) == chapter_357 and len(packets) == frames
    assert len(v9_packets) == frames - chapter_357
    frame_ticks = VIDEO_TICKS // FPS
    for index, (packet, original) in enumerate(zip(packets, combat_packets + v9_packets)):
        pts, dts, duration, flags, digest = packet.split(',')
        assert (int(pts), int(dts), int(duration)) == (index * frame_ticks, index * frame_ticks, frame_ticks)
        assert (flags, digest) == tuple(original.split(',')[-2:]), f'Paquet vidéo différent à l’image {index}'
    assert 'K' in packets[chapter_357].split(',')[3], 'Le 357 doit commencer sur une image clé'


def main(final_path=FINAL):
    DEST.mkdir(parents=True, exist_ok=True)
    if final_path.exists():
        raise FileExistsError(final_path)
    conform()
    old, source, new = map(describe, (PREVIOUS, V9, CONFORMED))
    assert video_config(PREVIOUS) == video_config(CONFORMED), 'Configurations HEVC différentes'
    for media in (old, source, new):
        video, audio = media['streams'][:2]
        assert (video['width'], video['height'], video['r_frame_rate']) == (1920, 1080, '24/1')
        assert (int(audio['sample_rate']), audio['channels'], audio['tags']['language']) == (AUDIO_RATE, 2, 'eng')
    first_frames = int(old['streams'][0]['nb_frames'])
    next_frames = int(source['streams'][0]['nb_frames'])
    assert next_frames == int(new['streams'][0]['nb_frames'])
    frames = first_frames + next_frames
    old_chapters = [(round(Fraction(chapter['start_time']) * FPS), chapter['tags']['title'])
                    for chapter in old['chapters']]
    assert [title for _, title in old_chapters] == [f'Chapitre {n}' for n in range(351, 357)]
    assert round(Fraction(old['chapters'][-1]['end_time']) * FPS) == first_frames
    chapters = old_chapters + [(first_frames, 'Chapitre 357')]
    chapter_metadata = DEST / 'chapitres.ffmetadata'
    chapter_metadata.write_text(
        ';FFMETADATA1\ntitle=Hisoka vs Chrollo — Chapitres 351 à 357\n' + ''.join(
            f'[CHAPTER]\nTIMEBASE=1/{FPS}\nSTART={start}\nEND={end}\ntitle={title}\n'
            for (start, title), end in zip(chapters, [n for n, _ in chapters[1:]] + [frames])),
        encoding='utf-8',
    )

    offset = Fraction(first_frames * 1000, FPS)
    combat_fr = captions(PREVIOUS, 'fra')
    v9_fr = captions(V9, 'fra', offset)
    french, english = combat_fr + v9_fr, captions(V9, 'eng', offset)
    fr_path, en_path = DEST / 'sous-titres-fr.srt', DEST / 'sous-titres-en.srt'
    write_captions(fr_path, french)
    write_captions(en_path, english)
    concat_path = DEST / 'image.ffconcat'
    concat_path.write_text('ffconcat version 1.0\n' + ''.join(
        concat_file(path) + f'duration {count / FPS:.9f}\n'
        for path, count in ((PREVIOUS, first_frames), (CONFORMED, next_frames))), encoding='utf-8')

    audio_length = [count * AUDIO_RATE // FPS for count in (first_frames, next_frames)]
    audio_filter = ';'.join(
        f'[{index}:a:0]apad=whole_len={length},atrim=end_sample={length},asetpts=N/SR/TB[a{index}]'
        for index, length in enumerate(audio_length, 1)) + ';[a1][a2]concat=n=2:v=0:a=1[audio]'
    temp = final_path.with_suffix('.en-cours.mp4')
    try:
        print('Assemblage des deux masters', flush=True)
        # The concat input reports AAC preroll as its start even though its first picture starts at zero.
        ffmpeg(
            '-y', '-copyts', '-f', 'concat', '-safe', '0', '-i', concat_path, '-i', PREVIOUS, '-i', V9,
            '-i', fr_path, '-i', en_path, '-f', 'ffmetadata', '-i', chapter_metadata,
            '-filter_complex', audio_filter, '-map', '0:v:0', '-map', '[audio]', '-map', '3:0', '-map', '4:0',
            '-map_metadata', '5', '-map_chapters', '5', '-c:v', 'copy', '-tag:v', 'hvc1',
            '-video_track_timescale', VIDEO_TICKS, '-movie_timescale', AUDIO_RATE, '-c:a', 'aac', '-b:a', '192k',
            '-metadata:s:a:0', 'language=eng', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=fra',
            '-metadata:s:s:1', 'language=eng', '-disposition:s:0', 'default', '-disposition:s:1', '0',
            '-avoid_negative_ts', 'disabled', '-movflags', '+faststart', temp,
        )
        print('Vérification des images, du son et des sous-titres', flush=True)
        result = describe(temp)
        video, audio = result['streams'][:2]
        assert (video['codec_tag_string'], video['time_base']) == ('hvc1', f'1/{VIDEO_TICKS}')
        assert video_config(temp) == video_config(PREVIOUS)
        assert video['start_pts'] == audio['start_pts'] == 0
        assert int(video['duration_ts']) == frames * VIDEO_TICKS // FPS
        assert audio['time_base'] == f'1/{AUDIO_RATE}' and int(audio['duration_ts']) == sum(audio_length)
        assert audio['tags']['language'] == 'eng'
        assert [(round(Fraction(c['start_time']) * FPS), c['tags']['title']) for c in result['chapters']] == chapters
        assert round(Fraction(result['chapters'][-1]['end_time']) * FPS) == frames
        assert captions(temp, 'fra') == french and captions(temp, 'eng') == english
        guide_cue, = (start for start, _, subtitle in english if 'exploreblackwhale.com/ship' in subtitle)
        verify_picture(temp, first_frames, frames)
        ffmpeg('-xerror', '-i', temp, '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-')
        temp.replace(final_path)
    finally:
        temp.unlink(missing_ok=True)

    report = {
        'fichier': final_path.name,
        'sources': [os.path.relpath(path, DEST) for path in (PREVIOUS, V9)],
        'images_par_seconde': FPS,
        'images': frames,
        'duree_secondes': round(frames / FPS, 6),
        'chapitres': [{'titre': title, 'image': start, 'secondes': round(start / FPS, 6)} for start, title in chapters],
        'audio': {'langue': 'eng', 'frequence_hz': AUDIO_RATE, 'echantillons': sum(audio_length)},
        'sous_titres': {'fr_351_356': len(combat_fr), 'fr_357': len(v9_fr), 'en_357': len(english)},
        'annonce_carte': timestamp(guide_cue),
        'controles': ['Décodage audio et vidéo complet', 'Paquets vidéo et cadence vérifiés image par image',
                      'Raccord sur une image clé', 'Repères de chapitre vérifiés', 'Sous-titres vérifiés après export'],
    }
    (DEST / 'verification-assemblage.json').write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(final_path)


if __name__ == '__main__':
    main()
