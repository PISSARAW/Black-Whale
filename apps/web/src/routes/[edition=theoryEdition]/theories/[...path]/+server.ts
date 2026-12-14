import type { RequestHandler } from '@sveltejs/kit'
import { editionPage } from '$lib/server/theories/editionPage'

export const GET: RequestHandler = ({ url, cookies }) => editionPage(url, cookies)
