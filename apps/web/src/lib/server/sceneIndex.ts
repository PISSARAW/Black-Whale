import { localizePath, type Locale } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { visibleRecords } from './voyage'

export async function sceneIndex(locale: Locale, limit?: number) {
  const chapters = await visibleRecords({ locale, limit })
  return chapters.flatMap((chapter) =>
    chapter.scenes.map((scene, index) => ({
      chapter: chapter.number,
      scene: index + 1,
      label: scene.text,
      flashback: scene.flashback,
      tier: scene.tier ?? '',
      room: scene.room ?? '',
      characters: scene.people.map((p) => p.name).join(' | '),
      url: absoluteUrl(
        localizePath('/chapters/' + chapter.number + '#scene-' + (index + 1), locale),
      ),
    })),
  )
}

function cell(value: string | number | boolean) {
  const raw = String(value)
  const safe = /^\s*[=+@-]/.test(raw) ? "'" + raw : raw
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function sceneCsv(rows: Awaited<ReturnType<typeof sceneIndex>>) {
  const header = [
    'chapter',
    'scene',
    'label',
    'flashback',
    'tier',
    'room',
    'characters',
    'url',
    'work',
    'catalogue',
    'source',
    'license',
  ]
  const records = rows.map((row) =>
    [
      row.chapter,
      row.scene,
      row.label,
      row.flashback,
      row.tier,
      row.room,
      row.characters,
      row.url,
      'Hunter × Hunter · Yoshihiro Togashi / Shueisha',
      'Ginks · Explore Black Whale · Modified',
      catalogueUrl,
      licenceUrl,
    ]
      .map(cell)
      .join(','),
  )
  return '\uFEFF' + [header.join(','), ...records].join('\r\n') + '\r\n'
}
