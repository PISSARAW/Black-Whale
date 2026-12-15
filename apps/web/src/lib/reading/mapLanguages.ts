import { guideLanguages } from './guideLanguages'

export const mapLanguages = [
  ...guideLanguages,
  { code: 'tr', tag: 'tr', path: '/tr/black-whale' },
].map(({ code, tag, path }) => ({ code, tag, path: path + '/map' }))
export const mapAlternates = [...mapLanguages, { tag: 'x-default', path: '/black-whale/map' }]
export function mapLanguage(path: string) {
  return mapLanguages.find((item) => path === item.path || path === item.path + '.txt')
}
