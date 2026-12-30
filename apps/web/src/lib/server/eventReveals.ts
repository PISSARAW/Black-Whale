// Some archive dossiers describe an earlier scene with information disclosed later.
// Preserve the original chapter for citation, but gate the dossier including its slug.
const reveals = new Map([
  ['ch-368-momoze-is-assassinated', 372],
  ['ch-392-lynch-exposes-the-false-hisoka', 405],
  ['ch-393-bonolenov-kills-lynch', 405],
])

export function readableEvent(id: string | null | undefined, limit?: number) {
  return !id || limit === undefined || (reveals.get(id) ?? 0) <= limit
}

export function eventRevealChapter(id: string, chapter: number) {
  return Math.max(chapter, reveals.get(id) ?? 0)
}
