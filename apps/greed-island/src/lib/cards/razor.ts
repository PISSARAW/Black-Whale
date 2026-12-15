export const squads = [
  { id: 'shiso', name: 'Joueurs de Shiso', members: ['Nina', 'Lio', 'Rin', 'Tao', 'Sena', 'Ivo'] },
  { id: 'goreinu', name: 'Goreinu et Hisoka', members: ['Goreinu', 'Hisoka'] },
  {
    id: 'tsezguerra',
    name: 'Équipe de Tsezguerra',
    members: ['Tsezguerra', 'Barry', 'Rodriot', 'Kess'],
  },
] as const

export const qualifiers = [
  {
    name: 'Boxe',
    hint: 'Le pirate utilise l’Émission à distance.',
    choices: [
      'Garder ses distances',
      'Bloquer son bras au corps à corps',
      'Laisser tomber sa garde',
    ],
    solution: 1,
  },
  {
    name: 'Bowling',
    hint: 'Rodriot propose de courber la trajectoire de la boule avec son Nen.',
    choices: [
      'Faire rouler la boule sans viser',
      'Viser le bord gauche',
      'Corriger la trajectoire avec le Nen',
    ],
    solution: 2,
  },
  {
    name: 'Lancers francs',
    hint: 'Kess peut stabiliser le tir avant de lâcher le ballon.',
    choices: ['Stabiliser le ballon avant le tir', 'Lancer depuis le côté', 'Précipiter le tir'],
    solution: 0,
  },
  {
    name: 'Sumo',
    hint: 'Le poids du pirate rend un affrontement à la force difficile.',
    choices: ['Le pousser de front', 'Dévier sa charge', 'Reculer hors du cercle'],
    solution: 1,
  },
] as const

export type SquadId = (typeof squads)[number]['id']
export type Side = 'challengers' | 'pirates'
type Team = { inside: string[]; outside: string[]; back: boolean }
export type TeamRoles = { striker: string; support: string; redirect: string }
const soloRoles: TeamRoles = { striker: 'Gon', support: 'Killua', redirect: 'Hisoka' }

export type Match = {
  roles: TeamRoles
  names?: Record<string, string>
  challengers: Team
  pirates: Team
  ball: Side
  exchange: number
  message: string
  rebound?: string
  winner?: Side
}
export type Shot = 'direct' | 'bank' | 'charged'
export type Defense = 'catch' | 'dodge' | 'together' | 'miss'
const display = (match: Match, player: string) => match.names?.[player] ?? player
const opposite = (side: Side): Side => (side === 'pirates' ? 'challengers' : 'pirates')

export function startDodgeball(
  roster: string[],
  outside: string,
  names?: Record<string, string>,
): Match | undefined {
  if (new Set(roster).size !== 8 || roster.length !== 8 || !roster.includes(outside)) return
  const inside = roster.filter((name) => name !== outside)
  const [striker, support, redirect] = inside
  return {
    roles: names ? { striker, support, redirect } : soloRoles,
    names,
    challengers: { inside, outside: [outside], back: true },
    pirates: {
      inside: ['Razor', ...Array.from({ length: 6 }, (_, index) => `Diable nº ${index + 1}`)],
      outside: ['Diable nº 7'],
      back: true,
    },
    ball: 'challengers',
    exchange: 0,
    message: 'L’entre-deux donne la balle aux challengers.',
  }
}

export function callBack(match: Match, side: Side, player: string) {
  const team = match[side]
  if (match.winner || !team.back || !team.outside.includes(player)) return false
  team.back = false
  team.outside = team.outside.filter((name) => name !== player)
  team.inside.push(player)
  match.message = `${display(match, player)} revient dans le terrain avec Back.`
  return true
}

function hit(match: Match, side: Side, { player, message }: { player: string; message: string }) {
  const team = match[side]
  team.inside = team.inside.filter((name) => name !== player)
  team.outside.push(player)
  match.message = message
  if (side === 'pirates' && player === 'Razor' && callBack(match, side, player)) {
    match.message = 'Razor utilise Back et revient immédiatement sur le terrain.'
  } else if (!team.inside.length) {
    match.winner = opposite(side)
  }
}

export function groundRazorHit(match: Match, side: Side, player: string) {
  if (match.winner || !match[side].inside.includes(player)) return false
  if (match[side].inside.length === 1) match[side].back = false
  hit(match, side, {
    player,
    message: `${display(match, player)} est touché. La balle tombe et ${display(match, player)} sort.`,
  })
  return true
}

export function attackPirates(
  match: Match,
  thrower: string,
  { target, shot }: { target: string; shot: Shot },
) {
  if (
    match.winner ||
    match.rebound ||
    match.ball !== 'challengers' ||
    ![...match.challengers.inside, ...match.challengers.outside].includes(thrower) ||
    !match.pirates.inside.includes(target)
  )
    return false
  const shotContext = () => {
    const support =
      thrower === match.roles.striker && match.challengers.inside.includes(match.roles.support)
    const outside = match.challengers.outside.includes(thrower)
    const charged = shot === 'charged' && support && !outside
    return { outside, charged }
  }
  const { outside, charged } = shotContext()
  const tryRebound = () => {
    if (target === 'Razor' && charged && !match.pirates.back && match.pirates.inside.length === 1) {
      match.rebound = thrower
      match.message = `Razor renvoie le Jajanken vers ${display(match, thrower)}. La balle est encore en jeu.`
      return true
    }
    return false
  }
  const resolveShot = () => {
    if (
      target === 'Razor'
        ? charged || (shot === 'bank' && outside)
        : charged || shot === 'bank' || (shot === 'direct' && !outside)
    ) {
      hit(match, 'pirates', {
        player: target,
        message: `${display(match, thrower)} touche ${target}. La balle tombe, ${target} sort.`,
      })
    } else {
      match.message =
        target === 'Razor' ? 'Razor intercepte et garde la balle.' : 'Le lancer est intercepté.'
    }
    match.ball = 'pirates'
    return true
  }
  return tryRebound() || resolveShot()
}

export function resolveRebound(match: Match, redirect: boolean) {
  const target = match.rebound
  if (!target || match.winner) return false
  delete match.rebound
  if (redirect && match.challengers.inside.includes(match.roles.redirect)) {
    hit(match, 'pirates', {
      player: 'Razor',
      message: `${display(match, match.roles.redirect)} renvoie la balle avec le Bungee Gum. Razor est éliminé.`,
    })
  } else {
    hit(match, 'challengers', {
      player: target,
      message: `Le rebond atteint ${display(match, target)}. Seul le dernier joueur touché sort.`,
    })
  }
  match.ball = 'pirates'
  return true
}

export function pirateThrow(match: Match) {
  const inside = match.challengers.inside
  return {
    target: inside[match.exchange % inside.length],
    heavy: match.pirates.inside.includes('Razor') && match.exchange % 3 !== 2,
    bank: match.exchange % 3 === 1,
  }
}

export function defendThrow(match: Match, defense: Defense) {
  if (match.winner || match.ball !== 'pirates') return false
  const { target, heavy, bank } = pirateThrow(match)
  const support = Object.values(match.roles).every((name) =>
    match.challengers.inside.includes(name),
  )
  match.exchange++
  if (defense === 'together' && support && heavy) {
    match.message = `${Object.values(match.roles)
      .map((player) => display(match, player))
      .join(', ')} amortissent le tir ensemble.`
  } else if (defense === 'catch' && !heavy) {
    match.message = `${display(match, target)} bloque le tir et garde la balle.`
  } else if (defense === 'dodge' && !bank) {
    match.message = `${display(match, target)} esquive. La balle traverse le terrain et revient au joueur extérieur.`
  } else {
    hit(match, 'challengers', {
      player: target,
      message: `${display(match, target)} est touché et la balle tombe. Le joueur rejoint la zone extérieure.`,
    })
  }
  match.ball = 'challengers'
  return true
}
