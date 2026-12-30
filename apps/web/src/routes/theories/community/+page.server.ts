import { parsePathname } from '$lib/i18n/config'
import { directoryMetadata } from '$lib/seo/creator'
import { restrictedView, viewHeaders } from '$lib/server/community/indexing'
import { archiveAt } from '$lib/server/theories/international'
import type { ServerLoad } from '@sveltejs/kit'
import { directory, reader } from '$lib/server/community/reader'
import { follows } from '$lib/server/community/store'

export const load = (async ({ url, cookies, setHeaders }) => {
  const { chapter, suffix, profiles } = await directory(url, cookies)
  const noindex = restrictedView(url, suffix)
  setHeaders(viewHeaders(noindex))
  const targets = await follows(reader(cookies)).catch(() => null)
  const creators = profiles.map(({ items, accounts: _accounts, ...person }) => ({
    ...person,
    count: items.length,
    following: targets?.includes('creator/' + person.slug) ?? false,
  }))
  const feed = profiles
    .flatMap((p) =>
      p.items.filter(
        (item) => targets?.includes('creator/' + p.slug) || targets?.includes('theory/' + item.id),
      ),
    )
    .sort((a, b) => b.changed - a.changed)
  const shelf = profiles.flatMap((p) =>
    p.items.map(({ id, path, title, changed, verdict, source }) => ({
      id,
      path,
      title,
      changed,
      verdict,
      published: source.published,
      slug: p.slug,
      author: p.author,
    })),
  )
  return {
    noindex,
    meta: directoryMetadata(creators, parsePathname(url.pathname).locale),
    shelf,
    videos: archiveAt(chapter),
    chapter,
    suffix,
    creators,
    feed,
    offline: targets === null,
  }
}) satisfies ServerLoad
