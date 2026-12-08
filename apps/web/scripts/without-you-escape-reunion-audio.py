"""Let the pressure-hatch ambience give way to the interior of Magical Worm."""
import importlib.util
import json
from pathlib import Path
import sys

import numpy as np
import soundfile as sf

script = Path(__file__).with_name('without-you-escape-threat-audio.py')
spec = importlib.util.spec_from_file_location('threat_audio', script)
threat = importlib.util.module_from_spec(spec)
spec.loader.exec_module(threat)
opening = threat.opening
RATE = opening.RATE
SLAM = 7.73


def environment(mix):
    clock = opening.clock(20)
    shut = np.interp(clock, [0, 6.88, 7.52, SLAM - .008, SLAM + .023, 20], [1, .87, .55, .41, 0, 0])
    phase = 2 * np.pi * (58.4 * (clock + 20) + .090 * np.sin(1.7 * (clock + 20)))
    motor = .81 * np.sin(phase) + .27 * np.sin(phase * 2.01) + .18 * opening.band(clock, 94, 203)
    opening.add(mix, shut * .021 * motor, (0, 1, -.12))
    for pan in [-.59, .57]:
        wash = .035 * opening.band(clock, 54, 335) + .023 * opening.band(clock, 270, 2160)
        opening.add(mix, wash * .075 * shut, (0, 1, pan))
    air = np.interp(clock, [0, 2.8, 5.48, 7.74, 8.22, 14, 20], [.95, .68, .78, .43, .24, .25, .27])
    opening.add(mix, opening.band(clock, 153, 681) * air, (0, .035, .23))


def impacts(mix):
    t = opening.clock(.38)
    report = opening.band(t, 59, 330) + .42 * opening.band(t, 340, 1650)
    contour = (1 - np.exp(-168 * t)) * np.exp(-19 * t)
    for at, gain, pan in [(4.39, .085, .19), (5.57, .102, .14), (5.83, .059, -.13), (SLAM, .35, -.06)]:
        opening.add(mix, report * contour, (at, gain, pan))
    for delay, gain, pan in [(.108, .16, .42), (.25, .098, -.42), (.49, .043, .62), (.75, .024, -.53)]:
        opening.add(mix, report * contour, (SLAM + delay, gain, pan))
    t = opening.clock(.14)
    latch = opening.band(t, 390, 3600) * (1 - np.exp(-1420 * t)) * np.exp(-68 * t)
    opening.add(mix, latch, (13.54, .034, -.18))


def movements(mix):
    marks = [
        (.78, .71, .032, 107, 1040, -.29), (2.24, .45, .027, 111, 860, -.32),
        (3.65, .59, .034, 282, 2900, .25), (4.43, .39, .050, 310, 2320, .13),
        (6.21, .47, .018, 167, 850, .16), (7.15, .56, .014, 108, 882, -.17),
        (8.55, .80, .013, 370, 1900, .13), (10.67, .68, .012, 322, 978, .25),
        (13.47, .51, .016, 151, 1067, -.12), (14.32, .36, .019, 424, 2190, -.15),
        (15.22, .66, .022, 125, 1120, -.39), (15.94, 1.19, .035, 450, 2900, -.07),
        (17.39, .92, .025, 320, 1660, .11), (18.83, 1.08, .014, 288, 1210, -.11),
    ]
    for at, length, gain, low, high, pan in marks:
        t = opening.clock(length)
        contour = np.sin(np.pi * (t / length) ** .58) ** 1.74
        opening.add(mix, opening.band(t, low, high) * contour, (at, gain, pan))


def main():
    out, previous_dir = map(Path, sys.argv[1:])
    out.mkdir(parents=True, exist_ok=True)
    previous, rate = sf.read(previous_dir / 'mix.wav')
    assert rate == RATE
    score = json.loads(opening.SCORE.with_name('escapeReunionScore.json').read_text())
    mix = np.zeros((score['duration'] * RATE, 2))
    environment(mix)
    impacts(mix)
    movements(mix)
    threat.reveal.concert.rehearsal.passage.voices(mix, score, out)
    n = round(.032 * RATE)
    mix[:n] += np.linspace(1, 0, n)[:, None] ** 2 * (previous[-1] - mix[0])
    assert np.max(np.abs(mix)) < 1 and np.all(np.isfinite(mix))
    sf.write(out / 'mix.wav', mix, RATE, subtype='PCM_24')


if __name__ == '__main__':
    main()
