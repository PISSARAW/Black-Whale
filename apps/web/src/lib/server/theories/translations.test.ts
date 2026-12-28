import { describe, expect, it } from 'vitest'
import { questions } from './arenaQuestions'
import { readings } from './readings'
import { editorialReviewAt } from './editorialReviews'
import { reviewedHypothesesAt } from './hypothesisReviews'
import { crosscheck } from './crosschecks'
import { withFeasibility } from './feasibility/world'
import { theories } from './catalog'
import { registryAt } from './registry'
import { visibleComparisons } from './comparisons'
import { theoryRoutes } from './paths'
import { theoryActorLabel, theoryEditionLink, theoryEditionFor } from '../../i18n/theoryPath'
import {
  matchesTranslation,
  theoryPresentation,
  portuguese,
  russian,
  japanese,
  spanish,
} from './translations'
import pt from './portuguese/content.json'
import es from './spanish/content.json'
import ptUi from './portuguese/ui.json'
import esUi from './spanish/ui.json'
import ru from './russian/content.json'
import ruUi from './russian/ui.json'
import ruTitles from './editions/ru.json'

import ja from './japanese/content.json'
import jaUi from './japanese/ui.json'
import jaTitles from './editions/ja.json'

const japaneseAbilities: Record<string, string> = {
  'Emperor Time': 'エンペラータイム',
  'Bungee Gum': 'バンジーガム',
  'Love Dial': '恋のダイヤル6700',
  'Silent Majority': 'サイレントマジョリティー',
  Contagion: 'サイキンオセン',
  'Without You': 'キミガイナイ',
  'Gallery Fake': 'ギャラリーフェイク',
  'Order Stamp': 'オーダースタンプ',
  Metamorphosen: 'メタモルフォーゼン',
  'Black Voice': 'ブラックボイス',
  'Moonlight Act': '月光条例',
  'Convert Hands': 'コンバートハンズ',
}

describe.each([
  {
    code: 'ja',
    content: ja,
    translate: japanese,
    titlePattern: /[ぁ-鿿].*？$/,
    letters: 'とはいえない',
    swap: '示されていない',
  },
  {
    code: 'ru',
    content: ru,
    translate: russian,
    titlePattern: /[а-яё].*\?$/i,
    letters: 'не доказывает',
    swap: 'не подтверждают',
  },
  {
    code: 'pt-br',
    content: pt,
    translate: portuguese,
    titlePattern: /^[^¿].+\?$/,
    letters: 'não demonstra',
    swap: 'não documentam',
  },
  {
    code: 'es',
    content: es,
    translate: spanish,
    titlePattern: /^¿.+\?$/,
    letters: 'no demuestra',
    swap: 'no documentan',
  },
] as const)('$code theories', ({ code, content, translate, titlePattern, letters, swap }) => {
  const prefix = '/' + code

  function missingCopy(value: unknown, missing: Set<string>) {
    if (!value || typeof value !== 'object') return
    if (
      'en' in value &&
      'fr' in value &&
      typeof value.en === 'string' &&
      !Object.hasOwn(content, value.en)
    )
      missing.add(value.en)
    for (const child of Object.values(value)) missingCopy(child, missing)
  }

  const rows = registryAt(theories, 420)
  it('covers the catalogue, all revisions and curated comparisons', () => {
    expect(rows).toHaveLength(155)
    const missing = new Set<string>()
    missingCopy(theories, missing)
    missingCopy(visibleComparisons(rows), missing)
    expect([...missing]).toEqual([])
    for (const row of rows) expect(translate(row.current.title.en)).toMatch(titlePattern)
  })
  it('covers the Arena prompts, scene readings, objections and editorial reviews', async () => {
    const missing = new Set<string>()
    missingCopy(readings, missing)
    for (const [, , fr, en] of questions) missingCopy({ fr, en }, missing)
    for (const row of rows) missingCopy(editorialReviewAt(row, 420), missing)
    const points = rows.flatMap((row) => reviewedHypothesesAt(row, 420, () => null))
    missingCopy(crosscheck(await withFeasibility(points, 420), 420), missing)
    expect([...missing]).toEqual([])
  }, 15000)

  it('preserves contributor handles, time codes and named Nen abilities', () => {
    const tokens = (text: string) =>
      text.match(
        /u\/[\w-]+|\b\d+:\d{2}\b|\b(?:Emperor Time|Bungee Gum|Love Dial|Silent Majority|Contagion|Without You)\b/g,
      ) ?? []
    for (const [en, localized] of Object.entries(content)) {
      expect(localized.trim(), en).not.toBe('')
      expect(localized, en).not.toMatch(/<unk>|ZXARG|\bno no\b/)
      for (const token of tokens(en)) {
        if (code === 'ja') expect(localized, en).toContain(japaneseAbilities[token] ?? token)
        else expect(tokens(localized), en).toContain(token)
      }
    }
  })

  it('keeps absence of proof distinct from proof of absence', () => {
    expect(
      translate('Fugetsu distributes letters. Delivery demonstrates no spying agreement.'),
    ).toContain(letters)
    expect(translate('Separate royal household scenes document no swap agreement.')).toContain(swap)
  })

  it('keeps localized links without changing chapter, anchor or comparison', () => {
    for (const path of [
      ...theoryRoutes(),
      '/theories',
      '/theories/arena',
      ...visibleComparisons(rows).map((c) => '/theories/arena/' + c.slug),
    ]) {
      expect(theoryEditionFor(prefix + path)).toBe(code)
      expect(theoryEditionLink(path + '?chapter=404#scene', code)).toBe(
        prefix + path + '?chapter=404#scene',
      )
    }
    expect(theoryEditionFor(prefix + '/theories/answers.json')).toBeUndefined()
  })
  it('translates copies without altering sources or cached revisions', () => {
    const row = rows[0].current
    const title = row.title.en
    const url = new URL('https://example.com' + prefix + '/theories')
    const translated = theoryPresentation(url, row)
    expect(translated.title.en).toBe(translate(title))
    expect(translated.title.fr).toBe(row.title.fr)
    expect(translated.sources[0].url).toBe(row.sources[0].url)
    expect(row.title.en).toBe(title)
    expect(theoryPresentation(new URL('/theories', url), row)).toBe(row)
    expect(
      matchesTranslation(row, translate(title).normalize('NFD').replace(/\p{M}/gu, ''), code),
    ).toBe(true)
  })
})

it.each([ptUi, ruUi, jaUi])('keeps every interface key and placeholder %#', (dictionary) => {
  for (const key of Object.keys(esUi)) {
    const value = (dictionary as Record<string, string>)[key]
    expect(value?.trim(), key).toBeTruthy()
    expect(value.match(/ZXARG\d+ZX/g), key).toEqual(key.match(/ZXARG\d+ZX/g))
  }
})

it('preserves Portuguese chapter and room references, credits and named abilities', () => {
  const anchors =
    /\b(?:\d{3,4}|TSK-17|MAY|TextureSurprised|Gallery Fake|Order Stamp|Metamorphosen|Black Voice|Moonlight Act|Convert Hands)\b|沐易部落|덕바비/g
  for (const [source, text] of Object.entries(pt)) {
    const actual = text.match(anchors) ?? []
    for (const anchor of source.match(anchors) ?? []) expect(actual, source).toContain(anchor)
    expect(text, source).not.toMatch(
      /[¿¡]|\b(?:desconociera|mismo|misma|robar|sobrevivir|recluta|senheiro)\b/i,
    )
  }
})

it('preserves uncertainty and attribution in the Portuguese readings', () => {
  expect(
    portuguese(
      'Advancement mentioned by Belerainte could motivate a guard. Like Tuffdy, Nagamam had an opportunity for traceless remote murder.',
    ),
  ).toContain('teria tido a oportunidade')
  expect(
    portuguese(
      'Circular range is assumed and the hidden face proves nothing. Elimination therefore depends on the first attack.',
    ),
  ).toContain('Supõe-se')
  expect(
    portuguese(
      'Readers suggest Shikaku or Tuffdy, killed by Hanzo. Neither is known to be Beyond’s child. The link to Luzurus remains open.',
    ),
  ).toContain('Tuffdy, morto por Hanzo')
})

it.each([
  ['ru', ruTitles, russian],
  ['ja', jaTitles, japanese],
] as const)(
  'uses the same %s titles for every revision in the archive and the Arena',
  (_, edition, translate) => {
    const titles: Record<string, string> = edition
    for (const theory of theories) {
      theory.versions.forEach((version, index) => {
        const key = theory.id + '/' + (index + 1)
        expect(titles[key], key).toBe(translate(version.title.en))
      })
    }
  },
)

it.each([
  ['ru', ru],
  ['ja', ja],
] as const)(
  'keeps %s source credits, chapter and room numbers and named techniques intact',
  (code, content) => {
    const markers =
      /\b(?:\d{3,4}|TSK-17|MAY|TextureSurprised|Gallery Fake|Order Stamp|Metamorphosen|Black Voice|Moonlight Act|Convert Hands|OneEyedKing|The Hunter Society|Nrick21|Yollix|RVANIME|Lizlo|Gouste)\b|Matsuri\+\+|沐易部落|덕바비/g
    for (const [source, text] of Object.entries(content)) {
      const normalized = code === 'ja' ? text.replaceAll('20万人', '200,000人') : text
      for (const marker of source.match(markers) ?? [])
        expect(normalized, source).toContain(
          code === 'ja' ? (japaneseAbilities[marker] ?? marker) : marker,
        )
      if (code === 'ru') expect(text, source).not.toMatch(/[Вв] (?:3\d\d|4[01]\d|420) году/)
    }
  },
)

it('uses searchable Japanese character names in every catalogue suggestion', () => {
  const rows = registryAt(theories, 420)
  const names = new Map<string, (typeof rows)[number]>()
  for (const row of rows)
    for (const h of row.current.hypotheses) for (const id of h.actors) names.set(id, row)
  for (const [id, row] of names) {
    const name = theoryActorLabel(id, jaUi)
    expect(name, id).toMatch(/[ぁ-鿿]/u)
    expect(matchesTranslation(row.current, name, 'ja'), name).toBe(true)
  }
})

it('preserves qualifications and distinguishes Japanese editorial inferences from the cited predictions', () => {
  expect(
    japanese(
      'The video presents Borksen as a possible threat or savior for Kakin. A literal shipwreck is an extrapolation in this entry.',
    ),
  ).toContain('編集部')
  expect(
    japanese(
      'The channel speculates that he recognizes a sister condemned by Beyond just as he might be.',
    ),
  ).toContain('可能性')
  expect(japanese('Cleapatro is her half-sister')).toContain('片親')
  expect(
    japanese(
      'The kiss negotiated during the game might prime Borksen for manipulation. When she tries to retrieve X, she seems to fight her own hand and takes Yes.',
    ),
  ).toContain('手の動き')
  for (const [, , , en] of questions) expect(japanese(en), en).toMatch(/？$/u)
})

it('presents Japanese titles as questions and the hypotheses under test as statements', () => {
  const rows = registryAt(theories, 420)
  const url = new URL('https://example.com/ja/theories/arena')
  const localized = theoryPresentation(url, { rows: rows.map((row) => row.current) })
  for (const row of localized.rows) {
    expect(row.title.en).toMatch(/？$/u)
    for (const h of row.hypotheses) expect(h.claim.en, row.title.en).not.toMatch(/[?？]$/u)
  }
  expect(japanese('Ties point to a maid')).toContain('ネクタイ')
})
