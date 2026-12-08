"""Assemble the approved Meteor City animatics through Kuroro's first live line."""

import re
import subprocess
import sys
import tempfile
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[3] / "output" / "sarasa"
MASTER = "Meteor-City-Flashback-00m00-06m00-Montage-Kokoro-EN"
SUFFIX = "-Kokoro-EN.mp4"
OPENING = "Chapitre-395-00-160s-Montage-Musical-V2"
OPENING_TITLES = [
    "La trouvaille", "L’arrivée d’Uvô", "Le face-à-face", "La moto de Phinks",
    "La seconde cassette", "Le père Rizole", "Le serment", "La première lecture",
]
EXCERPTS = [
    ("Les Clean Rangers", "Les-Clean-Rangers-160-180s-V2"),
    ("Le rendez-vous du dimanche", "Le-Rendez-Vous-Du-Dimanche-180-200s-V2"),
    ("Le premier scénario", "Le-Premier-Scenario-200-220s-V2"),
    ("Retour à la Comète", "Retour-A-La-Comete-220-240s-V2"),
    ("Avant le premier enregistrement", "Avant-Le-Premier-Enregistrement-240-260s-V2"),
    ("Le jour de la projection", "Le-Jour-De-La-Projection-260-280s"),
    ("Salassa prend la main", "Salassa-Prend-La-Main-280-300s-V2"),
    ("L’allumage du projecteur", "L-Allumage-Du-Projecteur-300-320s"),
    ("La panne de la projection", "La-Panne-De-La-Projection-320-340s"),
    ("Kuroro prend le micro", "Kuroro-Prend-Le-Micro-340-360s-V2"),
]

RESUMPTION = ("La reprise de la mission", "La-Reprise-De-La-Mission-360-380s")

MISSION_LIVE = ("La mission en direct", "La-Mission-En-Direct-380-400s")

MISSION_FINALE = ("La victoire des Power Cleaners", "Victoire-Des-Power-Cleaners-400-420s")

AFTER_SCREENING = ("Après la projection", "Apres-La-Projection-420-470s")

FOUNDING = ("Le poids du choix", "Le-Poids-Du-Choix-970-1020s")
LEADERSHIP = ("Le premier chef", "Le-Premier-Chef-920-970s")
TROUPE_DECISION = ("Le choix de la troupe", "Le-Choix-De-La-Troupe-870-920s")
THREE_YEARS = ("Three Years", "Trois-Ans-820-870s")
VIGIL = ("La veillée de Salassa", "La-Veillee-De-Salassa-770-820s")
DISCOVERY = ("La découverte", "La-Decouverte-720-770s")
FOREST_SEARCH = ("La forêt sous la pluie", "La-Foret-Sous-La-Pluie-670-720s")
SEARCH_CALL = ("L’appel aux recherches", "L-Appel-Aux-Recherches-620-670s")
SALASSA_ABSENCE = ("L’absence de Salassa", "L-Absence-De-Salassa-570-620s")
TROUPE_DREAM = ("Le rêve de la troupe", "Le-Reve-De-La-Troupe-520-570s")
TROUPE_BEGINNINGS = ("Les débuts de la troupe", "Les-Debuts-De-La-Troupe-470-520s")

OPENING_SHOTS = [
    "La-Trouvaille-20s-Survol", "L-Arrivee-D-Uvo-20-40s-V5", "Le-Face-A-Face-40-60s-V5",
    "La-Moto-De-Phinks-60-80s-V3", "La-Seconde-Cassette-80-100s-V2", "Le-Pere-Rizole-100-120s",
    "Le-Serment-120-140s-V2", "La-Premiere-Lecture-140-160s",
]
RECORDING_INDEX = 12
RECORDING_IN = 6
RECORDING_DURATION = 11.5
REPLACEMENTS = set(range(33))
REVISED_SCORE = {
    0: ("La comète", 0, 0.095), 1: ("La comète", 10, 0.11),
    2: ("La comète", 25, 0.08), 3: ("On joue dimanche", 8, 0.10), 5: ("Les petites tombes", 3, 0.09),
    6: ("Le serment de l’Araignée", 8, 0.12), 7: ("On joue dimanche", 21, 0.11),
}


def ffmpeg(*args, capture=False):
    return subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *map(str, args)],
        check=True, stdout=subprocess.PIPE if capture else None,
    ).stdout


def source(stem):
    return OUTPUT / f"Meteor-City-{stem}{SUFFIX}"


def clock_ms(value):
    hour, minute, seconds, millisecond = re.split(r"[:,]", value)
    return ((int(hour) * 60 + int(minute)) * 60 + int(seconds)) * 1000 + int(millisecond)


def timecode(ms):
    minutes, remainder = divmod(ms, 60_000)
    seconds, fraction = divmod(remainder, 1000)
    return f"{minutes // 60:02}:{minutes % 60:02}:{seconds:02},{fraction:03}"


def captions(path, offset_ms, in_ms, duration_ms):
    text = ffmpeg("-i", path, "-map", "0:s:0", "-f", "srt", "pipe:1", capture=True).decode()
    for block in re.split(r"\n\s*\n", text.strip()):
        _, times, *body = block.splitlines()
        start, stop = times.split(" --> ")
        first = max(0, clock_ms(start) - in_ms)
        last = min(duration_ms, clock_ms(stop) - in_ms)
        if first < last:
            yield (timecode(first + offset_ms), timecode(last + offset_ms), body)


def make_components(folder, clips, corrected):
    subtitles = []
    # The animatic exports put picture in MP4 track 1. Match that track so the
    # manifest can read each export directly while sound and captions are rebuilt.
    chunks = ["ffconcat version 1.0", "stream", "exact_stream_id 0x1"]
    audio_encode = [
        "ffmpeg", "-v", "error", "-f", "s16le", "-ar", "48000", "-ac", "2", "-i", "pipe:0",
        "-c:a", "aac", "-b:a", "192k", str(folder / "audio.m4a"),
    ]
    with subprocess.Popen(audio_encode, stdin=subprocess.PIPE) as encoder, encoder.stdin as track:
        offset_ms = 0
        for index, (stem, duration, in_point) in enumerate(clips):
            path = source(stem)
            revised = corrected and index in REPLACEMENTS
            if revised:
                path = OUTPUT / "corrections" / path.name
            name = f"picture-{index:02}.mp4"
            if in_point:
                ffmpeg("-ss", in_point, "-i", path, "-t", duration, "-map", "0:v:0", "-map_chapters", "-1",
                       "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", folder / name)
            else:
                (folder / name).symlink_to(path)
            chunks.extend([f"file {name}", f"duration {duration}"])
            pcm = mix_clip(path, (index, duration, offset_ms / 1000), corrected, in_point)
            assert len(pcm) == duration * 48000 * 4, path.name
            track.write(pcm)
            duration_ms = round(duration * 1000)
            subtitles.extend(captions(path, offset_ms, round(in_point * 1000), duration_ms))
            offset_ms += duration_ms
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, audio_encode)
    (folder / "picture.ffconcat").write_text("\n".join(chunks) + "\n")
    (folder / "captions.srt").write_text("".join(
        f"{index}\n{start} --> {stop}\n" + "\n".join(body) + "\n\n"
        for index, (start, stop, body) in enumerate(subtitles, 1)
    ))


def mix_clip(path, clip, corrected, in_point):
    index, duration, offset = clip
    target = ("-ac", "2", "-ar", "48000", "-t", duration, "-f", "s16le", "pipe:1")
    if corrected and index < 8 and index not in REVISED_SCORE:
        return ffmpeg("-ss", offset, "-i", source(OPENING), "-map", "0:a:0", *target, capture=True)
    if corrected and index in REVISED_SCORE:
        theme, start, level = REVISED_SCORE[index]
        music = OUTPUT / "music" / (theme + ".wav")
        mix = (f"[1:a]volume={level},afade=t=in:d=0.8,afade=t=out:st=18.45:d=1.55[score];"
               "[0:a][score]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92:level=0")
        return ffmpeg("-i", path, "-ss", start, "-stream_loop", "-1", "-i", music,
                      "-filter_complex", mix, *target, capture=True)
    return ffmpeg("-ss", in_point, "-i", path, "-map", "0:a:0", *target, capture=True)


def write_chapters(path, corrected):
    chapters = [(title, 20) for title in OPENING_TITLES + [title for title, _ in EXCERPTS]]
    if corrected:
        chapters.extend((title, duration) for title, _, duration in extra_chapters())
        title, _ = chapters[RECORDING_INDEX]
        chapters[RECORDING_INDEX] = (title, RECORDING_DURATION)
    with path.open("w") as metadata:
        metadata.write(";FFMETADATA1\n")
        start = 0
        for title, duration in chapters:
            end = start + round(duration * 1000)
            metadata.write(f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={start}\nEND={end}\ntitle={title}\n")
            start = end


def extra_chapters():
    for (title, stem), duration in ((RESUMPTION, 20), (MISSION_LIVE, 20),
                                    (MISSION_FINALE, 20), (AFTER_SCREENING, 50), (TROUPE_BEGINNINGS, 50),
                                    (TROUPE_DREAM, 50), (SALASSA_ABSENCE, 50), (SEARCH_CALL, 50), (FOREST_SEARCH, 50), (DISCOVERY, 50), (VIGIL, 50), (THREE_YEARS, 50), (TROUPE_DECISION, 50), (LEADERSHIP, 50), (FOUNDING, 50)):
        if not (OUTPUT / "corrections" / source(stem).name).is_file():
            break
        yield title, stem, duration


def main():
    corrected = "--corrected" in sys.argv[1:]
    start = [(stem, 20, 0) for stem in OPENING_SHOTS] if corrected else [(OPENING, 160, 0)]
    clips = start + [(stem, 20, 0) for _, stem in EXCERPTS]
    if corrected:
        clips.extend((stem, duration, 0) for _, stem, duration in extra_chapters())
        stem = clips[RECORDING_INDEX][0]
        clips[RECORDING_INDEX] = (stem, RECORDING_DURATION, RECORDING_IN)
    output = OUTPUT / ("Meteor-City-Flashback-Montage-Kokoro-EN-Corrige.mp4" if corrected else f"{MASTER}.mp4")
    with tempfile.TemporaryDirectory(prefix="meteor-city-master-", dir=OUTPUT) as temp:
        folder = Path(temp)
        make_components(folder, clips, corrected)
        write_chapters(folder / "chapters.txt", corrected)
        final = folder / "assembled.mp4"
        ffmpeg("-f", "concat", "-safe", "1", "-i", folder / "picture.ffconcat",
               "-i", folder / "audio.m4a", "-i", folder / "captions.srt",
               "-f", "ffmetadata", "-i", folder / "chapters.txt",
               "-map", "0:v:0", "-map", "1:a:0", "-map", "2:s:0", "-map_chapters", "3",
               "-c:v", "copy", "-c:a", "copy", "-c:s", "mov_text",
               "-metadata:s:a:0", "language=eng", "-metadata:s:s:0", "language=eng",
               "-movflags", "+faststart", final)
        final.replace(output)
    print(output)


if __name__ == "__main__":
    main()
