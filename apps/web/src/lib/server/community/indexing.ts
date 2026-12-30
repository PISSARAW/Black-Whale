// The chapter can come from the URL or the reader's spoiler cookie. An explicit
// latest chapter is a duplicate too, even though its navigation suffix is empty.
export function restrictedView(url: URL, suffix: string) {
  return Boolean(suffix) || url.searchParams.has('chapter')
}

export function viewHeaders(noindex: boolean) {
  return {
    'cache-control': 'private, no-store',
    vary: 'Cookie',
    ...(noindex ? { 'x-robots-tag': 'noindex' } : {}),
  }
}
