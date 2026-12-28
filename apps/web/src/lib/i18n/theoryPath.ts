// Short editions and data exports keep their dedicated endpoints.
export function fullTheoryPath(path: string) {
  return /^\/theories(?:\/(?:arena(?:\/[a-z0-9-]+)?|bw-\d+-[a-z0-9-]+|silent-majority-kurapika|beyond-no-royal-child))?\/?$/.test(
    path,
  )
}
export function spanishTheoryPath(path: string) {
  return path.startsWith('/es/') && fullTheoryPath(path.slice(3))
}
export function spanishTheoryLink(path: string) {
  const base = path.split(/[?#]/)[0]
  return fullTheoryPath(base) ||
    /^\/theories\/(?:creators\/[^/]+|answers\.json|graph\.jsonld|sources\.md|[^/]+\/source\.md)$/.test(
      base,
    )
    ? '/es' + path
    : path
}
