import { expect, it } from 'vitest'
import { publicText } from '../../i18n/publicText'
import { questions } from './arenaQuestions'
import { reviewedHypothesesAt } from './hypothesisReviews'
import { theories } from './catalog'
import { registryAt } from './registry'
import {
  theoryPresentation,
  portuguese,
  russian,
  chinese,
  korean,
  german,
  italian,
  indonesian,
  arabic,
  spanish,
} from './translations'
import ptUi from './portuguese/ui.json'
import esUi from './spanish/ui.json'
import ruUi from './russian/ui.json'
import zhUi from './chinese/ui.json'
import koUi from './korean/ui.json'
import deUi from './german/ui.json'
import itUi from './italian/ui.json'
import idUi from './indonesian/ui.json'
import arUi from './arabic/ui.json'
import jaUi from './japanese/ui.json'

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
