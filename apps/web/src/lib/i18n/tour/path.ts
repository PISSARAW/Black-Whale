export const isPortugueseWalk = (path: string) => path === '/pt-br/tour' || path === '/pt-br/tour/'
export const isSpanishWalk = (path: string) => path === '/es/tour' || path === '/es/tour/'
export const arabicWalkPath = '/ar/tour'
export function isArabicWalk(path: string) {
  return path === arabicWalkPath || path === arabicWalkPath + '/'
}

export function walkLink(path: string, language: 'ar' | 'pt-br' | 'es' = 'ar') {
  return /^\/tour(?:[?#]|$)/.test(path) ? '/' + language + path : path
}
