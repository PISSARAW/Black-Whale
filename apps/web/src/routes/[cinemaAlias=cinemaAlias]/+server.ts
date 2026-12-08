import { redirect } from '@sveltejs/kit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = ({ url, params }) => {
  const { locale } = parsePathname(url.pathname)
  redirect(308, localizePath(`/cinema/${params.cinemaAlias}`, locale) + url.search)
}
