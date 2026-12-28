// Short editions and data exports keep their dedicated endpoints.
export function fullTheoryPath(path: string) {
  return /^\/theories(?:\/(?:arena(?:\/[a-z0-9-]+)?|bw-\d+-[a-z0-9-]+|silent-majority-kurapika|beyond-no-royal-child))?\/?$/.test(
    path,
  )
}
export type TheoryEdition = 'es' | 'pt-br' | 'ru' | 'ja' | 'ar' | 'id' | 'it' | 'de'
export function theoryEditionFor(path: string): TheoryEdition | undefined {
  const code = path.split('/')[1]
  if (
    (code === 'es' ||
      code === 'pt-br' ||
      code === 'ru' ||
      code === 'ja' ||
      code === 'ar' ||
      code === 'id' ||
      code === 'it' ||
      code === 'de') &&
    fullTheoryPath(path.slice(code.length + 1))
  )
    return code
}
export function theoryTag(code: TheoryEdition) {
  return code === 'pt-br' ? 'pt-BR' : code
}
export function stripTheoryEdition(path: string) {
  return path.replace(/^\/(es|pt-br|ru|ja|ar|id|it|de)\//, '/')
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
  if (edition === 'de') return 'Kap. ' + chapter
  if (edition === 'id') return 'Bab ' + chapter
  if (edition === 'ar') return 'الفصل ' + chapter
  if (edition === 'ja') return '第' + chapter + '話'
  return (edition === 'ru' ? 'Гл. ' : edition ? 'Cap. ' : 'Ch. ') + chapter
}

export function theoryActorLabel(slug: string, labels?: Record<string, string>) {
  const name = slug.replaceAll('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return labels?.[name] ?? name
}
