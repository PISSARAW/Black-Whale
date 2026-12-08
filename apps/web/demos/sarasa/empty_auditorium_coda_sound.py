"""Distant fragments of the established child voices, then the empty room."""

from pathlib import Path
import sys
import wave

import numpy as np

from formation_395_flashback_sound import kokoro_renderer
from formation_395_ranger_sound import bandpass
from formation_395_tour_sound import RATE, put

DURATION = 26


def rhythm(rng, syllable, offsets):
    """Shape five separate breaths with an irregular attack and falling pitch."""
    sound = np.zeros(RATE * 2)
    for index, onset in enumerate(offsets):
        play_rate = 1.15 + rng.uniform(-.06, .13) + .21 * np.exp(-index)
        selection = np.arange(0, len(syllable), play_rate)
        breath = np.interp(selection, np.arange(len(syllable)), syllable)
        weight = np.sin(np.linspace(0, np.pi, len(breath))) ** 1.1
        put(sound, onset, breath * weight * (.73 + .27 * rng.random()) * np.exp(-index * .22))
    return sound


def write_mix(destination):
    rng = np.random.default_rng(39739)
    time = np.arange(DURATION * RATE) / RATE
    wood_air = bandpass(rng.normal(0, 1, len(time)), 102, 2100)
    outer_air = bandpass(rng.normal(0, 1, len(time)), 82, 730)
    room = wood_air * .026 + outer_air * .032
    room *= np.interp(time, [0, .48, 14.8, 21.3, 24.0, 26], [.24, .81, .76, .46, 0, 0])
    stereo = np.column_stack((room, room)).copy()
    voice = kokoro_renderer()

    for role, onset, level, pan in (
        ("Salassa", 4.07, .332, -.27), ("Paku", 4.59, .245, .39),
        ("AudienceChild", 5.02, .19, -.58), ("Sharl", 5.41, .18, .66),
        ("Salassa", 8.19, .145, -.18), ("AudienceChild", 8.64, .095, .44),
        ("Paku", 10.37, .075, -.37),
    ):
        take = voice(dict(role=role, text="Ah!", start=0, end=1.5, speed=1.0))
        active = np.flatnonzero(np.abs(take) > np.max(np.abs(take)) * .13)
        syllable = take[active[0]:active[-1] + 1]
        syllable = syllable[:round(.175 * RATE)]
        burst = rhythm(rng, syllable, [.0, .174, .329, .527, .762])
        murmur = bandpass(burst, 240, 1780 - 405 * (onset / 11))
        for channel, side in enumerate((-1, 1)):
            volume = level * np.sqrt((1 + side * pan) / 2)
            put(stereo[:, channel], onset, murmur * volume)
            for delay, reflection in ((.079 + .024 * channel, .57), (.21, .29), (.388, .17), (.653, .09)):
                put(stereo[:, channel], onset + delay, murmur * (volume * reflection))

    mix = np.rint(np.clip(stereo, -1, 1) * 32767).astype("<i2")
    with wave.open(str(destination), "wb") as target:
        target.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        target.writeframes(mix.tobytes())


if __name__ == "__main__":
    write_mix(Path(sys.argv[1]))
