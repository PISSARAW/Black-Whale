import type { Locale } from '../i18n/config'
import type { Revision } from '../server/theories/registry'

type Source = Revision['sources'][number]
export type AnswerItem = { title: Revision['title']; source: Source }
export type CitableAnswer = {
  id: string
  url: string
  question: string
  answer: string
  citations: string[]
}

function quote(title: string, locale: Locale) {
  return locale === 'fr' ? '« ' + title + ' »' : '“' + title + '”'
}

function theoryQuestion(title: string, language: Locale | 'es' | 'pt-BR' | 'ru') {
  if (title.endsWith('?')) return title
  if (language === 'ru') return 'В чём суть теории «' + title + '»?'
  if (language === 'pt-BR') return 'O que propõe a teoria “' + title + '”?'
  if (language === 'es') return '¿Qué propone la teoría «' + title + '»?'
  return language === 'fr'
    ? 'Que dit la théorie ' + quote(title, language) + ' ?'
    : 'What does the theory ' + quote(title, language) + ' suggest?'
}

export function theoryAnswers(
  row: Revision,
  language: Locale | 'es' | 'pt-BR' | 'ru',
  page: string,
): CitableAnswer[] {
  const spanish = language === 'es'
  const pt = language === 'pt-BR'
  const ru = language === 'ru'
  const locale = ru || spanish || pt ? 'en' : language
  const fr = locale === 'fr'
  const source = row.sources[0]
  const title = row.title[locale]
  const { author, platform, published } = source
  const credit = source.credit?.[locale]
  const publication = source.originalTitle ? ' ' + quote(source.originalTitle, locale) : ''
  const attribution = ru
    ? 'Автор публикации' + publication + ' — ' + author + ' (' + platform + ', ' + published + ').'
    : pt
      ? 'Publicação de ' + author + ' em ' + platform + ' de ' + published + publication + '.'
      : spanish
        ? 'Publicación de ' + author + ' en ' + platform + ' del ' + published + publication + '.'
        : fr
          ? 'La publication' +
            publication +
            ' de ' +
            author +
            ' sur ' +
            platform +
            ' date du ' +
            published +
            '.'
          : 'The post' +
            publication +
            ' by ' +
            author +
            ' on ' +
            platform +
            ' is dated ' +
            published +
            '.'
  return [
    {
      id: 'qa-theory',
      url: page + '#qa-theory',
      question: theoryQuestion(title, language),
      answer: [row.summary[locale], credit].filter(Boolean).join(' '),
      citations: row.sources.map((s) => s.url),
    },
    {
      id: 'qa-source',
      url: page + '#qa-source',
      question: {
        ru: 'На какую публикацию автора ' + author + ' ссылается теория?',
        'pt-BR': 'Qual publicação de ' + author + ' é citada?',
        es: '¿Qué publicación de ' + author + ' se cita?',
        fr: 'Quelle publication de ' + author + ' est citée ?',
        en: 'Which post by ' + author + ' is cited?',
      }[language],
      answer: attribution,
      citations: [source.url],
    },
  ]
}

// The visible items are ordered by source date, with the most recent first.
export function creatorAnswers(items: AnswerItem[], locale: Locale, page: string): CitableAnswer[] {
  const fr = locale === 'fr'
  const { author, platform } = items[0].source
  const citations = [...new Set(items.map((item) => item.source.url))]
  const examples = items.slice(0, 3)
  const titles = new Intl.ListFormat(locale).format(
    examples.map((item) => quote(item.title[locale], locale)),
  )
  const n = items.length
  const count = citations.length
  const posts = count + (count === 1 ? ' publication' : ' publications')
  return [
    {
      id: 'qa-topics',
      url: page + '#qa-topics',
      question: fr
        ? 'Quelles théories du Black Whale retrouve-t-on chez ' + author + ' ?'
        : 'Which Black Whale theories does ' + author + ' discuss?',
      answer: fr
        ? 'Sur ' +
          platform +
          ', ' +
          author +
          ' aborde ' +
          (n > 3 ? 'notamment ' : '') +
          titles +
          '.'
        : author + ' discusses ' + titles + ' on ' + platform + '.',
      citations: [...new Set(examples.map((item) => item.source.url))],
    },
    {
      id: 'qa-archive',
      url: page + '#qa-archive',
      question: fr
        ? 'Combien de théories présentées par ' + author + ' sont recensées ici ?'
        : 'How many theories discussed by ' + author + ' are listed here?',
      answer: fr
        ? 'Explore Black Whale recense ' +
          n +
          (n === 1 ? ' fiche' : ' fiches') +
          ' à partir de ' +
          posts +
          ' de ' +
          author +
          ' sur ' +
          platform +
          '.'
        : 'Explore Black Whale lists ' +
          n +
          (n === 1 ? ' theory' : ' theories') +
          ' from ' +
          posts +
          ' by ' +
          author +
          ' on ' +
          platform +
          '.',
      citations,
    },
  ]
}

export function questionSchema(rows: CitableAnswer[]) {
  return rows.map(({ url, question, answer, citations }) => ({
    '@type': 'Question',
    url,
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer, url, citation: citations },
  }))
}
