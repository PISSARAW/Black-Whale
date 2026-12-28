// Short editions and data exports keep their dedicated endpoints.
export function fullTheoryPath(path: string) {
  return /^\/theories(?:\/(?:arena(?:\/[a-z0-9-]+)?|bw-\d+-[a-z0-9-]+|silent-majority-kurapika|beyond-no-royal-child))?\/?$/.test(
    path,
  )
}
export type TheoryEdition = 'es' | 'pt-br' | 'ru'
export function theoryEditionFor(path: string): TheoryEdition | undefined {
  const code = path.split('/')[1]
  if (
    (code === 'es' || code === 'pt-br' || code === 'ru') &&
    fullTheoryPath(path.slice(code.length + 1))
  )
    return code
}
export function theoryTag(code: TheoryEdition) {
  return code === 'pt-br' ? 'pt-BR' : code
}
export function stripTheoryEdition(path: string) {
  return path.replace(/^\/(es|pt-br|ru)\//, '/')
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
