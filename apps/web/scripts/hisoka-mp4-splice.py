"""Frame-accurate insertion for the project's HEVC/AAC MP4 master.

Reuse the movie's media bytes with an APFS clone. The new movie stays
self-contained and the original's picture and sound packets remain bit exact.
"""

from bisect import bisect_left, bisect_right
import ctypes
from dataclasses import dataclass
from itertools import accumulate, groupby
import os
from struct import pack, unpack_from

CONTAINERS = {b'moov', b'trak', b'mdia', b'minf', b'stbl', b'edts', b'udta'}


def u32(buffer, offset=0):
    return unpack_from('>I', buffer, offset)[0]


def replace32(buffer, offset, number):
    return buffer[:offset] + pack('>I', number) + buffer[offset + 4:]


@dataclass
class Box:
    name: bytes
    content: object

    def at(self, *names):
        item = self
        for name in names:
            item = next(child for child in item.content if child.name == name)
        return item

    def encode(self):
        data = self.content
        if isinstance(data, list):
            data = b''.join(box.encode() for box in data)
        return pack('>I4s', len(data) + 8, self.name) + data


def decode(name, body):
    if name not in CONTAINERS:
        return Box(name, body)
    children = []
    cursor = 0
    while cursor < len(body):
        size, kind = unpack_from('>I4s', body, cursor)
        assert 8 <= size <= len(body) - cursor
        children.append(decode(kind, body[cursor + 8:cursor + size]))
        cursor += size
    return Box(name, children)


def top_level(file):
    regions = {}
    length = file.stat().st_size
    at = 0
    with file.open('rb') as stream:
        while at < length:
            stream.seek(at)
            header = stream.read(8)
            size, name = unpack_from('>I4s', header)
            payload = at + 8
            if size == 1:
                size = unpack_from('>Q', stream.read(8))[0]
                payload += 8
            if not size:
                size = length - at
            assert payload <= at + size <= length
            regions[name] = at, payload, at + size
            at += size
    return regions


def moov(file, region):
    _, start, end = region
    with file.open('rb') as stream:
        stream.seek(start)
        return decode(b'moov', stream.read(end - start))


def tuples(buffer, pattern):
    count = u32(buffer, 4)
    width = 4 * len(pattern)
    return [unpack_from('>' + pattern, buffer, 8 + i * width) for i in range(count)]


def records(values, pattern):
    content = b''.join(pack('>' + pattern, *row) for row in values)
    return b'\0' * 4 + pack('>I', len(values)) + content


def sample_table(track):
    return track.at(b'mdia', b'minf', b'stbl')


def durations(track):
    return [delta for count, delta in tuples(sample_table(track).at(b'stts').content, 'II') for _ in range(count)]


def set_durations(track, ticks):
    compressed = [(len(list(group)), tick) for tick, group in groupby(ticks)]
    sample_table(track).at(b'stts').content = records(compressed, 'II')


@dataclass
class Sample:
    position: int
    size: int


def sample_sizes(table):
    data = table.at(b'stsz').content
    constant, length = unpack_from('>II', data, 4)
    return [constant] * length if constant else list(unpack_from(f'>{length}I', data, 12))


def sample_offsets(track):
    table = sample_table(track)
    sizes = iter(sample_sizes(table))
    chunks = tuples(table.at(b'stco').content, 'I')
    switches = {start: count for start, count, tag in tuples(table.at(b'stsc').content, 'III') if tag == 1}
    samples = []
    per_chunk = 0
    for index, (start,) in enumerate(chunks, 1):
        per_chunk = switches.get(index, per_chunk)
        for _ in range(per_chunk):
            size = next(sizes)
            samples.append(Sample(start, size))
            start += size
    assert next(sizes, None) is None
    return samples


def chunk_layout(samples):
    offsets = []
    lengths = []
    end = -1
    for slot in samples:
        if slot.position != end:
            offsets.append(slot.position)
            lengths.append(0)
        lengths[-1] += 1
        end = slot.position + slot.size
    return offsets, lengths


def set_sample_table(track, samples):
    table = sample_table(track)
    offsets, chunk_lengths = chunk_layout(samples)
    entries = [(i, n, 1) for i, n in enumerate(chunk_lengths, 1) if i == 1 or n != chunk_lengths[i - 2]]
    table.at(b'stco').content = records([(n,) for n in offsets], 'I')
    table.at(b'stsc').content = records(entries, 'III')
    table.at(b'stsz').content = b'\0' * 8 + pack('>I', len(samples)) + b''.join(pack('>I', s.size) for s in samples)


def track_duration(track, increase):
    head = track.at(b'tkhd')
    media = track.at(b'mdia', b'mdhd')
    edit = track.at(b'edts', b'elst')
    assert head.content[0] == media.content[0] == edit.content[0] == 0
    assert u32(edit.content, 4) == 1
    for box, offset, delta in [(head,20,increase['ms']), (media,16,increase['ticks']), (edit,8,increase['ms'])]:
        box.content = replace32(box.content, offset, u32(box.content,offset) + delta)


def embedded(track, name):
    data = sample_table(track).at(b'stsd').content
    offset = data.index(name)
    size = u32(data, offset - 4)
    return data[offset + 4:offset - 4 + size]


def validate_description(old, new, kind):
    for track in [old, new]:
        names = {item.name for item in sample_table(track).content}
        assert b'ctts' not in names and b'co64' not in names
    if kind == 'video':
        assert embedded(old,b'hvcC') == embedded(new,b'hvcC'), 'HEVC parameter sets differ'
    else:
        prefix = b'\x05\x80\x80\x80'
        assert embedded(old,b'esds').split(prefix)[1] == embedded(new,b'esds').split(prefix)[1], 'AAC config differs'


def join_samples(old, new, cut):
    base = sample_offsets(old)
    inserted = sample_offsets(new)[cut['from']:cut['to']]
    shifted = [Sample(s.position + cut['offset'],s.size) for s in inserted]
    index = cut['index']
    set_sample_table(old,base[:index] + shifted + base[index:])
    old_times = durations(old)
    new_times = durations(new)[cut['from']:cut['to']]
    set_durations(old, old_times[:index] + new_times + old_times[index:])
    track_duration(old, {'ms':cut['ms'], 'ticks':sum(new_times)})
    return len(shifted)


def video_insert(old, new, cut):
    validate_description(old,new,'video')
    old_sync = sample_table(old).at(b'stss')
    new_sync = sample_table(new).at(b'stss')
    keys = [entry[0] for entry in tuples(old_sync.content,'I')]
    count = len(durations(new))
    assert cut['frame'] + 1 in keys and cut['ms'] * 24 == count * 1000
    join_samples(old,new,{'from':0,'to':count,'index':cut['frame'],'ms':cut['ms'],'offset':cut['offset']})
    before = [(n,) for n in keys if n <= cut['frame']]
    inside = [(n + cut['frame'],) for n, in tuples(new_sync.content,'I')]
    after = [(n + count,) for n in keys if n > cut['frame']]
    old_sync.content = records(before + inside + after, 'I')


def audio_priming(track):
    return u32(track.at(b'edts',b'elst').content,12)


def audio_insert(old, new, cut):
    validate_description(old,new,'audio')
    boundary = cut['frame'] * 2000 + audio_priming(old)
    old_times = [0, *accumulate(durations(old))]
    index = bisect_left(old_times,boundary)
    assert abs(old_times[index] - boundary) <= 1024
    new_start = audio_priming(new)
    new_end = new_start + cut['ms'] * 48
    new_times = [0, *accumulate(durations(new))]
    a, b = bisect_left(new_times,new_start), bisect_left(new_times,new_end)
    assert new_times[a] == new_start and new_times[b] == new_end
    count = join_samples(old,new,{'from':a,'to':b,'index':index,'ms':cut['ms'],'offset':cut['offset']})
    roll = sample_table(old).at(b'sbgp')
    assert u32(roll.content,8) == 1
    roll.content = replace32(roll.content,12,u32(roll.content,12)+count)
    return old_times[index] - boundary


def extend_track_gap(track, cut, scale):
    ticks = durations(track)
    event = cut['frame'] * scale / 24
    i = bisect_right(list(accumulate(ticks)),event)
    assert i < len(ticks)
    added = cut['ms'] * scale // 1000
    ticks[i] += added
    set_durations(track,ticks)
    track_duration(track,{'ms':cut['ms'],'ticks':added})


def extend_chapters(movie, cut):
    chapters = movie.at(b'udta', b'chpl')
    data = chapters.content
    rebuilt = data[:9]
    cursor = 9
    for _ in range(data[8]):
        stamp,length = unpack_from('>QB',data,cursor)
        after = stamp * 24 > cut['frame'] * 10_000_000
        rebuilt += pack('>QB',stamp + cut['ms'] * 10_000 * after,length)
        rebuilt += data[cursor + 9:cursor + 9 + length]
        cursor += 9 + length
    assert len(rebuilt) == len(data)
    chapters.content = rebuilt


def patch_tracks(movie, insert, cut):
    tracks = [box for box in movie.content if box.name == b'trak']
    new = [box for box in insert.content if box.name == b'trak']
    assert len(tracks) == 4 and len(new) == 2
    movie_header = movie.at(b'mvhd')
    assert u32(movie_header.content,12) == 1000
    movie_header.content = replace32(movie_header.content,16,u32(movie_header.content,16)+cut['ms'])
    video_insert(tracks[0],new[0],cut)
    offset = audio_insert(tracks[1],new[1],cut)
    extend_track_gap(tracks[2],cut,1_000_000)
    extend_track_gap(tracks[3],cut,1000)
    extend_chapters(movie,cut)
    return offset


def clone(source, output):
    lib = ctypes.CDLL('libSystem.B.dylib',use_errno=True)
    if lib.clonefile(os.fsencode(source),os.fsencode(output),0) != 0:
        raise OSError(ctypes.get_errno(), f'Could not clone {source} to {output}')


def insert_clip(paths, timing):
    source, clip, output = paths
    base_boxes, clip_boxes = top_level(source), top_level(clip)
    movie, insert = moov(source,base_boxes[b'moov']), moov(clip,clip_boxes[b'moov'])
    clip_start, _, media_end = clip_boxes[b'mdat']
    offset = source.stat().st_size - clip_start
    cut = {**timing, 'offset':offset}
    skew = patch_tracks(movie,insert,cut)
    with clip.open('rb') as stream:
        stream.seek(clip_start)
        patch = stream.read(media_end - clip_start)
    clone(source,output)
    try:
        with output.open('r+b') as stream:
            stream.seek(0,os.SEEK_END)
            stream.write(patch)
            stream.write(movie.encode())
            stream.seek(base_boxes[b'moov'][0]+4)
            stream.write(b'free')
    except BaseException:
        output.unlink(missing_ok=True)
        raise
    return skew
