import { tiktok } from '$lib/seo/social'
import type { RequestHandler } from './$types'

// Use the creator frame directly. The embed.js bootstrap loads further CDN scripts
// which must not run in either the application or its same-site wrapper.
export const GET: RequestHandler = () => {
  const policy = [
    "default-src 'none'",
    "frame-ancestors 'self'",
    'sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox',
    'frame-src https://www.tiktok.com/embed/',
    "style-src 'unsafe-inline'",
  ]
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>TikTok · ${tiktok.handle}</title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body,blockquote{margin:0}iframe{display:block;width:100%;height:100vh;border:0}</style>
    <blockquote class="tiktok-embed" cite="${tiktok.url}" data-unique-id="${tiktok.handle.slice(1)}"
      data-embed-type="creator" style="max-width:720px;margin:auto">
      <iframe referrerpolicy="no-referrer" title="TikTok · ${tiktok.handle}"
        src="https://www.tiktok.com/embed/${tiktok.handle}"></iframe>
    </blockquote>`,
    {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'content-security-policy': policy.join('; '),
        'x-robots-tag': 'noindex',
      },
    },
  )
}
