import { origin } from '$lib/discovery/pages'
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
}
