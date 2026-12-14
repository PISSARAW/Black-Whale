// Only the voyage guide has these translations. The rest of the app keeps its own locales.
const tags = [
  'en',
  'fr',
  'ja',
  'es',
  'pt-BR',
  'ar',
  'id',
  'it',
  'de',
  'zh-Hant',
  'ko',
  'ru',
] as const
export const guideLanguages = tags.map((tag) => {
  const code = tag === 'zh-Hant' ? 'zh' : tag.toLowerCase()
  const path = (code === 'en' ? '' : '/' + code) + '/black-whale'
  return { code, tag, path }
})

export function guideLanguage(path: string) {
  return guideLanguages.find((item) => path === item.path || path === item.path + '.txt')
}

export const guideAlternates = [
  ...guideLanguages,
  { tag: 'x-default', path: guideLanguages[0].path },
]
