// Short editions and data exports keep their dedicated endpoints.
export function fullTheoryPath(path: string) {
  return /^\/theories(?:\/(?:arena(?:\/[a-z0-9-]+)?|bw-\d+-[a-z0-9-]+|silent-majority-kurapika|beyond-no-royal-child))?\/?$/.test(
    path,
  )
}
export const theoryEditionNames = {
  es: 'Español',
  'pt-br': 'Português (Brasil)',
  ru: 'Русский',
  ja: '日本語',
  ar: 'العربية',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  de: 'Deutsch',
  ko: '한국어',
  zh: '繁體中文',
} as const
export type TheoryEdition = keyof typeof theoryEditionNames
export function theoryEditionFor(path: string): TheoryEdition | undefined {
  const code = path.split('/')[1]
  if (Object.hasOwn(theoryEditionNames, code) && fullTheoryPath(path.slice(code.length + 1)))
    return code as TheoryEdition
}
// Profiles have their own route so their short-edition sources and metadata stay intact.
export function creatorEditionFor(path: string): TheoryEdition | undefined {
  const match = /^\/([^/]+)\/theories\/creators\/[a-z0-9-]+\/?$/.exec(path)
  if (match && Object.hasOwn(theoryEditionNames, match[1])) return match[1] as TheoryEdition
}
export function theoryPageEdition(path: string) {
  return theoryEditionFor(path) ?? creatorEditionFor(path)
}
export function theoryTag(code: TheoryEdition) {
  if (code === 'zh') return 'zh-Hant'
  return code === 'pt-br' ? 'pt-BR' : code
}
export const theoryEditions = (Object.keys(theoryEditionNames) as TheoryEdition[]).map((code) => ({
  code,
  tag: theoryTag(code),
  name: theoryEditionNames[code],
}))

export function stripTheoryEdition(path: string) {
  return path.replace(/^\/(es|pt-br|ru|ja|ar|id|it|de|ko|zh)\//, '/')
}
export function theoryEditionLink(path: string, code: TheoryEdition) {
  const base = path.split(/[?#]/)[0]
  return fullTheoryPath(base) ||
    /^\/theories\/(?:hunter-earth|creators\/[^/]+|answers\.json|graph\.jsonld|sources\.md|[^/]+\/source\.md)$/.test(
      base,
    )
    ? '/' + code + path
    : path
}

export function formatTheoryChapter(chapter: number | string, edition?: TheoryEdition) {
  if (edition === 'ko') return '제' + chapter + '화'
  if (edition === 'de') return 'Kap. ' + chapter
  if (edition === 'id') return 'Bab ' + chapter
  if (edition === 'ar') return 'الفصل ' + chapter
  if (edition === 'zh') return '第 ' + chapter + ' 話'
  if (edition === 'ja') return '第' + chapter + '話'
  return (edition === 'ru' ? 'Гл. ' : edition ? 'Cap. ' : 'Ch. ') + chapter
}

export function theoryActorLabel(slug: string, labels?: Record<string, string>) {
  const name = slug.replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return labels?.[name] ?? name
}

export const theoryCatalogueTitles = {
  zh: '王位繼承戰推論',
  ko: '왕위 계승전 가설',
  de: 'Theorien zum Thronfolgekrieg',
  it: 'Teorie sulla guerra di successione',
  id: 'Teori Perang Suksesi',
  ar: 'نظريات صراع الخلافة',
  ja: '王位継承戦の考察',
  ru: 'Теории о войне за престол',
  'pt-br': 'Teorias sobre a Guerra de Sucessão',
  es: 'Teorías de la guerra de sucesión',
  fr: 'Théories de la guerre de succession',
  en: 'Succession War theories',
}
