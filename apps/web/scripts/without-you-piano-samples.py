"""Render the banquet cue from the local General MIDI acoustic grand samples."""

from dataclasses import dataclass
from pathlib import Path
from struct import unpack_from

import numpy as np

RATE = 48_000
BANK = Path('/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls').read_bytes()


@dataclass(frozen=True)
class Zone:
    low: int
    high: int
    raw: bytes
    sample_index: int


def chunks(start, end):
    cursor = start
    while cursor + 8 <= end:
        tag, size = unpack_from('<4sI',BANK,cursor)
        first = cursor+8
        yield tag, first, first+size
        cursor = first + size + size%2


def children(first, last):
    return {(BANK[a:a+4] if t==b'LIST' else t): (a+(4 if t==b'LIST' else 0),b)
            for t,a,b in chunks(first,last)}


def piano_zones(instruments):
    for _,start,end in chunks(*instruments):
        parts = children(start+4,end)
        _,bank,program = unpack_from('<III',BANK,parts[b'insh'][0])
        if bank or program:
            continue
        for _,a,b in chunks(*parts[b'lrgn']):
            region = children(a+4,b)
            low,high = unpack_from('<HH',BANK,region[b'rgnh'][0])
            index, = unpack_from('<I',BANK,region[b'wlnk'][0]+8)
            x,y = region[b'wsmp']
            yield Zone(low,high,BANK[x:y],index)
        return


def tone(zone, note, wave_table):
    hold, pitch = note
    table, waves = wave_table
    shift, = unpack_from('<I',BANK,table+8+4*zone.sample_index)
    header = waves+shift
    length, = unpack_from('<I',BANK,header+4)
    wave = children(header+12,header+8+length)
    _,channels,rate,_,_,bits = unpack_from('<HHIIHH',BANK,wave[b'fmt '][0])
    assert (channels,bits) == (1,8)
    first,last = wave[b'data']
    raw = (np.frombuffer(BANK[first:last],dtype=np.uint8).astype('f4')-128)/128
    _,unity,cents,_,_,loops = unpack_from('<IHhiII',zone.raw)
    _,_,loop,length = unpack_from('<IIII',zone.raw,20)
    assert loops == 1 and 0 <= loop < loop+length <= len(raw)
    t = np.arange(round((hold+.39)*RATE))/RATE
    ratio = 2**((pitch-unity+cents/100)/12)
    clock = t*rate*ratio
    selected = np.where(clock < loop+length, clock, loop+(clock-loop)%length)
    indexed = np.arange(len(raw)+1)
    raw = np.r_[raw,raw[loop]]
    # The strike and early decay come from the sampled piano; the dampers follow the visible key release.
    envelope = np.exp(-t*.83) * np.exp(-9.7*np.maximum(t-hold,0)) * np.minimum(1,t*2600)
    return np.interp(selected,indexed,raw)*envelope


def place(mix, data, start):
    at = round(start*RATE)
    size = min(len(data),len(mix)-at)
    mix[at:at+size] += data[:size]


def sampled_piano(score):
    root=children(12,len(BANK))
    zones=list(piano_zones(root[b'lins']))
    assert len(zones)==10
    pool=root[b'ptbl'][0],root[b'wvpl'][0]
    fps=score['fps']
    beat=lambda at: round(at*fps)/fps
    mix=np.zeros((round(score['duration']*RATE),2))
    for hand,level in (('left',.73),('right',.93)):
        chords=[c for c in score['piano'] if c[hand]]
        for i,chord in enumerate(chords):
            start=beat(chord['at'])
            following=chords[i+1]['at'] if i+1 < len(chords) else 21.8
            end=min(start+chord['hold'],beat(following)-2/fps)
            for pitch in chord[hand]:
                zone=next(z for z in zones if z.low <= pitch <= z.high)
                source=tone(zone,(end-start,pitch),pool)
                spread=np.clip((pitch-61)*.014,-.39,.39)
                sound=source[:,None]*np.sqrt([1-spread,1+spread])
                place(mix,sound*(.9+.074*np.sin(i*2.67))*level,start)
    return mix
