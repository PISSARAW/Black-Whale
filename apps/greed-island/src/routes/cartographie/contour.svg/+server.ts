import coastline from '@black-whale/island-kit/assets/contour.svg?raw'

export const prerender = true

export function GET() {
  return new Response(coastline, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } })
}
