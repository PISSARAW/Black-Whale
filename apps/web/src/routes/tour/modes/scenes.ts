import type { GameId } from '$lib/games/library'

const covers = {
  free: '/voyage/la-traversee-affiche.webp',
  arena: '/photos/timeline/banquet-inaugural-hall.webp',
  clash: '/games/duel.webp',
  island: '/games/antokiba.webp',
  infiltration: '/photos/timeline/cha-r-cctv-monitor-room.webp',
  investigation: '/photos/timeline/woble-wide.webp',
  meteor: '/games/quartier.webp',
  strategy: '/photos/timeline/banquet-royal-dais.webp',
  morena: '/cinema-media/morenas-game.jpg',
  hunt: '/photos/timeline/vvip-corridor.webp',
  reconstruction: '/photos/timeline/casino-gaming-terraces.webp',
} satisfies Record<GameId, string>

export function scene(id: GameId, limit: number | null) {
  if (limit !== null && limit < 357 && id === 'clash') return covers.arena
  if (limit !== null && limit < 420 && id === 'reconstruction') return covers.free
  return covers[id]
}

const rooms = [
  {
    id: 'tier-1-banquet-hall',
    image: 'banquet-inaugural-hall',
    fr: 'Salle des fêtes',
    en: 'Banquet hall',
    chapter: 358,
  },
  {
    id: 'tier-1-vip-casino',
    image: 'casino-gaming-floor',
    fr: 'Casino',
    en: 'Casino',
    chapter: 420,
  },
  {
    id: 'tier-3-central-police-station-atrium',
    image: 'police-atrium-double-page',
    fr: 'Commissariat central',
    en: 'Police headquarters',
    chapter: 378,
  },
  {
    id: 'tier-5-central-dining-hall',
    image: 'central-dining-hall-troupe',
    fr: 'Réfectoire',
    en: 'Dining hall',
    chapter: 358,
  },
]

const city = [
  { id: 'quartier', fr: 'Rue du marché', en: 'Market street' },
  { id: 'decharge', fr: 'Grande décharge', en: 'Great scrapyard' },
  { id: 'foret', fr: 'Forêt', en: 'Forest' },
  { id: 'abords', fr: 'Parvis de l’église', en: 'Church square' },
]

export function destinations(id: GameId, limit: number | null) {
  if (id === 'meteor')
    return city.map((place) => ({
      ...place,
      image: '/games/' + place.id + '.webp',
      href: '/tour/meteor-city?lieu=' + place.id,
    }))
  if (id !== 'free') return []
  return rooms
    .filter((room) => limit === null || room.chapter <= limit)
    .map((room) => ({
      ...room,
      image: '/photos/timeline/' + room.image + '.webp',
      href: '/tour?world=free&space=' + room.id,
    }))
}
