import { trackEvent } from './client'

export const formats = ['text', 'markdown', 'html', 'wiki'] as const
export type CitationFormat = (typeof formats)[number]

export function citationLink(url: string, format: CitationFormat) {
  const link = new URL(url)
  link.searchParams.set('utm_source', 'citation')
  link.searchParams.set('utm_medium', format)
  return link.href
}

export function recordCitationVisit(search: string) {
  const params = new URLSearchParams(search)
  const format = formats.find((value) => value === params.get('utm_medium'))
  if (params.get('utm_source') === 'citation' && format) {
    trackEvent('citation_visit', { format })
  }
}

// Only developer-supplied public reference paths, never the clipboard text.
export function recordOpening(path: string, open: boolean) {
  if (open) trackEvent('citation_open', { reference: path.split('?')[0] })
}

export async function copyCitation(path: string, format: CitationFormat, value: string) {
  const data = { reference: path.split('?')[0], format }
  trackEvent('citation_format', data)
  await navigator.clipboard.writeText(value)
  trackEvent('citation_copy', data)
}
