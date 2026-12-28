export function commentLink(url: string, comment?: string) {
  const thread = url.match(
    /^https:\/\/www\.reddit\.com\/r\/HunterXHunter\/comments\/[a-z0-9]+\//,
  )?.[0]
  return thread && comment && /^[a-z0-9]+$/.test(comment)
    ? thread + 'comment/' + comment + '/'
    : url
}
