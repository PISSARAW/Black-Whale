import { paths } from '$lib/discovery/catalogue.server'
import { origin } from '$lib/discovery/pages'
export function GET() {
  const entries = paths.map((path) => `<url><loc>${origin}${path}</loc></url>`).join('\n')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  )
}
