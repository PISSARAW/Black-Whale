import type { RequestHandler } from '@sveltejs/kit'
import { editionPage } from '$lib/server/theories/editionPage'
import { editionSources } from '$lib/server/theories/editionSources'

export const GET: RequestHandler = ({ url, cookies }) =>
  url.pathname.endsWith('.md') ? editionSources(url, cookies) : editionPage(url, cookies)
