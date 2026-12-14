import type { ServerLoad } from '@sveltejs/kit'
import { privateHeaders } from '$lib/server/community/reader'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { mysteryLinks } from '$lib/server/theories/mysteries'

export const load = (async ({ url, cookies, setHeaders }) => {
  setHeaders(privateHeaders)
  const { chapter, latest } = await theoryLimit(url, cookies)
  return {
    chapter,
    suffix: chapter < latest ? '?chapter=' + chapter : '',
    mysteries: mysteryLinks(chapter),
  }
}) satisfies ServerLoad
