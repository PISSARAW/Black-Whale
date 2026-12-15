import {
  attackPirates,
  callBack,
  defendThrow,
  pirateThrow,
  qualifiers,
  resolveRebound,
  startDodgeball,
  type Defense,
  type Match,
  type Shot,
} from './razor'

export const razorGroupSize = 15
export const razorLineupSize = 8
const resetDelay = 90_000
type Recruit = { key: string; seat: string; name: string }
type Phase = 'recruitment' | 'qualifiers' | 'lineup' | 'match'
export type RoomRazor = {
  recruits: Recruit[]
  nextSeat: number
  lineup: string[]
  outside?: string
  phase: Phase
  trial: number
  wins: number
  match?: Match
  holder?: string
  charge: boolean
  ready: string[]
  revision: number
  lastMove: number
  message?: string
}
export type RazorView = {
  phase: Phase
  recruits: { seat: string; name: string }[]
  self?: string
  captain: boolean
  lineup: string[]
  outside?: string
  revision: number
  trial: number
  wins: number
  match?: Match
  holder?: string
  charge: boolean
  ready: string[]
  canReset: boolean
  won: boolean
  message?: string
}
export type RazorInput = { move: unknown; value: unknown; target: unknown; revision: unknown }

export const newRazor = (now: number): RoomRazor => ({
  recruits: [],
  nextSeat: 0,
  lineup: [],
  phase: 'recruitment',
  trial: 0,
  wins: 0,
  charge: false,
  ready: [],
  revision: 0,
  lastMove: now,
})

function canReset(round: RoomRazor, recruit: Recruit | undefined, now: number) {
  return Boolean(
    recruit &&
    round.match?.winner !== 'challengers' &&
    (round.recruits[0] === recruit || now - round.lastMove >= resetDelay),
  )
}

export function wonRazor(round: RoomRazor | undefined, player: string) {
  return round?.match?.winner === 'challengers' && round.recruits.some(({ key }) => key === player)
}

export function razorView(round: RoomRazor, player: string, now: number): RazorView {
  const {
    phase,
    recruits,
    lineup,
    outside,
    revision,
    trial,
    wins,
    match,
    holder,
    charge,
    ready,
    message,
  } = round
  const recruit = recruits.find(({ key }) => key === player)
  return {
    phase,
    recruits: recruits.map(({ seat, name }) => ({ seat, name })),
    self: recruit?.seat,
    captain: Boolean(recruit && recruits[0] === recruit),
    lineup,
    outside,
    revision,
    trial,
    wins,
    match,
    holder,
    charge,
    ready,
    message,
    canReset: canReset(round, recruit, now),
    won: wonRazor(round, player),
  }
}

function reopen(
  round: RoomRazor,
  now: number,
  { message, keep = [] }: { message: string; keep?: Recruit[] },
) {
  Object.assign(round, newRazor(now), {
    recruits: keep,
    nextSeat: round.nextSeat,
    outside: undefined,
    match: undefined,
    holder: undefined,
    revision: round.revision,
    message,
  })
}

export function leaveRazor(round: RoomRazor, player: string, now: number) {
  if (round.match?.winner === 'challengers' || !round.recruits.some(({ key }) => key === player))
    return
  const keep = round.recruits.filter(({ key }) => key !== player)
  reopen(round, now, { message: 'Un joueur a quitté le salon. Le recrutement est rouvert.', keep })
  round.revision++
}

function applyMove(
  round: RoomRazor,
  player: string,
  { name, input, now }: { name: string; input: RazorInput; now: number },
) {
  const { move, target, value } = input
  const recruit = round.recruits.find(({ key }) => key === player)
  if (
    move === 'recruit' &&
    round.phase === 'recruitment' &&
    !recruit &&
    round.recruits.length < razorGroupSize
  ) {
    round.recruits.push({ key: player, name, seat: String(++round.nextSeat) })
    return true
  }
  if (!recruit || round.match?.winner === 'challengers') return false
  const { seat } = recruit
  const captain = round.recruits[0] === recruit
  const resetTeam = () => {
    if (move === 'reset' && canReset(round, recruit, now)) {
      reopen(round, now, {
        message: 'Le recrutement est rouvert. Chaque joueur doit se réinscrire.',
      })
      return true
    }
  }
  if (resetTeam()) return true

  const prepareTeam = () => {
    const recruitment = () => {
      if (round.phase === 'recruitment') {
        if (move === 'withdraw') {
          round.recruits = round.recruits.filter((member) => member !== recruit)
          return true
        }
        if (move === 'start' && captain && round.recruits.length === razorGroupSize) {
          round.phase = 'qualifiers'
          return true
        }
      }
    }
    const recruited = recruitment()
    if (recruited) return true

    const qualification = () => {
      if (
        round.phase === 'qualifiers' &&
        move === 'qualify' &&
        round.recruits[round.trial] === recruit &&
        typeof value === 'number' &&
        Number.isInteger(value) &&
        value >= 0 &&
        value < qualifiers[round.trial].choices.length
      ) {
        if (value === qualifiers[round.trial].solution) round.wins++
        if (++round.trial === qualifiers.length) round.phase = 'lineup'
        return true
      }
    }
    const qualified = qualification()
    if (qualified) return true

    if (round.phase === 'lineup') {
      const volunteer = () => {
        if (move === 'volunteer' && typeof value === 'boolean') {
          if (value === round.lineup.includes(seat)) return false
          if (!value) {
            round.lineup = round.lineup.filter((member) => member !== seat)
            if (round.outside === seat) round.outside = undefined
            return true
          }
          if (round.lineup.length === razorLineupSize) return false
          round.lineup.push(seat)
          return true
        }
      }
      const joined = volunteer()
      if (joined !== undefined) return joined
      const chooseLineup = () => {
        if (
          move === 'outside' &&
          captain &&
          typeof target === 'string' &&
          round.lineup.includes(target)
        ) {
          round.outside = target
          return true
        }
        if (move === 'begin' && captain && round.outside) {
          const names = Object.fromEntries(round.recruits.map(({ seat, name }) => [seat, name]))
          const match = startDodgeball(round.lineup, round.outside, names)
          if (!match) return false
          round.holder = match.challengers.inside[0]
          round.phase = 'match'
          round.match = match
          return true
        }
      }
      const chosen = chooseLineup()
      if (chosen !== undefined) return chosen
    }
  }
  const prepared = prepareTeam()
  if (prepared !== undefined) return prepared

  const matchMove = () => {
    const match = round.match
    if (!match || match.winner || !round.lineup.includes(seat)) return false
    if (match.rebound) {
      const handleRebound = () => {
        if (
          move === 'redirect' &&
          seat === match.roles.redirect &&
          match.challengers.inside.includes(seat)
        )
          return resolveRebound(match, true)
        if (move === 'drop' && seat === match.rebound) return resolveRebound(match, false)
        return false
      }
      return handleRebound()
    }

    if (move === 'back' && callBack(match, 'challengers', seat)) {
      round.ready = []
      return true
    }
    if (match.ball === 'challengers') return playAttack(round, match, { seat, input })
    return playDefense(round, match, { seat, input })
  }
  return matchMove()
}

function playAttack(
  round: RoomRazor,
  match: Match,
  { seat, input: { move, target, value } }: { seat: string; input: RazorInput },
) {
  if (
    move === 'charge' &&
    seat === match.roles.support &&
    match.challengers.inside.includes(seat) &&
    round.holder === match.roles.striker
  ) {
    round.charge = !round.charge
    return true
  }
  if (round.holder !== seat || typeof target !== 'string') return false
  if (move === 'pass' && target !== seat && round.lineup.includes(target)) {
    round.holder = target
    round.charge = false
    return true
  }
  const throwBall = () => {
    if (
      move !== 'throw' ||
      !['direct', 'bank', 'charged'].some((shot) => shot === value) ||
      (value === 'charged' && (!round.charge || seat !== match.roles.striker))
    )
      return false
    if (!attackPirates(match, seat, { target, shot: value as Shot })) return false
    round.charge = false
    return true
  }
  return throwBall()
}

function playDefense(
  round: RoomRazor,
  match: Match,
  { seat, input: { move, value } }: { seat: string; input: RazorInput },
) {
  const incoming = pirateThrow(match)
  const roles = Object.values(match.roles)
  if (
    move === 'ready' &&
    incoming.heavy &&
    roles.includes(seat) &&
    seat !== incoming.target &&
    roles.every((player) => match.challengers.inside.includes(player))
  ) {
    round.ready = round.ready.includes(seat)
      ? round.ready.filter((player) => player !== seat)
      : [...round.ready, seat]
    return true
  }
  if (
    move !== 'defend' ||
    seat !== incoming.target ||
    !['catch', 'dodge', 'together'].some((defense) => defense === value)
  )
    return false
  const receiveBall = () => {
    if (
      value === 'together' &&
      (!incoming.heavy ||
        !roles.every(
          (player) =>
            match.challengers.inside.includes(player) &&
            (player === seat || round.ready.includes(player)),
        ))
    )
      return false
    if (!defendThrow(match, value as Defense)) return false
    round.ready = []
    round.holder =
      value === 'dodge' || match.challengers.outside.includes(seat)
        ? (match.challengers.outside[0] ?? match.challengers.inside[0])
        : seat
    return true
  }
  return receiveBall()
}

export function moveRazor(
  round: RoomRazor,
  player: string,
  { name, input, now }: { name: string; input: RazorInput; now: number },
) {
  // Concurrent signups and lineup choices can be applied against the current roster.
  const concurrent =
    input.move === 'recruit' || input.move === 'withdraw' || input.move === 'volunteer'
  if (
    (!concurrent && input.revision !== round.revision) ||
    !applyMove(round, player, { name, input, now })
  )
    return false
  round.revision++
  round.lastMove = now
  round.message = input.move === 'reset' ? round.message : undefined
  return true
}
