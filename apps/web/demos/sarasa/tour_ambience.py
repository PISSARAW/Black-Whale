"""Original mono Foley and seamless outdoor beds for Meteor City. Requires NumPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np

OUT = Path(__file__).resolve().parents[2] / "static/audio/meteor-ambience"
RATE = 32000
rng = np.random.default_rng(395397)
rand = rng.uniform


def timeline(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def noise(t, low, high):
    bins = np.fft.rfftfreq(len(t), 1 / RATE)
    band = 1 / np.sqrt((1 + (bins / high)**6) * (1 + (low / (bins + .001))**6))
    result = np.fft.irfft(np.fft.rfft(rng.normal(size=len(t))) * band, n=len(t))
    return result / result.std()


def save(name, y):
    OUT.mkdir(exist_ok=True, parents=True)
    y = .84 * y / np.max(np.abs(y))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "1", "-i", "pipe:0", "-b:a", "96k", str(OUT / (name + ".mp3"))],
                   input=y.astype("<f4").tobytes(), check=True)


def pulse(y, offset, signal):
    start = int(offset * RATE)
    end = min(len(y), start + len(signal))
    y[start:end] += signal[:end-start]


def gust(t, cycles):
    return .5 + .5 * np.sin(2*np.pi*cycles*t/(len(t)/RATE) + rand(0, 6.28))


def wind(canopy):
    t = timeline(19 if canopy else 23)
    swell = .16 + .53*gust(t, 3) + .21*gust(t, 5) + .1*gust(t, 13)
    y = noise(t, 58, 380) * (.44 + .56*swell)
    y += noise(t, 390, 1250) * swell**2 * .43
    if canopy:
        y += noise(t, 1700, 8200) * swell * (.17 + .13*gust(t, 27))
        for _ in range(430):
            a = rand(.1, 18.6)
            s = timeline(rand(.035, .29))
            flutter = noise(s, rand(1000, 4000), 9500) * np.sin(np.pi*s/s[-1])**2
            pulse(y, a, flutter * swell[int(a*RATE)] * rand(.06, .48))
    else:
        y += noise(t, 205, 230) * gust(t, 2)**4 * .15
    save("canopy" if canopy else "draft", y)


def modes(t, base, ratios, decay):
    result = np.zeros_like(t)
    for i, ratio in enumerate(ratios):
        freq = ratio*base*rand(.97, 1.03)
        result += np.sin(2*np.pi*freq*t) * np.exp(-t*(1+.35*i)/decay) / (1+.24*i)
    return result * (1-np.exp(-t*1900))


def scrap(index):
    y = timeline(3.2)*0
    base = rand(140, 320)
    for j in range(7):
        a = .02 + .88*(1-.64**j)
        t = timeline(2.18)
        clang = modes(t, base*rand(.8, 1.4), [1, 1.51, 2.58, 4.12, 6.39, 9.2, 13.8], rand(.13, .39))
        hit = noise(t, 350, 8000)*np.exp(-t*56)
        pulse(y, a, (clang+hit)*.78**j)
    save(f"scrap{index}", y)


def step(kind, index):
    t = timeline(.56)
    y = .68*noise(t, 63, 180)*np.exp(-t*32)
    y += .55*np.sin(2*np.pi*(122*t + 1.7*(1-np.exp(-t*73))))*np.exp(-t*28)
    y *= 1-np.exp(-t*670)
    toe = noise(t, 190, 900)*np.exp(-t*44)
    pulse(y, rand(.044,.075), .27*toe)
    if kind in ("stone","wood","metal"):
        y += noise(t, 630, 5100)*np.exp(-t*140)*.54
        base, decay = {"stone":(385,.015),"wood":(158,.058),"metal":(241,.132)}[kind]
        y += .39*modes(t, base, [1,1.67,2.73,5.28,8.56], decay)
    else:
        count = {"gravel":35, "soil":19, "leaves":84}[kind]
        for _ in range(count):
            s = timeline(rand(.004,.033))
            grit = noise(s, 800, 7300 if kind=="leaves" else 3700)*np.exp(-s*rand(120,450))
            pulse(y, rand(.001,.158), grit * rand(.04,.27))
        if kind=="leaves":
            y += noise(t, 1800, 9600)*np.sin(35*t)**2*np.exp(-t*11)*.47
    save(f"{kind}{index}", y)


if __name__ == "__main__":
    wind(True)
    wind(False)
    for i in range(4):
        scrap(i)
        for surface in ("soil","gravel","wood","metal","leaves","stone"):
            step(surface,i)
