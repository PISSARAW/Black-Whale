"""Apply reviewed name spellings to the synthesis input only."""
import json
import re
from pathlib import Path


def load_readings():
    lexicon = json.loads(Path(__file__).with_name("clash-pronunciation.json").read_text(encoding="utf-8"))
    readings = {}
    for locale, names in lexicon.items():
        for spelling, variants in names.items():
            for pronunciation, clips in variants.items():
                for clip in clips:
                    entry = readings.setdefault((locale, clip), {})
                    if spelling in entry:
                        raise ValueError(f"Duplicate pronunciation for {locale}/{clip}: {spelling}")
                    entry[spelling] = pronunciation
    return readings


READINGS = load_readings()


def spoken_names(locale, fighter, key, text):
    """Match complete names, including possessives and French elisions, in one pass."""
    clip = f"{fighter}/{key}"
    mapping = READINGS.get((locale, clip))
    if not mapping:
        return text
    alternatives = "|".join(re.escape(s) for s in sorted(mapping, key=len, reverse=True))
    pattern = re.compile(rf"(?<!\w)(?:{alternatives})(?!\w)")
    matches = set(pattern.findall(text))
    if matches != mapping.keys():
        raise ValueError(f"Stale pronunciation for {locale}/{clip}: {mapping.keys() - matches}")
    return pattern.sub(lambda match: mapping[match[0]], text)
