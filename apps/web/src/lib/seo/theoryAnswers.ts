import type { Locale } from '../i18n/config'
import type { Revision } from '../server/theories/registry'

type TheoryLanguage =
  Locale | 'es' | 'pt-BR' | 'ru' | 'ja' | 'ar' | 'id' | 'it' | 'de' | 'ko' | 'zh-Hant'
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

function theoryQuestion(title: string, language: TheoryLanguage) {
  if (language === 'ar') return title.endsWith('؟') ? title : 'ما مضمون نظرية «' + title + '»؟'
  if (language === 'ja') return title.endsWith('？') ? title : '「' + title + '」とはどんな説？'
  if (title.endsWith('?')) return title
  const questions = {
    'zh-Hant': '「' + title + '」這則推論的內容是什麼？',
    ko: '‘' + title + '’ 가설은 어떤 내용인가요?',
    de: 'Was besagt die Theorie „' + title + '“?',
    it: 'Che cosa sostiene la teoria «' + title + '»?',
    id: 'Apa isi teori “' + title + '”?',
    ru: 'В чём суть теории «' + title + '»?',
    'pt-BR': 'O que propõe a teoria “' + title + '”?',
    es: '¿Qué propone la teoría «' + title + '»?',
    fr: 'Que dit la théorie ' + quote(title, 'fr') + ' ?',
    en: 'What does the theory ' + quote(title, 'en') + ' suggest?',
  }
  return questions[language]
}

function arabicAttribution({ author, platform, published, originalTitle }: Source) {
  const title = originalTitle ? ' بعنوان «' + originalTitle + '»' : ''
  return 'نشر ' + author + ' هذا المحتوى على ' + platform + ' بتاريخ ' + published + title + '.'
}

function sourceAttribution(source: Source, language: TheoryLanguage, locale: Locale) {
  const { author, platform, published } = source
  const publication = source.originalTitle ? ' ' + quote(source.originalTitle, locale) : ''
  if (language === 'ar') return arabicAttribution(source)
  if (language === 'ja')
    return (
      author +
      'が' +
      published +
      'に' +
      platform +
      'で公開した' +
      (source.originalTitle ? '「' + source.originalTitle + '」' : '投稿') +
      'です。'
    )
  return {
    'zh-Hant':
      author +
      ' 於 ' +
      published +
      ' 在 ' +
      platform +
      ' 發表的' +
      (source.originalTitle ? '〈' + source.originalTitle + '〉。' : '貼文。'),
    ko:
      author +
      ' 님이 ' +
      published +
      '에 ' +
      platform +
      '에 올린 ' +
      (source.originalTitle ? '「' + source.originalTitle + '」입니다.' : '게시물입니다.'),
    de:
      (source.originalTitle ? '„' + source.originalTitle + '“ von ' : 'Beitrag von ') +
      author +
      ' auf ' +
      platform +
      ' (' +
      published +
      ').',
    it: 'Pubblicazione di ' + author + ' su ' + platform + ' del ' + published + publication + '.',
    id: 'Publikasi ' + author + ' di ' + platform + ' pada ' + published + publication + '.',
    ru:
      'Автор публикации' + publication + ' — ' + author + ' (' + platform + ', ' + published + ').',
    'pt-BR': 'Publicação de ' + author + ' em ' + platform + ' de ' + published + publication + '.',
    es: 'Publicación de ' + author + ' en ' + platform + ' del ' + published + publication + '.',
    fr:
      'La publication' +
      publication +
      ' de ' +
      author +
      ' sur ' +
      platform +
      ' date du ' +
      published +
      '.',
    en:
      'The post' +
      publication +
      ' by ' +
      author +
      ' on ' +
      platform +
      ' is dated ' +
      published +
      '.',
  }[language]
}

export function theoryAnswers(
  row: Revision,
  language: TheoryLanguage,
  page: string,
): CitableAnswer[] {
  const locale = language === 'fr' ? 'fr' : 'en'
  const source = row.sources[0]
  const title = row.title[locale]
  const { author } = source
  const credit = source.credit?.[locale]
  const attribution = sourceAttribution(source, language, locale)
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
        'zh-Hant': '引用了 ' + author + ' 的哪一篇作品？',
        ko: author + ' 님의 어떤 자료를 인용했나요?',
        de: 'Welcher Beitrag von ' + author + ' wird zitiert?',
        it: 'Quale pubblicazione di ' + author + ' viene citata?',
        id: 'Publikasi mana dari ' + author + ' yang dirujuk?',
        ar: 'ما المنشور الذي استُشهد به من أعمال ' + author + '؟',
        ja: author + 'のどの投稿が出典ですか？',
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
