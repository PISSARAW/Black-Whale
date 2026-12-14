import { tiktok } from '$lib/seo/social'
import type { RequestHandler } from './$types'

// Keep TikTok's creator script out of the application document and its origin.
export const GET: RequestHandler = () => {
  const policy = [
    "default-src 'none'",
    "frame-ancestors 'self'",
    'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox',
    'script-src https://www.tiktok.com',
    'frame-src https://www.tiktok.com',
    'connect-src https://www.tiktok.com',
    "style-src 'unsafe-inline'",
  ]
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>TikTok · ${tiktok.handle}</title>
    <style>body{margin:0}a{color:#fff}</style>
    <blockquote class="tiktok-embed" cite="${tiktok.url}" data-unique-id="${tiktok.handle.slice(1)}"
      data-embed-type="creator" style="max-width:720px;margin:auto">
      <section><a target="_blank" rel="noopener" href="${tiktok.url}">${tiktok.handle} ↗</a></section>
    </blockquote><script async src="https://www.tiktok.com/embed.js"></script>`,
    {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'content-security-policy': policy.join('; '),
        'x-robots-tag': 'noindex',
      },
    },
  )
}
