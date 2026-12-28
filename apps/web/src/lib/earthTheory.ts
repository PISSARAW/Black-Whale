export const earthTheoryPath = '/theories/hunter-earth'
export const earthTheoryChapter = 359

export function earthTheoryLink(fr: boolean, cap: number | null) {
  if (cap !== null && (!Number.isSafeInteger(cap) || cap < earthTheoryChapter)) return null
  return (fr ? '/fr' : '') + earthTheoryPath + (cap === null ? '' : '?chapter=' + cap)
}
