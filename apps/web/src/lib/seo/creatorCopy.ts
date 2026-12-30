import { creatorSubject } from './creatorSubjects'
import type { CreatorLanguage } from './creatorLanguages'
import { spotlights } from './creatorSpotlights'

type Publication = {
  source: { author: string; platform: string; published: string }
  edition: string
  topic: string
  title: string
  focus: string
}

type Wording = {
  series: string
  lead: (author: string, platform: string, date: string) => string
  check: string
  another: string
}

const wording: Record<CreatorLanguage, Wording> = {
  en: {
    series: 'Hunter × Hunter theories',
    lead: (a, p, d) => 'On ' + d + ', ' + a + ' discussed this theory on ' + p,
    check: 'What to check',
    another: 'Another theory discussed',
  },
  fr: {
    series: 'Théories Hunter × Hunter',
    lead: (a, p, d) => 'Le ' + d + ', ' + a + ' aborde cette hypothèse sur ' + p,
    check: 'Point à vérifier',
    another: 'Autre piste examinée',
  },
  es: {
    series: 'Teorías de Hunter × Hunter',
    lead: (a, p, d) => 'El ' + d + ', ' + a + ' analiza esta hipótesis en ' + p,
    check: 'Punto por verificar',
    another: 'Otra hipótesis analizada',
  },
  'pt-br': {
    series: 'Teorias de Hunter × Hunter',
    lead: (a, p, d) => 'Em ' + d + ', ' + a + ' discute esta hipótese no ' + p,
    check: 'O que verificar',
    another: 'Outra hipótese em discussão',
  },
  it: {
    series: 'Teorie su Hunter × Hunter',
    lead: (a, p, d) => 'Ipotesi discussa da ' + a + ' su ' + p + ' in data ' + d,
    check: 'Da verificare',
    another: 'Un’altra ipotesi esaminata',
  },
  de: {
    series: 'Hunter × Hunter-Theorien',
    lead: (a, p, d) => 'Am ' + d + ' diskutiert ' + a + ' auf ' + p + ' diese Theorie',
    check: 'Offener Punkt',
    another: 'Eine weitere Theorie',
  },
  id: {
    series: 'Teori Hunter × Hunter',
    lead: (a, p, d) => 'Pada ' + d + ', ' + a + ' membahas teori ini di ' + p,
    check: 'Hal yang perlu diperiksa',
    another: 'Teori lain yang dibahas',
  },
  ar: {
    series: 'نظريات Hunter × Hunter',
    lead: (a, p, d) => 'في ' + d + '، ناقش ' + a + ' هذه الفرضية على ' + p,
    check: 'نقطة للتحقق',
    another: 'فرضية أخرى قيد النقاش',
  },
  ru: {
    series: 'Теории Hunter × Hunter',
    lead: (a, p, d) => d + ' ' + a + ' разбирает эту гипотезу на ' + p,
    check: 'Что стоит проверить',
    another: 'Ещё одна гипотеза',
  },
  ja: {
    series: 'Hunter × Hunter 考察',
    lead: (a, p, d) => d + 'に' + a + 'が' + p + 'で取り上げた説',
    check: '検証のポイント',
    another: '別の考察',
  },
  zh: {
    series: 'Hunter × Hunter 推論',
    lead: (a, p, d) => a + ' 於 ' + d + '在 ' + p + ' 探討的假說',
    check: '待驗證的關鍵',
    another: '另一個探討的假說',
  },
  ko: {
    series: 'Hunter × Hunter 가설',
    lead: (a, p, d) => d + ' ' + a + ' 님이 ' + p + '에서 다룬 가설',
    check: '확인할 점',
    another: '함께 다룬 가설',
  },
}

export function creatorCopy(language: CreatorLanguage, works: Publication[]) {
  const { source, title, focus } = works[0]
  const { author, platform, published } = source
  const { series, lead, check, another } = wording[language]
  const visible = new Set(works.map((work) => work.edition))
  const portrait = spotlights.find((item) => item.editions.every((key) => visible.has(key)))
  const prefix = author + ' — ' + series + ' · '
  if (portrait) {
    const [subject, intro] = portrait.text[language]
    return { title: prefix + subject, description: intro, intro, check: '' }
  }

  const date = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(published),
  )
  const intro = lead(author, platform, date) + ' — ' + title
  const second = works.find((work) => work.topic !== works[0].topic) ?? works[1]
  return {
    title: prefix + creatorSubject(language, works[0]),
    description: intro,
    intro,
    check: second ? another + ' — ' + second.title : check + ' — ' + focus,
  }
}
