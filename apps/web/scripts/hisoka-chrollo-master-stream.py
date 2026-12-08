"""Splice verified H.264 takes without writing full-length staging files."""

from pathlib import Path
from subprocess import PIPE, Popen

FFMPEG = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror']
FRAME_BYTES = 1920 * 1080 * 3 // 2
BUFFER = bytearray(FRAME_BYTES * 2)


def decode(path, elementary=False):
    source_format = ['-f', 'h264'] if elementary else []
    return Popen([*FFMPEG, '-threads', '4', *source_format, '-i', str(path),
                  '-map', '0:v:0', '-pix_fmt', 'yuv420p', '-fps_mode', 'passthrough',
                  '-threads', '1', '-f', 'rawvideo', 'pipe:1'], stdout=PIPE)


def copy_frames(consumer, producer, count):
    remaining = count * FRAME_BYTES
    scratch = memoryview(BUFFER)
    while remaining > 0:
        read = producer.readinto(scratch[:min(remaining, len(scratch))])
        if not read:
            raise EOFError(f'Flux vidéo tronqué, {remaining} octets manquants')
        consumer.write(scratch[:read])
        remaining -= read


def require_end(process):
    if process.stdout.read(1) or process.wait() != 0:
        raise ValueError('Le flux vidéo diffère de la durée prévue')


def write_section(section, source, destination):
    cursor = section['sourceStartFrame']
    for shot in section['shots']:
        cut = shot['sourceFrame']
        assert cursor <= cut
        copy_frames(destination['writer'], source, cut - cursor)
        take = destination['takes'] / f"{shot['id']}.h264"
        assert take.is_file() and take.stat().st_size, take
        with decode(take, elementary=True) as insert:
            copy_frames(destination['writer'], insert.stdout, shot['frames'])
            require_end(insert)
        cursor = cut
    copy_frames(destination['writer'], source, section['sourceEndFrame'] - cursor)


def assemble_stream(sections, locations, encoding):
    source, audio, takes, output = map(Path, locations)
    args = [*FFMPEG, '-y', '-f', 'rawvideo', '-pixel_format', 'yuv420p',
            '-video_size', '1920x1080', '-framerate', '24', '-i', 'pipe:0', '-i', str(audio),
            '-map', '0:v:0', '-map', '1:a:0', '-map', '1:s:0', '-map_metadata', '1', '-map_chapters', '1',
            *encoding, '-c:a', 'copy', '-c:s', 'copy', '-movflags', '+faststart',
            '-video_track_timescale', '24000', str(output)]
    with decode(source) as base, Popen(args, stdin=PIPE) as encoded:
        destination = {'writer': encoded.stdin, 'takes': takes}
        for section in sections:
            write_section(section, base.stdout, destination)
            print(f"Chapitre {section['chapter']} assemblé", flush=True)
        require_end(base)
        encoded.stdin.close()
        if encoded.wait() != 0:
            raise RuntimeError('L’encodeur H.264 a interrompu le master')
