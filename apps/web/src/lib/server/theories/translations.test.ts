import { describe, expect, it } from 'vitest'
import esTitles from './editions/es.json'
import ptTitles from './editions/pt-br.json'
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
  chinese,
  korean,
  german,
  italian,
  indonesian,
  arabic,
  spanish,
} from './translations'
import pt from './portuguese/content.json'
import es from './spanish/content.json'
import ptUi from './portuguese/ui.json'
import esUi from './spanish/ui.json'
import ru from './russian/content.json'
import ruUi from './russian/ui.json'
import ruTitles from './editions/ru.json'
import zhContent from './chinese/content.json'
import koContent from './korean/content.json'
import deContent from './german/content.json'
import zhUi from './chinese/ui.json'
import koUi from './korean/ui.json'
import deUi from './german/ui.json'
import zhTitles from './editions/zh.json'
import koTitles from './editions/ko.json'
import deTitles from './editions/de.json'
import itContent from './italian/content.json'
import itUi from './italian/ui.json'
import itTitles from './editions/it.json'
import idContent from './indonesian/content.json'
import idUi from './indonesian/ui.json'
import idTitles from './editions/id.json'
import ar from './arabic/content.json'
import arUi from './arabic/ui.json'
import arTitles from './editions/ar.json'
import ja from './japanese/content.json'
import jaUi from './japanese/ui.json'
import jaTitles from './editions/ja.json'
import {
  chineseAbilities,
  koreanAbilities,
  japaneseAbilities,
  arabicAbilities,
} from './translations.fixtures'

const techniqueNames: Record<string, Record<string, string> | undefined> = {
  ar: arabicAbilities,
  zh: chineseAbilities,
  ko: koreanAbilities,
  ja: japaneseAbilities,
}

describe.each([
  {
    code: 'zh',
    content: zhContent,
    translate: chinese,
    titlePattern: /[\p{Script=Han}].*？$/u,
    letters: '不能證明',
    swap: '並未顯示',
  },
  {
    code: 'ko',
    content: koContent,
    translate: korean,
    titlePattern: /[가-힣].*\?$/u,
    letters: '볼 수 없다',
    swap: '확인되지 않는다',
  },
  {
    code: 'de',
    content: deContent,
    translate: german,
    titlePattern: /^[A-ZÄÖÜ].+\?$/,
    letters: 'belegt keine',
    swap: 'belegen keine',
  },
  {
    code: 'it',
    content: itContent,
    translate: italian,
    titlePattern: /^[A-ZÈ].+\?$/,
    letters: 'non dimostra',
    swap: 'non documentano',
  },
  {
    code: 'id',
    content: idContent,
    translate: indonesian,
    titlePattern: /^(?:Apakah|Bisakah|Akankah|Adakah|Benarkah|Mungkinkah) .+\?$/,
    letters: 'tidak membuktikan',
    swap: 'tidak menunjukkan',
  },
  {
    code: 'ar',
    content: ar,
    translate: arabic,
    titlePattern: /[ء-ي].*؟$/u,
    letters: 'لا يثبت',
    swap: 'لا توثّق',
  },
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
        const names = techniqueNames[code]
        if (names) expect(localized, en).toContain(names[token] ?? token)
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

  it('keeps all hypotheses declarative even when they share the catalogue title', () => {
    const { hypotheses } = theoryPresentation(
      new URL('https://example.com' + prefix + '/theories/arena'),
      {
        rows: rows.map((row) => row.current),
        hypotheses: rows.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
      },
    )
    expect(hypotheses).toHaveLength(384)
    for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/[?？؟]$/u)
    for (const [, , , en] of questions) expect(translate(en), en).toMatch(/[?？؟]$/u)
  })

  it('localizes descriptive ability labels in scene and evidence links', () => {
    for (const label of [
      "Camilla's Guardian Coercion",
      'Collaborative Drug Synthesis',
      'Room 1013 Isolation',
    ]) {
      const { label: localized } = theoryPresentation(
        new URL('https://example.com' + prefix + '/theories/arena'),
        { label },
      )
      expect(localized).not.toBe(label)
      expect(localized).toBe(translate(label))
    }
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

it.each([ptUi, ruUi, jaUi, arUi, idUi, itUi, deUi, koUi, zhUi])(
  'keeps every interface key and placeholder %#',
  (dictionary) => {
    expect(Object.keys(dictionary).sort()).toEqual(Object.keys(zhUi).sort())
    for (const key of Object.keys(zhUi)) {
      const value = (dictionary as Record<string, string>)[key]
      expect(value?.trim(), key).toBeTruthy()
      expect(value.match(/ZXARG\d+ZX/g), key).toEqual(key.match(/ZXARG\d+ZX/g))
    }
  },
)

it('preserves Portuguese chapter and room references, credits and named abilities', () => {
  const anchors =
    /\b(?:\d{3,4}|TSK-17|MAY|Zenobi|Curarpikt|bretzeloid|TextureSurprised|Gallery Fake|Order Stamp|Metamorphosen|Black Voice|Moonlight Act|Convert Hands)\b|沐易部落|덕바비/g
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
  ['es', esTitles, spanish],
  ['pt-br', ptTitles, portuguese],
  ['zh', zhTitles, chinese],
  ['ko', koTitles, korean],
  ['de', deTitles, german],
  ['it', itTitles, italian],
  ['id', idTitles, indonesian],
  ['ar', arTitles, arabic],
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
  ['es', es],
  ['pt-br', pt],
  ['zh', zhContent],
  ['ko', koContent],
  ['de', deContent],
  ['it', itContent],
  ['id', idContent],
  ['ar', ar],
  ['ru', ru],
  ['ja', ja],
] as const)(
  'keeps %s source credits, chapter and room numbers and named techniques intact',
  (code, content) => {
    const markers =
      /\b(?:\d{3,4}|TSK-17|MAY|Zenobi|Curarpikt|bretzeloid|TextureSurprised|Gallery Fake|Order Stamp|Metamorphosen|Black Voice|Moonlight Act|Convert Hands|OneEyedKing|The Hunter Society|Nrick21|Yollix|RVANIME|Lizlo|Gouste)\b|Matsuri\+\+|沐易部落|덕바비/g
    for (const [source, text] of Object.entries(content)) {
      const normalized = code === 'ja' ? text.replaceAll('20万人', '200,000人') : text
      for (const marker of source.match(markers) ?? [])
        expect(normalized, source).toContain(techniqueNames[code]?.[marker] ?? marker)
      if (code === 'ru') expect(text, source).not.toMatch(/[Вв] (?:3\d\d|4[01]\d|420) году/)
    }
  },
)

it.each([
  ['es', esUi, /[A-Za-z]/],
  ['pt-br', ptUi, /[A-Za-z]/],
  ['ru', ruUi, /[а-яё]/iu],
  ['ja', jaUi, /[ぁ-鿿]/u],
  ['zh', zhUi, /\p{Script=Han}/u],
  ['ko', koUi, /[가-힣]/u],
  ['de', deUi, /[A-Za-z]/],
  ['it', itUi, /[A-Za-z]/],
  ['id', idUi, /[A-Za-z]/],
  ['ar', arUi, /[ء-ي]/u],
] as const)(
  'uses searchable %s character names in every catalogue suggestion',
  (code, labels, pattern) => {
    const rows = registryAt(theories, 420)
    const names = new Map<string, (typeof rows)[number]>()
    for (const row of rows)
      for (const h of row.current.hypotheses) for (const id of h.actors) names.set(id, row)
    for (const [id, row] of names) {
      const name = theoryActorLabel(id, labels)
      expect(name, id).toMatch(pattern)
      expect(matchesTranslation(row.current, name, code), name).toBe(true)
    }
  },
)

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
