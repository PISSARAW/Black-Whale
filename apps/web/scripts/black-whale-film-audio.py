"""Stereo perspectives for the Black Whale feature. Requires NumPy and FFmpeg."""
import json
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

WEB = Path(__file__).resolve().parents[1]
CONFIG = json.loads((WEB / "demos" / "black-whale-voyage" / "film.json").read_text())
RATE = 48_000
TAU = np.float32(2 * np.pi)
rng = np.random.default_rng(358383)
starts = {}
duration = 0
for shot in CONFIG["shots"]:
    starts[shot["panel"]] = duration
    duration += shot["seconds"]
cues = CONFIG["cues"]
clock = np.arange(round(duration * RATE), dtype=np.float32) / RATE
mix = np.zeros((len(clock), 2), dtype=np.float32)


def ramp(t, a, b):
    u = np.clip((t - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def band(samples, low, high):
    bins = np.fft.rfftfreq(samples, 1 / RATE)
    raw = np.fft.rfft(rng.standard_normal(samples))
    window = 1 / (1 + (low / np.maximum(bins, .001)) ** 4)
    window /= 1 + (bins / high) ** 4
    noise = np.fft.irfft(raw * window, samples).astype(np.float32)
    return noise / max(noise.std(), 1e-8)


def bed(low, high):
    # Each tile is periodic by construction. Unequal lengths and the perspective
    # envelopes keep the layers from producing an audible common loop.
    size = int(RATE * rng.uniform(9.8, 24.9))
    return np.resize(band(size, low, high), len(clock))


def event(at, length, voice):
    start = round(at * RATE)
    end = min(len(clock), start + round(length * RATE))
    if end <= start:
        return
    t = np.arange(end - start, dtype=np.float32) / RATE
    sound, pan = voice(t)
    mix[start:end, 0] += sound * np.sqrt((1 - pan) / 2)
    mix[start:end, 1] += sound * np.sqrt((1 + pan) / 2)


def spread(waveform, level, pan=0):
    mix[:, 0] += waveform * level * np.sqrt((1 - pan) / 2)
    mix[:, 1] += waveform * level * np.sqrt((1 + pan) / 2)


def hinge(t, pitch=420):
    hit = ramp(t, 0, .011) * np.exp(-13 * t)
    return (0.6 * band(len(t), 250, 3800) + .29 * np.sin(TAU * pitch * t)) * hit


def harbor():
    release = starts["359-elan"]
    high = starts["358-dirigeable"]
    shore = (1 - .5*ramp(clock, 6, 12)) * (1-ramp(clock, release - 1.1, release + 4.5))
    spread(bed(122, 515), shore * (.062 + .014 * np.sin(TAU * 3.2 * clock)), -.33)
    spread(bed(265, 1150), shore * (.029 + .008 * np.sin(TAU * 1.1 * clock + .7)), .38)
    blimp = ramp(clock, high - 1.4, high + 1.4) * (1-ramp(clock, high + 2.8, high + 5.2))
    rotor = bed(45, 114) * (.54 + .46*np.cos(TAU*4.2*clock)**2) + .38 * np.sin(TAU*77.1*clock)
    spread(rotor, .054 * blimp, -.71 + 1.28*ramp(clock, high-.8, high+4.4))
    for at, side in [(1.2,-.69),(2.6,.47),(8.2,-.58),(12.2,.51),(17.2,.27)]:
        event(at, .45, lambda t, side=side: (.062*hinge(t),side))


def ship_horn(t):
    envelope = ramp(t, 0, .27) * (1-ramp(t, 1.72, 2.48))
    phi = TAU * (54.2 * t + .75 * t*t/(1+t))
    harmonics = ((1,.62),(2,.30),(3,.24),(4,.13),(5,.14),(7,.05),(9,.025))
    tonal = sum(a*np.sin(n*phi + .04*n*np.sin(20.3*t)) for n,a in harmonics)
    tail = (.11*np.sin(2*phi+1.6)+.07*np.sin(3*phi+.8)) * np.exp(-1.5*np.maximum(t-1.6,0))
    return .44 * (envelope*(tonal+.035*band(len(t),160,860)) + tail*ramp(t,.72,1.22)), .1


def machinery():
    depart = starts["359-elan"]
    ocean = starts["378-houle"]
    law = starts["416-annonce"]
    canopy = starts["419-quai"]
    active = ramp(clock, depart-3.8, depart+5.0) * (1-.68*ramp(clock, ocean-.5, ocean+2.6))
    active *= 1-.70*ramp(clock, law-1.1, law+.1)
    shape = .82 + .18*np.sin(TAU*2.7*clock+.19*np.sin(TAU*.52*clock))
    motor = np.sin(TAU*(44.7*clock+.032*clock**2)) + .29*np.sin(TAU*89.4*clock) + .21*np.sin(TAU*134.2*clock)
    closing = 1 - .95*ramp(clock, starts["417-loin"] + .4, duration - 1.65)
    ascend = starts["394-plongee"]
    steel = .021 * ramp(clock, ascend + 1.2, ascend + 4.1) * (1-ramp(clock, ascend+cues["orbitLift"], ascend+16.8))
    spread(motor*shape+.43*bed(30,145), (.018+.061*active+.018*ramp(clock,canopy,canopy+2))*closing + steel)
    event(depart - cues["hornLead"], 4.5, ship_horn)


def water():
    release = starts["359-elan"]
    bow = starts["378-houle"]
    lifeboat = starts["383-sortie"]
    law = starts["416-annonce"]
    basin = starts["419-quai"]
    sea = .036+.049*ramp(clock,release-1.1,release+3.3)
    sea += .082 * ramp(clock,bow-.42,bow+1.12) * (1-ramp(clock,bow+10,bow+14))
    sea += .050 * ramp(clock,lifeboat-.8,lifeboat+.8) * (1-ramp(clock,lifeboat+8.8,lifeboat+11))
    sea *= (1-.80*ramp(clock,law-1.0,law+.4)*(1-ramp(clock,law+1.3,law+3.5)))
    sea *= (1-.72*ramp(clock,basin-1,basin+.95)*(1-ramp(clock,starts["420-proue"]-2,starts["420-proue"]+.85)))
    ascend = starts["394-plongee"]
    sea += .041*ramp(clock,ascend-.15,ascend+.68)*(1-ramp(clock,ascend+4,ascend+cues["orbitLift"]+3.1))
    sea *= 1 - .14*ramp(clock, starts["417-loin"], duration)
    for side, shift in [(-.72,0),(.72,.19)]:
        low = bed(47,325)
        wet = bed(410,3200)
        swell = (.62+.38*np.cos(TAU*.53*(clock+shift)))**1.55
        spread(low+.23*wet, sea*(.77+.22*np.sin(TAU*.37*clock+.4)), side)
        spread(wet*swell, sea*.51, side)
    spray = [
        (release+2.42,.09,-.24), (release+8.3,.12,.43),
        (bow+1.96,.14,-.47), (bow+cues["bowBreak"],.36,.34), (bow+cues["fishSplash"],.124,.68),
        (ascend+.52,.16,.28), (ascend+2.2,.11,-.36),
        (lifeboat+cues["podSplash"],.28,-.39),
        (lifeboat+5.87,.17,.48),(lifeboat+7.8,.14,-.45),
    ]
    for at,gain,side in spray:
        def surf(t, energy=gain, pan=side):
            foaming = .55*band(len(t),90,2320) + .24*band(len(t),1000,6200)
            return energy*foaming*ramp(t,0,.088)*np.exp(-2.87*t),pan-.29*ramp(t,.17,.82)
        event(at,1.52,surf)


def birds():
    bow = starts["378-houle"]
    for at,pan,gain in [(1.8,-.52,.027),(4.5,.34,.037),(bow+1.63,-.63,.045),
                        (bow+cues["gullPass"]-.13,.79,.112),(bow+6.22,-.59,.044)]:
        def gull(t, side=pan, level=gain):
            note = ramp(t,0,.034)*np.exp(-6.3*t)*(1-ramp(t,.31,.49))
            reply = .43*ramp(t,.45,.49)*np.exp(-9*np.maximum(t-.49,0))
            pitch = 800+560*np.exp(-6.2*t)+99*np.sin(TAU*15*t)
            phase = TAU*np.cumsum(pitch)/RATE
            sound = .64*np.sin(phase)+.37*np.sin(2*phase)+.15*band(len(t),660,2400)
            return level*(note+reply)*sound, side*(1-1.35*ramp(t,.09,.68))
        event(at,.89,gull)


def concert():
    path = WEB / "static" / "audio" / "melody-concert.mp3"
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-ss", "22", "-i", str(path), "-t", "8",
        "-af", "highpass=f=190,lowpass=f=840", "-f", "f32le", "-ac", "1",
        "-ar", str(RATE), "pipe:1",
    ])
    music = np.frombuffer(raw, dtype="<f4")
    start = starts["383-sortie"] - 3.6

    def inside(t):
        fading = ramp(t, 0, 1.35) * (1-ramp(t,3.8,6.2))
        return .057*music[:len(t)]*fading/max(music.std(), .03), -.2

    event(start, min(8,len(music)/RATE), inside)


def gates():
    law = starts["416-annonce"]
    bridge = starts["419-passerelles"] + 1.10
    hatch = starts["383-sortie"] + cues["hatchRelease"]
    event(law+.16, .43, lambda t: (.17*hinge(t,705),.03))
    event(law+.39, 1.22, lambda t: (
        .040 * (band(len(t), 320, 1390) + .43*np.sin(TAU*724*t))
        * ramp(t,0,.03) * (1-ramp(t,.68,1.19)),.12
    ))

    def machinery(t):
        moving = ramp(t, 0, .27) * (1-ramp(t, 1.77, 2.39))
        hydraulic = .56*band(len(t),88,480) + .45*np.sin(TAU*(97*t+5*t**2))
        return .126*hydraulic*moving, .38-.39*ramp(t,.14,2.2)

    event(bridge, 2.45, machinery)
    event(hatch, 1.45, lambda t: (
        .091 * band(len(t), 120, 600) * ramp(t, 0, .13) * (1-ramp(t,.72,1.42)), -.28
    ))
    for at,gain,side in [
        (hatch,.17,.22),(hatch+1.15,.095,-.14),
        (bridge,.11,.44),(bridge+2.2,.20,-.26),(bridge+2.41,.054,.23),
        (bridge+2.64,.030,-.37),(starts["420-bassin"]+1.3,.051,.45),
    ]:
        event(at,.65,lambda t, g=gain,p=side: (g*hinge(t,286),p))


def announcement_samples(*source):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", *source, "-map", "0:a:0",
        "-af", "highpass=f=350,lowpass=f=2350,acompressor=threshold=0.11:ratio=3",
        "-f", "f32le", "-ac", "1", "-ar", str(RATE), "pipe:1",
    ])


def outside_announcement():
    master = WEB.parents[1] / "output" / "youtube" / "niveau-zero-01" / "Niveau-zero-Film-complet-EN.mp4"
    if master.is_file():
        # First intercom cue in Film-complet-EN.srt, with a little room for fades.
        raw = announcement_samples("-ss", "793.64", "-i", str(master), "-t", "4.96")
    else:
        voice = shutil.which("say")
        if not voice:
            return
        with tempfile.TemporaryDirectory(prefix="black-whale-pa-") as work:
            recording = Path(work) / "announcement.aiff"
            subprocess.run(
                [voice, "-v", "Alex", "-o", str(recording),
                 "Attention. Special martial law is now in effect. This is not a drill."],
                check=True,
            )
            raw = announcement_samples("-i", str(recording))
    voice_sample = np.frombuffer(raw, dtype="<f4")
    length = len(voice_sample) / RATE
    t = np.arange(len(voice_sample), dtype=np.float32) / RATE
    gate = ramp(t, 0, .04) * (1 - ramp(t, length - .16, length))
    line = gate * voice_sample * (.057 / max(voice_sample.std(), .02))
    law = starts["416-annonce"]
    event(law + 1.02, length, lambda t: (line[:len(t)], 0.33))
    event(law + 1.15, length, lambda t: (0.18 * line[:len(t)], -0.46))


def flight_and_surf():
    flight = starts["359-proue"]
    fish = starts["380-sillage"] + cues["fishLanding"]
    underwater = starts["383-distance"]
    rise = underwater + cues["resurface"]

    def wing(t):
        flutter = 0.26 + 0.74 * np.sin(np.pi * 5.4 * t) ** 4
        wind = band(len(t), 250, 3200) * flutter
        return .063 * wind * ramp(t, 0, .17) * (1-ramp(t,.56,1.08)), 0.68 - 1.36*ramp(t,.1,.76)

    def call(t):
        note = ramp(t, 0, .06) * np.exp(-5.4*t)
        tone = 930 + 415*np.exp(-7*t) + 52*np.sin(TAU*13*t)
        return .078 * note * np.sin(TAU*np.cumsum(tone)/RATE), .68 - 1.32*ramp(t,0,.61)

    def splash(t):
        foam = band(len(t), 345, 3900)
        return .13 * foam * ramp(t,0,.055) * np.exp(-3.9*t), .44

    event(flight + 1.92, 1.13, wing)
    event(flight + 2.15, .81, call)
    event(fish, 1.1, splash)
    event(rise, 1.05, splash)

    start = round(underwater * RATE)
    end = round((underwater + 6) * RATE)
    segment = mix[start:end]
    time = np.arange(len(segment), dtype=np.float32) / RATE
    depth = ramp(time, .20, .84) * (1 - ramp(time, cues["resurface"]-.26, cues["resurface"]+.34))
    bins = np.fft.rfftfreq(len(segment), 1/RATE)
    spectrum = np.fft.rfft(segment, axis=0)
    muted = np.fft.irfft(spectrum / (1 + (bins[:, None]/395)**4), len(segment), axis=0)
    pressure = .016 * band(len(segment), 32, 165) + .008*np.sin(TAU*47*time)
    segment[:] = segment * (1-depth[:, None]) + (muted * .71 + pressure[:, None]) * depth[:, None]


def save(destination):
    for track in (harbor, machinery, water, birds, concert, gates, outside_announcement, flight_and_surf):
        track()
    fade = ramp(clock, 0, .65) * (1-ramp(clock,duration-1.85,duration))
    pcm = (np.tanh(mix * 1.30) * fade[:, np.newaxis] * 32767).astype("<i2")
    with wave.open(str(destination), "wb") as stream:
        stream.setnchannels(2)
        stream.setsampwidth(2)
        stream.setframerate(RATE)
        stream.writeframes(pcm.tobytes())


if __name__ == "__main__":
    save(sys.argv[1])
