"""Resolve both shot lists to master-frame edit points."""

import argparse
import json
from pathlib import Path
import re
import subprocess

BASE = Path(__file__).resolve().parents[3]
DEMO = BASE / 'apps/web/demos/hisoka-chrollo-master'
OUTPUT = BASE / 'output/hisoka-chrollo-master-120'
SOURCE = BASE / 'output/hisoka-chrollo-doublage-integral/Hisoka-Chrollo-351-356-Kokoro-EN.mp4'
FPS = 24
CLOCK = r'(\d\d):(\d\d)'
FRAME_PAD = 12


def ffprobe():
    args = ['ffprobe', '-v', 'error', '-show_chapters', '-of', 'json', str(SOURCE)]
    return json.loads(subprocess.check_output(args))['chapters']


def frame(match):
    return FPS * (int(match[0]) * 60 + int(match[1]))


def cinema_rows():
    for line in (BASE / 'docs/hisoka-chrollo-plans-cinema.md').read_text().splitlines():
        if not re.match(r'^\| \*\*35[1-6]\.\d\d\*\*', line):
            continue
        shot, anchor, description, mode = [item.strip() for item in line.split('|')[1:5]]
        matches = re.findall(CLOCK, anchor)
        length = int(re.search(r'\*\*(\d+) s\*\*', anchor)[1])
        yield {'id': shot.strip('*'), 'anchor': frame(matches[0]), 'frames': length * FPS,
               'description': description, 'basis': mode}


def combat_rows():
    for line in (BASE / 'docs/hisoka-chrollo-choregraphie.md').read_text().splitlines():
        if not re.match(r'^\| \*\*35[1-6]-C\d\d\*\*', line):
            continue
        shot, raccord, duration, description = [item.strip() for item in line.split('|')[1:5]]
        prefix, timing = raccord.split(' · ')
        bounds = [frame(m) for m in re.findall(CLOCK, timing)]
        after = re.search(r'[Aa]près \*\*([^*]+)\*\*', prefix)
        before = re.search(r'[Aa]vant \*\*([^*]+)\*\*', prefix)
        lead = bounds[0] if not before or len(bounds) == 1 else round(sum(bounds) / len(bounds))
        yield {'id': shot.strip('*'), 'anchor': lead, 'frames': int(duration.split()[0]) * FPS,
               'after': after[1] if after else None, 'before': before[1] if before else None,
               'description': description, 'basis': 'Chorégraphie 3D'}


def chapter_rows(chapter):
    rows = [item for item in [*cinema_rows(), *combat_rows()] if item['id'].startswith(str(chapter))]
    assert len(rows) == 20
    return rows


def place_choreography(row, marks):
    after = row.get('after')
    before = row.get('before')
    if not after and before:
        return marks[before], -1
    if after and not before:
        # Put a second angle on the same cut when it has this very anchor.
        return max(marks[after], row['anchor']), 1
    if after and before:
        low, high = marks[after], marks[before]
        at = max(low, min(row['anchor'], high))
        return at, 1 if at == low and at != high else -1
    return row['anchor'], 0


def dialogue_spans():
    report = json.loads(SOURCE.with_suffix('.json').read_text())
    return [(round(item['voiceStart'] * FPS), round(item['voiceEnd'] * FPS))
            for item in report['dialogue'] if 'voiceEnd' in item]


def voice_boundary(anchor, dialogue):
    for start, end in dialogue:
        if start < anchor < end:
            return start if anchor - start < end - anchor else end
    return anchor


def plan_chapter(chapter, source_bounds):
    planned = chapter_rows(chapter)
    actions = json.loads((DEMO / 'shots' / f'{chapter}.json').read_text())
    action_by_id = {item['id']: item for item in actions}
    assert set(action_by_id) == {item['id'] for item in planned}, chapter
    assert len(actions) == len(planned)
    marks = {}
    slots = {}
    length = source_bounds[1] - source_bounds[0]
    for row in planned:
        timing, order = place_choreography(row, marks)
        marks[row['id']] = timing
        slots[row['id']] = (timing, order)
    def within_slot(row):
        timing, order = slots[row['id']]
        return timing, order, row['id']
    ordered = sorted(planned, key=within_slot)
    dialogue = dialogue_spans()
    last = source_bounds[0]
    timeline = []
    for row in ordered:
        insert = voice_boundary(source_bounds[0] + slots[row['id']][0], dialogue)
        insert = max(last, min(insert, source_bounds[0] + length - FRAME_PAD))
        last = insert
        shot = dict(action_by_id[row['id']])
        shot.update(row, sourceFrame=insert, chapter=chapter)
        timeline.append(shot)
    return {'chapter': chapter, 'sourceStartFrame': source_bounds[0],
            'sourceEndFrame': source_bounds[1], 'shots': timeline}


def main():
    args = argparse.ArgumentParser()
    args.add_argument('chapters', nargs='*', type=int, default=list(range(351, 357)))
    parsed = args.parse_args()
    OUTPUT.mkdir(exist_ok=True)
    source_chapters = ffprobe()
    result = []
    for chapter in parsed.chapters:
        bounds = source_chapters[chapter - 351]
        point = lambda key: round(float(bounds[f'{key}_time']) * FPS)
        plan = plan_chapter(chapter, (point('start'), point('end')))
        result.append(plan)
        path = OUTPUT / f'timeline-{chapter}.json'
        path.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + '\n')
        print(f"{chapter}: {len(plan['shots'])} plans, {sum(s['frames'] for s in plan['shots']) / FPS:g} s")
    if len(result) == 6:
        (OUTPUT / 'timeline.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
