export const isSpanishWalk = (path: string) => path === '/es/tour' || path === '/es/tour/'
export const arabicWalkPath = '/ar/tour'
export function isArabicWalk(path: string) {
  return path === arabicWalkPath || path === arabicWalkPath + '/'
}

export function walkLink(path: string, language: 'ar' | 'es' = 'ar') {
  return /^\/tour(?:[?#]|$)/.test(path) ? '/' + language + path : path
}
