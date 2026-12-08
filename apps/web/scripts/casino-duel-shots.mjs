// Camera IDs are directly playable in /tour?mangaView=….
const casino = 'tier-1-vip-casino'
const suite = 'tier-1-royal-residential-sector-room-1004'

export const casinoDuelShots = [
  { view: 'casino-420-gaming-floor', seconds: 2.5 },
  { view: 'casino-420-swamp-ball', seconds: 2 },
  { view: 'room-1004-log-casino-empty-machine', seconds: 1 },
  { view: 'room-1004-log-casino-overhead-surprise', seconds: 2 },
  { view: 'casino-420-laplace-activation', seconds: 1 },
  {
    view: 'laplace-flashback-theta-vision',
    seconds: 1.5,
    spaceId: `${suite}-living`,
    kicker: 'SOUVENIR · THETA · CH. 387',
    line: 'En Zetsu, les yeux fermés, il voit dix secondes à venir.',
    forecast: true,
  },
  {
    view: 'laplace-flashback-theta-present',
    seconds: 1.5,
    spaceId: `${suite}-living`,
    line: 'Le tir a lieu. Le prince a changé de place.',
  },
  { view: 'casino-420-laplace-approach', seconds: 2, forecast: true },
  { view: 'casino-420-laplace-disappearance', seconds: 1, forecast: true },
  { view: 'casino-420-laplace-kneel', seconds: 1.5, forecast: true },
  { view: 'casino-420-laplace-corpse', seconds: 2, forecast: true },
  {
    view: 'laplace-flashback-benjamin-witness',
    seconds: 1.5,
    spaceId: `${suite}-bedroom`,
    kicker: 'SOUVENIR · BENJAMIN · CH. 417',
    line: 'Benjamin croit l’avoir exécuté.',
  },
  {
    view: 'laplace-flashback-benjamin-reveal',
    seconds: 2,
    spaceId: `${suite}-bedroom`,
    kicker: 'CH. 418',
    line: 'Le prince bouge. Les témoins voient encore la prévision.',
  },
  { view: 'casino-420-laplace-replay', seconds: 1.5 },
  { view: 'casino-420-laplace-divergence', seconds: 2.5 },
  { view: 'room-1004-log-casino-hisoka-stare', seconds: 1.5 },
  { view: 'room-1004-log-casino-hisoka-departs', seconds: 1.5 },
  { view: 'room-1004-log-casino-exit', seconds: 2 },
  { view: 'casino-420-emergency-stair', seconds: 1.5, spaceId: `${casino}-emergency-room` },
].map((shot) => ({ spaceId: casino, ...shot }))
