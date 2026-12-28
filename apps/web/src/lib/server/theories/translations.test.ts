import { describe, expect, it } from 'vitest'
import { publicText } from '../../i18n/publicText'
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

const chineseAbilities: Record<string, string> = {
  'Emperor Time': '絕對時間',
  'Bungee Gum': '伸縮自在的愛',
  'Love Dial': '戀愛撥號',
  'Silent Majority': '沉默的多數',
  Contagion: '戀之病',
  'Without You': '兩人季節',
  'Gallery Fake': '神的左手惡魔的右手',
  'Order Stamp': '人類的證明',
  Metamorphosen: '變身',
  'Black Voice': '攜帶他人的命運',
  'Moonlight Act': '月光條例',
  'Convert Hands': '轉校生',
}

const koreanAbilities: Record<string, string> = {
  'Emperor Time': '엠퍼러 타임',
  'Bungee Gum': '번지껌',
  'Love Dial': '사랑의 다이얼',
  'Silent Majority': '사일런트 머저리티',
  Contagion: '컨테이전',
  'Without You': '위드아웃 유',
  'Gallery Fake': '갤러리 페이크',
  'Order Stamp': '오더 스탬프',
  Metamorphosen: '메타모르포젠',
  'Black Voice': '블랙 보이스',
  'Moonlight Act': '문라이트 액트',
  'Convert Hands': '컨버트 핸즈',
}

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

const arabicAbilities: Record<string, string> = {
  'Emperor Time': 'وقت الإمبراطور',
  'Bungee Gum': 'بانجي غام',
  'Love Dial': 'هاتف الحب',
  'Silent Majority': 'الأغلبية الصامتة',
  Contagion: 'العدوى',
  'Without You': 'من دونك',
  'Gallery Fake': 'معرض النسخ',
  'Order Stamp': 'ختم الأوامر',
  Metamorphosen: 'ميتامورفوزن',
  'Black Voice': 'الصوت الأسود',
  'Moonlight Act': 'قانون ضوء القمر',
  'Convert Hands': 'تبديل الأيدي',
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
        if (code === 'ar') expect(localized, en).toContain(arabicAbilities[token] ?? token)
        else if (code === 'zh') expect(localized, en).toContain(chineseAbilities[token] ?? token)
        else if (code === 'ko') expect(localized, en).toContain(koreanAbilities[token] ?? token)
        else if (code === 'ja') expect(localized, en).toContain(japaneseAbilities[token] ?? token)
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
        expect(normalized, source).toContain(
          code === 'ar'
            ? (arabicAbilities[marker] ?? marker)
            : code === 'ja'
              ? (japaneseAbilities[marker] ?? marker)
              : code === 'ko'
                ? (koreanAbilities[marker] ?? marker)
                : code === 'zh'
                  ? (chineseAbilities[marker] ?? marker)
                  : marker,
        )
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

it('distinguishes questions from Arabic hypotheses without losing uncertainty or the necktie clue', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/ar/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/[?؟]$/u)
  for (const [, , , en] of questions) expect(arabic(en), en).toMatch(/؟$/u)
  expect(arabic('Ties point to a maid')).toContain('ربطات العنق')
  expect(
    arabic('The first class victims are students. A later attack on Woble remains possible.'),
  ).toContain('ممكنًا')
})

it('preserves Arabic Nen mechanics and distinguishes conjecture from source claims', () => {
  expect(arabic('A host body can fire again')).toContain('سهم')
  expect(arabic('A host body can fire again')).not.toContain('إطلاق النار')
  expect(arabic('This possibility lacks a clear order to act against Fugetsu.')).toContain(
    'غياب ما يثبت',
  )
  expect(
    arabic(
      'The video presents Borksen as a possible threat or savior for Kakin. A literal shipwreck is an extrapolation in this entry.',
    ),
  ).toContain('استنتاج إضافي')
  expect(arabic('It leaves the body')).toContain('الهالة')
})

it('separates Indonesian Arena questions from statements and disambiguates clues', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/id/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/\?$/)
  for (const [, , , en] of questions) expect(indonesian(en), en).toMatch(/\?$/)
  expect(
    indonesian(
      'A baby swap would leave two trails. Who cares for the baby entrusted to Kurapika, and where could the princess have been hidden?',
    ),
  ).toContain('dipercayakan kepada Kurapika')
  expect(
    indonesian(
      'A second vision would start exactly as the first ends. Benjamin remains in A with its persistent body.',
    ),
  ).toContain('Menurut dugaan ini')
  expect(
    indonesian(
      'The video links Oito and Beyond through visual composition and sequencing. Woble’s paternity is an editorial inference beyond the link suggested in the passage.',
    ),
  ).toContain('hipotesis redaksi')
  expect(indonesian('Ties point to a maid')).toContain('Dasi')
  expect(indonesian('A host body can fire again')).toContain('memanah')
})

it('separates Italian questions from claims and keeps the limits of the evidence', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/it/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/\?$/)
  for (const [, , , en] of questions) expect(italian(en), en).toMatch(/\?$/)
  expect(
    italian(
      'Hisoka’s post-mortem Nen restarts his heart and lungs. This revival reveals no separate curse.',
    ),
  ).toContain('non rivela una maledizione distinta')
  expect(
    italian('Myuhan’s death identifies the target. No speaker is identified by diction.'),
  ).toContain('non basta a identificare')
  expect(italian('A ritual may select a ruler without securing their safety afterward.')).toContain(
    'sovrano',
  )
  expect(
    italian(
      'Pooling curses from twenty one-year-olds might bridge the gap at odds with Beyond’s human rights rhetoric.',
    ),
  ).toContain('venti bambini di un anno')
  expect(
    italian('The speaker uses ore and reads Furykov’s aura without seeing his face.'),
  ).toContain('«ore»')
  expect(italian('Yushohi is Benjamin’s assassin and Fugetsu lacks protection.')).toContain(
    'al servizio di Benjamin',
  )
  expect(italian('Ties point to a maid')).toContain('cravatte')
})

it('keeps German hypotheses declarative and preserves the limits of the evidence', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/de/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/\?$/)
  for (const [, , , en] of questions) expect(german(en), en).toMatch(/\?$/)
  expect(
    german('Myuhan’s death identifies the target. No speaker is identified by diction.'),
  ).toContain('verrät nicht, wer spricht')
  expect(german('A tie sends Halkenburg himself')).toContain('gleichem Abstand')
  expect(
    german('A counter requiring death risks the book closing before Chrollo returns.'),
  ).toContain('Gegenangriff')
  expect(
    german(
      'Pooling curses from twenty one-year-olds might bridge the gap at odds with Beyond’s human rights rhetoric.',
    ),
  ).toContain('zwanzig einjährigen Kindern')
  expect(
    german('The speaker uses ore and reads Furykov’s aura without seeing his face.'),
  ).toContain('„ore“')
  expect(german('Yushohi is Benjamin’s assassin and Fugetsu lacks protection.')).toContain(
    'in Benjamins Diensten',
  )
  expect(
    german(
      'Readers suggest Shikaku or Tuffdy, killed by Hanzo. Neither is known to be Beyond’s child. The link to Luzurus remains open.',
    ),
  ).toContain('Keiner von beiden ist als Kind Beyonds identifiziert')
  expect(german('Urgency at the Bureau cannot diagnose infection.')).toContain('Justizbehörde')
})

it('keeps Korean hypotheses declarative and preserves the limits of the evidence', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/ko/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/\?$/)
  for (const [, , , en] of questions) expect(korean(en), en).toMatch(/\?$/)
  expect(
    korean('A counter requiring death risks the book closing before Chrollo returns.'),
  ).toContain('반격 능력')
  expect(
    korean(
      'Pooling curses from twenty one-year-olds might bridge the gap at odds with Beyond’s human rights rhetoric.',
    ),
  ).toContain('한 살배기 아이 스무 명')
  expect(
    korean('The speaker uses ore and reads Furykov’s aura without seeing his face.'),
  ).toContain('오레(俺)')
  expect(korean('Yushohi is Benjamin’s assassin and Fugetsu lacks protection.')).toContain(
    '벤자민 휘하의 암살자',
  )
  expect(
    korean(
      'Readers suggest Shikaku or Tuffdy, killed by Hanzo. Neither is known to be Beyond’s child. The link to Luzurus remains open.',
    ),
  ).toContain('누구도 비욘드의 자식으로 확인되지 않았다')
  expect(korean('Urgency at the Bureau cannot diagnose infection.')).toContain('사법국')
  expect(korean('Cause of death following the gift')).toContain('생명력')
  expect(
    korean('Myuhan’s death identifies the target. No speaker is identified by diction.'),
  ).toContain('말투만으로 화자를 특정할 수는 없다')
  expect(
    korean(
      'The comment suggests an entity. Identifying it as a former king and making the winner its host are additional hypotheses tested here.',
    ),
  ).toContain('추가 가설')
})

it('keeps Traditional Chinese hypotheses declarative and preserves the limits of the evidence', () => {
  const entries = registryAt(theories, 420)
  const { hypotheses } = theoryPresentation(new URL('https://example.com/zh/theories/arena'), {
    rows: entries.map((row) => row.current),
    hypotheses: entries.flatMap((row) => reviewedHypothesesAt(row, 420, () => null)),
  })
  expect(hypotheses).toHaveLength(384)
  for (const h of hypotheses) expect(h.claim.en, h.claim.fr).not.toMatch(/[?？]$/u)
  for (const [, , , en] of questions) expect(chinese(en), en).toMatch(/？$/u)
  expect(chinese('The doll relays its view')).toContain('操縱者')
  expect(chinese('A believed lie goes unnoticed')).toContain('信以為真')
  expect(chinese('Belerainte alone had access')).toContain('兩次襲擊的受害者')
  expect(chinese('Belerainte can reach both groups')).toContain('兩批受害者')
  expect(chinese('The Troupe might not have killed the Kurta clan')).toContain('旅團')
  expect(
    chinese('Elimination by range singles out Belerainte only if he can reach both groups.'),
  ).toContain('得先確認')
})

it('localizes character roles without replacing native names or source credits', () => {
  const artist = 'Tatoueur de Tserriednich'
  expect(publicText(artist, 'fr')).toBe(artist)
  expect(publicText(artist, 'en')).toBe('Tserriednich’s tattoo artist')
  for (const labels of [esUi, ptUi, ruUi, jaUi, arUi, idUi, itUi, deUi, koUi, zhUi]) {
    expect(publicText(artist, 'en', labels)).toBe(labels['Tserriednich Tattoo Artist'])
    expect(publicText('Silent Majority User', 'en', labels)).not.toBe('Silent Majority User')
  }
})

it('preserves the distinction between reaching victims and controlling the doll', () => {
  expect(russian('Belerainte alone had access')).toContain('жертвам обеих серий нападений')
  expect(spanish('Belerainte alone had access')).toContain('víctimas')
  expect(portuguese('Belerainte alone had access')).toContain('vítimas')
  expect(
    spanish(
      'The post notes Woble’s hair and absence from a group cover. Benjamin’s child is of unspecified sex.',
    ),
  ).toContain('no aparece en una portada')
})
