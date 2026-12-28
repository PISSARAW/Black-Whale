import type { Atlas } from '../types'
import { sheet, type Selection } from './sheet'
export function link(origin: string, a: Atlas, s: Selection) {
  const url = new URL(a.fr ? '/fr/earth' : '/earth', origin)
  if (a.limit != null) url.searchParams.set('chapter', String(a.limit))
  if (s.scope === 'trail' && s.trail && sheet(a, s).length)
    url.searchParams.set('trail', s.trail.key)
  return url.href
}
export async function shareFile(file: File) {
  const data = { files: [file] }
  if (!navigator.canShare?.(data)) return false
  await navigator.share(data)
  return true
}
export async function shareLink(url: string) {
  if (navigator.share) {
    await navigator.share({ title: 'Hunter Earth', url })
    return 'shared'
  }
  await navigator.clipboard.writeText(url)
  return 'copied'
}
