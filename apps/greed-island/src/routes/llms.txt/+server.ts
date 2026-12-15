import { publicCards } from '$lib/discovery/catalogue.server'
import { origin, cardPath } from '$lib/discovery/pages'
export function GET() {
  const list = publicCards
    .map((card) => `- [${card.id} · ${card.name}](${origin}${cardPath(card.id)})`)
    .join('\n')
  return new Response(`# Greed Island · Explore Black Whale

> Unofficial Hunter × Hunter 3D browser game in French. Game mechanics and quest hints describe this fan adaptation.

- [Play Greed Island online](${origin}/)
- [English player guide](${origin}/guide)
- [Greed Island card database](${origin}/cards) · 100 specified slots, 44 free cards and 40 spells. Game master cards excluded.

## Cartes et sorts

${list}
`)
}
