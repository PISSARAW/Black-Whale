export const arabicWalkPath = '/ar/tour'
export function isArabicWalk(path: string) {
  return path === arabicWalkPath || path === arabicWalkPath + '/'
}

export function walkLink(path: string) {
  return /^\/tour(?:[?#]|$)/.test(path) ? '/ar' + path : path
}
