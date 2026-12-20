"""Prepare the film's stereo masters for looping playback in the walking tour."""
from pathlib import Path
import subprocess
import wave
import numpy as np

WEB = Path(__file__).resolve().parents[2]
SCORE = WEB.parents[1] / 'output/sarasa/music'
DEST = WEB / 'static/audio/meteor-score'
THEMES = {
    'comete': 'La comète',
    'dimanche': 'On joue dimanche',
    'salassa': 'Salassa',
    'foret': 'Kuroro après la forêt',
    'tombes': 'Les petites tombes',
    'serment': 'Le serment de l’Araignée',
    'cleaners': 'Power Cleaners',
}


def render(name, title):
    with wave.open(str(SCORE / (title + '.wav'))) as stream:
        assert stream.getnchannels() == stream.getsampwidth() == 2
        rate = stream.getframerate()
        samples = stream.readframes(stream.getnframes())
    track = np.frombuffer(samples, dtype='<i2').astype('f').reshape(-1, 2) / 32768
    # Wrap the opening under the final decay, preserving the original stereo balance.
    overlap = round(rate * 2.4)
    angle = np.linspace(0, np.pi / 2, overlap, dtype='f')[:, None]
    track[-overlap:] = track[-overlap:] * np.cos(angle) + track[:overlap] * np.sin(angle)
    track = track[overlap:]
    track *= min(.12 / np.sqrt(np.mean(track**2)), .91 / np.max(np.abs(track)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '2', '-i', 'pipe:0', '-b:a', '160k', str(DEST / (name + '.mp3'))],
                   input=track.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    DEST.mkdir(parents=True, exist_ok=True)
    for identifier, original in THEMES.items():
        render(identifier, original)
