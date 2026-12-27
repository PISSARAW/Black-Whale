"""Generate both Clash locales offline on Apple Silicon with Qwen3 VoiceDesign and Base."""
import hashlib
import json
import re
import subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

import numpy as np

import clash_timbre
import clash_expression
import clash_diction
from clash_lines import KAMEO_NAMES, SPEECH
from clash_pronunciation import spoken_names

WEB = Path(__file__).resolve().parents[1]
CODE = WEB / "src/lib/fighting"
AUDIO = WEB / "static/audio/clash-voices"
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit"
CACHE = Path.home() / "Library/Caches/black-whale/clash-qwen"
RATE = 24000
LANG = {"fr": "French", "en": "English"}
WAVES = json.loads(Path(__file__).with_name("clash-voice-cast.json").read_text())
CAST = {k: v for wave in WAVES for k, v in wave.items()}
TIMBRES = {
    "kurapika": "young adult man with a light, subtly androgynous male tenor, warm chest resonance and a clear soft upper register, controlled and precise, with restrained urgency",
    "hisoka": "adult man, smooth resonant light baritone, playful magician, sly smile and a hint of menace, clear fully voiced words",
    "chrollo": "soft low male baritone, composed, quietly menacing",
    "benjamin": "mature man, deep resonant bass with firm chest support, authoritative military commander, measured orders with controlled power",
    "tserriednich": "cultivated male baritone, cold aristocratic diction",
    "feitan": "adult man, lean dry male tenor, cold and threatening, short precise phrases with sharp consonants",
    "saiyu": "lively male tenor, cocky and playful",
    "theta": "young adult woman, steady midrange mezzo voice, professional bodyguard, quiet determination with tension under control",
    "biscuit": "mature woman playing a sweet youthful persona, light bright mezzo voice, playful yet firm like an experienced martial arts teacher",
    "phinks": "adult man, strong low male baritone with coarse texture and chest resonance, impatient brawler, blunt and confident",
    "franklin": "very deep resonant male bass, measured and imposing",
    "machi": "low cool female voice, incisive and terse",
    "illumi": "young adult man, clean light male tenor in a narrow even register, unnervingly polite and detached, very little inflection",
    "kalluto": "youthful light boyish voice, hushed and reserved",
    "bonolenov": "hollow resonant male bass, rhythmic and solemn",
    "shizuku": "young adult woman, soft clear midrange female voice, absent-minded and matter-of-fact, understated dry curiosity",
    "hinrigh": "smoky male baritone, relaxed under pressure",
    "mizaistom": "mature male baritone, calm authority, crisp consonants",
    "leorio": "young adult man around twenty, open warm male baritone, candid and compassionate, energetic with clear grounded projection",
    "hanzo": "young adult man, clear midrange male voice, relaxed confident ninja, quick conversational wit and disciplined timing",
    "rihan": "quiet analytical midrange male voice, deliberate diction",
    "zakuro": "young adult man, light male tenor with warm chest resonance, alert and loyal, quick nervous phrasing under control",
    "melody": "gentle warm female alto, musical and soothing",
    "basho": "gravelly male biker voice, poetic cadence",
    "camilla": "adult woman, elegant resonant mezzo soprano, imperious princess, cool entitlement and a precise impatient finish",
    "halkenburg": "young adult man, warm clear baritone, sincere idealistic leader addressing his equals with steady conviction",
    "gel": "mature female contralto, clinical and precise",
    "lynch": "adult woman, firm lower mezzo voice, tough interrogator, direct questions with crisp consonants and dry impatience",
    "luini": "excitable male tenor, manic and impulsive",
    "bill": "middle-aged man, warm steady low baritone, reliable protective guard, plainspoken and reassuring",
    "furykov": "adult man, firm low male voice, observant soldier, clipped measured commands edged with impatience",
    "cluck": "adult woman, clear midrange female voice, sharp dry wit, quick impatient rhythm with precise articulation",
    "beyond": "elderly man in his seventies, deep mature bass, weathered resonant chest voice, fearless explorer with a hearty confident smile",
    "longhi": "adult woman, composed lower mezzo voice, thoughtful negotiator, careful diction and measured restrained intonation",
    "musse": "low discreet male voice, wary and focused",
    "padaille": "adult man, sturdy mid-low male speaking voice with a slightly rough edge, cocky and combative, each word clear and distinct",
    "sayird": "tense male voice with a slight nasal edge",
    "terebellum": "deep dry male voice, unflappable and terse",
    "voconte": "smooth midrange male voice, inviting and sly",
    "yokotani": "middle-aged man, articulate male baritone, formal lawyer with smug professional courtesy, precise dry diction",
    "board": "strong female arena announcer, energetic, clear projection",
    "narrator": "warm mature female storyteller, vivid and clear",
    "reserve": "athletic male tenor, forceful and urgent",
}
RECAST = {
    "hisoka", "benjamin", "feitan", "theta", "biscuit", "phinks",
    "illumi", "shizuku", "leorio", "hanzo", "zakuro", "camilla",
    "halkenburg", "lynch", "bill", "furykov", "cluck", "beyond",
    "longhi", "padaille", "yokotani",
}
# Extra direction for individual takes selected during bilingual review.
DIRECTIONS = {
    "plain": "Speak the full line plainly in a natural speaking voice with clean consonants.",
    "close": "Close microphone, clear studio dialogue, measured rhythm and distinct vowels.",
    "chest": "Firm chest resonance, low relaxed speaking voice, concise and perfectly clear.",
    "command": "Short, precise instruction in a controlled speaking voice.",
    "grounded": "Low chest register, calm conversational speech. Articulate every word clearly.",
    "lighter": "Bright natural speaking register, clear syllables and relaxed delivery.",
    "steady": "Measured natural speech, restrained inflection and crisp, intelligible words.",
    "effort": "A brief low chest grunt on a strike, restrained and forceful.",
    "pain": "A short low groan on impact, breath knocked out, restrained.",
    "call": "A quick, firm command in a low speaking register. Clear pronunciation.",
}
TAKES = json.loads(Path(__file__).with_name("clash-qwen-takes.json").read_text())
SELECTION = json.loads((CODE / "audio/selectionLines.json").read_text())
RIVALS = json.loads((CODE / "presentation/rivalExchanges.json").read_text())
SCENES = json.loads((CODE / "audio/victoryDescriptions.json").read_text())


def lines(i):
    for key, labels in SPEECH.items():
        yield "reserve" if key.startswith(("call-", "effort-", "pain-")) else "board", key, labels[i]
    for fighter, role in CAST.items():
        yield fighter, "selection", SELECTION[fighter][i]
        for name, labels in KAMEO_NAMES.items():
            yield fighter, "call-" + name, role["call"][i].format(name=labels[i])
        for kind, sounds in [("effort", ["Ha!", "Hya!", "Hah!"]), ("pain", ["Ouf!" if not i else "Oof!", "Ah!", "Argh!"])]:
            for n, sound in enumerate(sounds):
                yield fighter, f"{kind}-{n}", sound
    for duel in RIVALS:
        for n, fighter in enumerate(duel["pair"]):
            yield fighter, "--".join(sorted(duel["pair"])), duel["lines"][2*n+i]
    for scene, shots in SCENES.items():
        for n, shot in enumerate(shots):
            yield "narrator", f"description-{scene}-{n}", shot[1+i]


def request(locale, fighter, key, text, direction=None):
    text = spoken_names(locale, fighter, key, text)
    # Spell out room numbers so the model cannot switch digits or languages.
    numbers = {"fr": {"1014": "mille quatorze", "1004": "mille quatre", "302": "trois cent deux"},
               "en": {"1014": "ten fourteen", "1004": "ten oh four", "302": "three oh two"}}
    for number, spoken in numbers[locale].items():
        text = text.replace(number, spoken)
    style = {"effort": "Short explosive martial arts attack shout.",
             "pain": "Brief involuntary grunt of pain.",
             "call": "Call for help urgently in battle."}.get(key.split("-")[0], "Brisk, expressive delivery.")
    if fighter in RECAST and (key == "selection" or "--" in key):
        style = "Natural conversational speech, clear diction at a steady pace."
    direction = direction or TAKES.get(locale, {}).get(fighter, {}).get(key)
    if direction:
        style = DIRECTIONS[direction]
    prompt = f"Native {LANG[locale]}, {TIMBRES[fighter]}. {style} Clean studio recording."
    digest = hashlib.sha256(json.dumps([MODEL, locale, text, prompt]).encode()).hexdigest()
    return CACHE / (digest + ".npy"), (text, prompt)


def recordings(i, locale, *, generate=False):
    """Keep approved VoiceDesign takes and use one bilingual reference per role."""
    keep = json.loads(Path(__file__).with_name("clash-timbre-keep.json").read_text())[locale]
    jobs, paths = {}, {}
    batches = {fighter: {} for fighter in CAST}
    for fighter, key, text in lines(i):
        path, job = request(locale, fighter, key, text)
        if fighter in CAST:
            batches[fighter][key] = job[0]
            if key not in keep[fighter]:
                continue
        jobs[path] = job
        paths[fighter, key] = path

    if generate:
        from mlx_audio.tts.utils import load_model
        import mlx.core as mx

        CACHE.mkdir(parents=True, exist_ok=True)
        mx.set_cache_limit(288 * 1024**2)
        clash_timbre.restore_sources(paths, locale, jobs)
        if any(not p.exists() for p in jobs):
            synthesize(load_model(MODEL), locale, jobs)
        model = None

    for fighter, texts in batches.items():
        candidates = clash_timbre.batch(CACHE, locale, fighter, texts)[0]
        needed = texts.keys() - set(keep[fighter])
        if generate and any(not candidates[k].exists() for k in needed):
            if model is None:
                model = load_model(clash_timbre.MODEL)
                if model.sample_rate != RATE:
                    raise ValueError("Unexpected Qwen sample rate")
            clash_timbre.record(model, CACHE, locale, fighter, texts)
        for key in needed:
            paths[fighter, key] = candidates[key]
    return paths


def synthesize(model, locale, jobs):
    import mlx.core as mx

    pending = sorted((p for p in jobs if not p.exists()), key=lambda p: len(jobs[p][0]))
    for start in range(0, len(pending), 16):
        batch = pending[start:start+16]
        texts, prompts = zip(*(jobs[p] for p in batch))
        mx.random.seed(int(batch[0].stem[:8], 16))
        for result in model.batch_generate(texts=list(texts), instructs=list(prompts),
                                           lang_code=LANG[locale].lower(), temperature=0.55,
                                           max_tokens=min(100, 24 + len(texts[-1]))):
            path = batch[result.sequence_idx]
            signal = np.asarray(result.audio, dtype=np.float32)
            if signal.size and np.isfinite(signal).all() and np.max(np.abs(signal)) > 0.001:
                tmp = path.with_suffix(".tmp.npy")
                np.save(tmp, signal)
                tmp.replace(path)
        print(locale, start + len(batch), "/", len(pending), flush=True)


def ffmpeg(signal, *args):
    return subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "pipe:0", *args], input=signal.astype("<f4").tobytes(),
        check=True, stdout=subprocess.PIPE,
    ).stdout


def process(path, fighter, key, limit):
    from scipy.signal import butter, sosfilt

    kind = key.split("-")[0]
    reaction = kind in ("effort", "pain")
    signal = np.load(path)
    band = (155, 5800) if fighter == "board" else (75, 10000)
    signal = sosfilt(butter(2, band, btype="bandpass", fs=RATE, output="sos"), signal)
    active = np.flatnonzero(np.abs(signal) > np.max(np.abs(signal)) * 0.018)
    signal = signal[max(0, active[0]-360):active[-1]+720]
    if reaction:
        signal = signal[:int(RATE * (0.36 if kind == "effort" else 0.47))]
    elif limit and len(signal) > limit * RATE:
        tempo = len(signal) / (RATE * (limit - 0.05))
        signal = np.frombuffer(ffmpeg(signal, "-af", f"atempo={tempo:.6f}",
                                      "-f", "f32le", "pipe:1"), dtype="<f4").copy()
    if len(signal) <= RATE * 0.1 or (limit and len(signal) > RATE * limit):
        raise ValueError(f"{fighter}/{key}: invalid duration {len(signal)/RATE:.3f}s")
    signal[:144] *= np.linspace(0, 1, 144)
    fade = 960 if reaction else 240
    signal[-fade:] *= np.linspace(1, 0, fade)
    rms = np.sqrt(np.mean(signal**2))
    if rms < 1e-5:
        raise ValueError(f"{fighter}/{key}: silent")
    # Soft compression keeps consonants clear without clipping the MP3 decoder.
    signal = np.tanh(signal * (0.21 if reaction else 0.18) / rms)
    return signal * min(1, 0.86 / np.max(np.abs(signal)))


def bank(destination, clips, pad=0, gap=0):
    parts, spans = [], {}
    offset = 0
    for key, signal in clips:
        silence = pad if not parts else pad + gap
        parts.extend((np.zeros(silence), signal))
        offset += silence
        spans[key] = [offset, len(signal)]
        offset += len(signal)
    parts.append(np.zeros(pad))
    destination.parent.mkdir(exist_ok=True, parents=True)
    ffmpeg(np.concatenate(parts), "-b:a", "80k", str(destination))
    decoded = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(destination), "-f", "f32le", "pipe:1"],
        check=True, stdout=subprocess.PIPE,
    ).stdout
    pcm = np.frombuffer(decoded, dtype="<f4")
    # MP3 decoders may retain up to 47 trailing samples after gapless trimming.
    if not 0 <= len(pcm) - (offset + pad) <= 47 or not np.isfinite(pcm).all():
        raise ValueError(f"{destination}: decoded {len(pcm)}, expected {offset+pad}")
    for key, (start, length) in spans.items():
        clip = pcm[start:start+length]
        if np.sqrt(np.mean(clip**2)) < 0.015 or np.max(np.abs(clip)) > 1:
            raise ValueError(f"{destination}/{key}: silent or clipped audio")
    return spans


def write_atlas(path, data):
    # Keep each [offset, length] pair together, as in the repository formatter.
    pretty = json.dumps(data, indent=2)
    path.write_text(re.sub(r"\[\s+(\d+),\s+(\d+)\s+\]", r"[\1, \2]", pretty) + "\n")


def bilingual_recordings():
    banks = {locale: recordings(i, locale, generate=True) for i, locale in enumerate(LANG)}
    # Terebellum's short non-verbal reactions drifted into a much higher register.
    # Share the six most consistent performances across locales. Snapshot first
    # because the English pain-1 take becomes the first reaction in both banks.
    shared = {
        key: banks[locale]["terebellum", source]
        for key, locale, source in (
            ("effort-0", "fr", "effort-0"),
            ("effort-1", "fr", "effort-1"),
            ("effort-2", "en", "effort-2"),
            ("pain-0", "en", "pain-1"),
            ("pain-1", "fr", "pain-1"),
            ("pain-2", "fr", "pain-2"),
        )
    }
    for paths in banks.values():
        for key, path in shared.items():
            paths["terebellum", key] = path
    return banks


def expressive_recordings():
    """Only request alternate Qwen batches where the review selected a retake."""
    banks = bilingual_recordings()
    model = None
    for i, locale in enumerate(LANG):
        texts = {f: {} for f in CAST}
        for f, key, text in lines(i):
            if f in CAST:
                spoken = request(locale, f, key, text)[1][0]
                texts[f][key] = clash_expression.alternate(f, key, spoken, locale)
        for f, choices in ACTING[locale].items():
            needed = [k for k, action in choices.items() if action in ("both", "retake")]
            if not needed:
                continue
            candidates = clash_timbre.batch(CACHE, locale, f, texts[f], take=2)[0]
            if any(not candidates[k].exists() for k in needed):
                if model is None:
                    from mlx_audio.tts.utils import load_model

                    model = load_model(clash_timbre.MODEL)
                clash_timbre.record(model, CACHE, locale, f, texts[f], take=2)
            for key in needed:
                banks[locale][f, key] = candidates[key]
    return banks


DICTION = json.loads(Path(__file__).with_name("clash-diction.json").read_text())
DICTION_REFS = Path(__file__).with_name("clash-diction-references")


def final_recordings():
    banks = expressive_recordings()
    model = None
    for i, locale in enumerate(LANG):
        spoken = {f: {} for f in CAST}
        for f, key, text in lines(i):
            if f in CAST:
                spoken[f][key] = request(locale, f, key, text)[1][0]
        for tag, job in DICTION["batches"].items():
            if job["locale"] != locale:
                continue
            fighter = job["fighter"]
            texts = clash_diction.variants(job["keys"], spoken[fighter])
            texts.update(job.get("overrides", {}))
            paths = clash_timbre.batch(CACHE, locale, tag, texts, 3, folder=DICTION_REFS)[0]
            choices = DICTION[locale][fighter]
            takes = {k: k + plan.get("suffix", "") for k, plan in choices.items()
                     if plan.get("batch") == tag}
            if any(not paths[k].exists() for k in takes.values()):
                if model is None:
                    from mlx_audio.tts.utils import load_model

                    model = load_model(clash_timbre.MODEL)
                clash_timbre.record(model, CACHE, locale, tag, texts, 3, folder=DICTION_REFS)
            for key, variant in takes.items():
                banks[locale][fighter, key] = paths[variant]
    return banks


def pack():
    from tempfile import TemporaryDirectory

    # Stage all banks before updating the matching sample indexes in the game.
    with TemporaryDirectory() as work:
        root = Path(work)
        for locale, paths in final_recordings().items():
            missing = [k for k, p in paths.items() if not p.exists()]
            if missing:
                raise ValueError(f"{locale}: {len(missing)} takes missing, including {missing[:3]}")
            render_locale(root, locale, paths)
        for path in root.rglob("*"):
            if path.is_file():
                dest = WEB / path.relative_to(root)
                dest.parent.mkdir(parents=True, exist_ok=True)
                path.replace(dest)


ACTING = json.loads(Path(__file__).with_name("clash-acting.json").read_text())
DUELS = json.loads(Path(__file__).with_name("clash-duel-intentions.json").read_text())


def render_locale(root, locale, paths):
    audio = root / AUDIO.relative_to(WEB)
    code = root / CODE.relative_to(WEB)
    (code / "audio/fighterVoiceAtlas").mkdir(parents=True, exist_ok=True)
    (code / "presentation").mkdir(exist_ok=True)

    from threading import Lock

    # Praat uses shared state while FFmpeg encodes rival exchanges concurrently.
    praat_lock = Lock()
    labels = {(f, k): t for f, k, t in lines(list(LANG).index(locale))}

    def take(fighter, key, limit=None):
        plan = DICTION[locale].get(fighter, {}).get(key, {})
        label = labels[fighter, key]
        if "batch" in plan:
            signal = process(paths[fighter, key], fighter, key, None)
            signal = clash_diction.prepare(signal, label, key, limit, plan.get("measured", False), ffmpeg)
        else:
            signal = process(paths[fighter, key], fighter, key, limit)
        if "batch" not in plan and ACTING[locale].get(fighter, {}).get(key) in ("shape", "both"):
            cue = clash_expression.direction(fighter, key, labels[fighter, key], DUELS)
            with praat_lock:
                signal = clash_expression.perform(signal, cue)
        if plan:
            return clash_diction.adjust(signal, label, key, limit, plan, ffmpeg)
        return signal

    def previous(path, default):
        return json.loads(path.read_text()) if path.exists() else default

    speech = [(k, take(f, k, 1.56 if k.startswith("call-") else None))
              for f, k in paths if k in SPEECH and f not in CAST]
    descriptions = []
    for scene, shots in SCENES.items():
        end = {"phinks": 8, "shizuku": 9, "chrollo-sun-moon": 3}.get(scene, 10)
        for n, (frame, *_) in enumerate(shots):
            until = shots[n+1][0] / 60 if n+1 < len(shots) else end
            key = f"description-{scene}-{n}"
            descriptions.append((key, take("narrator", key, until - frame / 60 - 0.04)))
    for prefix, name, clips in [("", "speech", speech), ("description-", "description", descriptions)]:
        path = code / f"audio/{name}Atlas.json"
        data = previous(path, {"sampleRate": RATE, "locales": {}})
        data["locales"][locale] = bank(audio / f"{prefix}{locale}.mp3", clips, pad=1200, gap=1200)
        write_atlas(path, data)

    for number, wave in enumerate(WAVES, 1):
        path = code / f"audio/fighterVoiceAtlas/wave-{number}.json"
        data = previous(path, {})
        for fighter in wave:
            file = f"{locale}-{fighter}.mp3"
            bank(audio / "selection" / file, [("selection", take(fighter, "selection", 2.7))])
            keys = [f"{kind}-{n}" for kind in ("effort", "pain") for n in range(3)]
            keys.extend("call-" + name for name in KAMEO_NAMES)
            clips = [(k, take(fighter, k, 1.56)) for k in keys]
            data.setdefault(fighter, {})[locale] = bank(audio / "roster" / file, clips, pad=960)
        write_atlas(path, data)

    path = code / "presentation/rivalVoiceAtlas.json"
    data = previous(path, {})
    def render_duel(duel):
        key = "--".join(sorted(duel["pair"]))
        clips = [(f, take(f, key, 3.6)) for f in duel["pair"]]
        spans = bank(audio / f"rivals/{locale}-{key}.mp3", clips, gap=4320)
        return key, list(spans.values())

    with ThreadPoolExecutor(max_workers=4) as pool:
        for key, spans in pool.map(render_duel, RIVALS):
            data.setdefault(key, {})[locale] = spans
    write_atlas(path, dict(sorted(data.items())))


if __name__ == "__main__":
    pack()
