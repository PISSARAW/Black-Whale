import { callBack, groundRazorHit, type Match, type Side } from './razor'

export type CourtPoint = { x: number; z: number }
export type CourtActor = CourtPoint & { name: string; side: Side; outside: boolean }
export type CourtThrow = 'direct' | 'jajanken' | 'pass'
type FlightKind = CourtThrow | 'pirate' | 'return' | 'bungie' | 'drop'
type Flight = {
  kind: FlightKind
  side: Side
  from: CourtPoint
  to: CourtPoint
  at: number
  duration: number
  heavy?: boolean
  contact?: string
  sample?: CourtPoint
}

const line = 4.25
const edge = 3.65
const readyDelay = 1.15
const insideSlots = [0, -1.02, 1.02, -2.02, 2.02, -3.03, 3.03, 0]
const direction = (side: Side) => (side === 'pirates' ? -1 : 1)
const beyond = (side: Side) => -direction(side) * 5.05
const distance = (a: CourtPoint, b: CourtPoint) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
const point = ({ x, z }: CourtPoint): CourtPoint => ({ x, z })
const courts = new WeakMap<Match, ReturnType<typeof createGymMatch>>()

function initialActors(match: Match) {
  const actors = new Map<string, CourtActor>()
  for (const side of ['challengers', 'pirates'] as const) {
    for (const [index, name] of match[side].inside.entries())
      actors.set(name, {
        name,
        side,
        outside: false,
        x: insideSlots[index],
        z: direction(side) * (index === 7 ? 1.4 : 2.85),
      })
    for (const [index, name] of match[side].outside.entries())
      actors.set(name, { name, side, outside: true, x: insideSlots[index], z: beyond(side) })
  }
  return actors
}

function relocate(actor: CourtActor, outside: boolean, index: number) {
  actor.outside = outside
  actor.x = insideSlots[index % insideSlots.length]
  actor.z = outside ? beyond(actor.side) : direction(actor.side) * 2.85
}

function trajectory(flight: Flight, time: number) {
  const t = clamp((time - flight.at) / flight.duration, 0, 1)
  const { from, to } = flight
  return {
    x: from.x + (to.x - from.x) * t,
    z: from.z + (to.z - from.z) * t,
    y: flight.kind === 'drop' ? 0.9 * (1 - t * t) + 0.13 : 1 + Math.sin(Math.PI * t) * 0.35,
    t,
  }
}

function segmentFraction(from: CourtPoint, to: CourtPoint, target: CourtPoint) {
  const x = to.x - from.x
  const z = to.z - from.z
  const span = x * x + z * z
  return span ? clamp(((target.x - from.x) * x + (target.z - from.z) * z) / span, 0, 1) : 0
}

function aheadOfRelease(actor: CourtPoint, shot: Flight) {
  return (
    (actor.x - shot.from.x) * (shot.to.x - shot.from.x) +
      (actor.z - shot.from.z) * (shot.to.z - shot.from.z) >
    0
  )
}

function firstContact(
  actors: CourtActor[],
  sweep: { from: CourtPoint; to: CourtPoint },
  accepts: (actor: CourtActor) => boolean,
) {
  let nearest: CourtActor | undefined
  let progress = Infinity
  for (const actor of actors) {
    if (!accepts(actor)) continue
    const t = segmentFraction(sweep.from, sweep.to, actor)
    const crossing = {
      x: sweep.from.x + (sweep.to.x - sweep.from.x) * t,
      z: sweep.from.z + (sweep.to.z - sweep.from.z) * t,
    }
    if (t >= progress || distance(actor, crossing) >= 0.37) continue
    progress = t
    nearest = actor
  }
  return nearest
}

function moveToward(actor: CourtActor, target: CourtPoint, step: number) {
  const gap = distance(actor, target)
  if (gap <= step) Object.assign(actor, target)
  else {
    actor.x += ((target.x - actor.x) * step) / gap
    actor.z += ((target.z - actor.z) * step) / gap
  }
}

function createGymMatch(match: Match) {
  const byName = initialActors(match)
  const actors = [...byName.values()]
  const striker = () => byName.get(match.roles.striker)
  const support = () => byName.get(match.roles.support)
  const redirect = () => byName.get(match.roles.redirect)
  const infield = (actor?: CourtActor) => (actor && !actor.outside ? actor : undefined)
  let selected = match.challengers.inside[0] ?? match.challengers.outside[0]
  let holder = match.ball === 'challengers' ? selected : match.pirates.inside[0]
  let aim: CourtPoint | undefined
  let aimName = ''
  let dash: { player: string; direction: CourtPoint; until: number } | undefined
  let dashReadyAt = 0
  let formation: 'trio' | 'jajanken' | undefined
  let charge: { kind: CourtThrow; at: number } | undefined
  let flight: Flight | undefined
  let gumArmed = false
  let receptionArmed = false
  let time = 0
  let nextThrow = readyDelay
  let message = match.message

  function announce(line: string) {
    message = match.message = line
  }

  function possession(side: Side, name?: string) {
    match.ball = side
    holder =
      name ??
      (side === 'challengers'
        ? (infield(striker())?.name ?? match.challengers.inside[0])
        : match.pirates.inside[0])
    selected = side === 'challengers' ? holder : selected
    nextThrow = time + readyDelay
  }

  function launch(
    shot: { kind: FlightKind; side: Side; from: CourtPoint; to: CourtPoint; heavy?: boolean },
    duration: number,
  ) {
    flight = { ...shot, from: point(shot.from), to: point(shot.to), duration, at: time }
    charge = undefined
    gumArmed = false
    receptionArmed = false
  }

  function beginDrop(actor: CourtActor) {
    launch({ kind: 'drop', side: actor.side, from: actor, to: actor }, 0.31)
    flight!.contact = actor.name
  }

  function groundBall(actor: CourtActor) {
    groundRazorHit(match, actor.side, actor.name)
    const outside = match[actor.side].outside.indexOf(actor.name)
    if (outside >= 0) relocate(actor, true, outside)
    message = match.message
    possession(actor.side)
  }

  function hitOpponent(actor: CourtActor, shot: Flight) {
    if (actor.name === 'Razor' && shot.kind === 'direct' && !shot.heavy) {
      announce('Razor intercepte le tir et garde la balle.')
      possession('pirates', actor.name)
      return
    }
    const gon = infield(striker())
    if (
      actor.name === 'Razor' &&
      shot.kind === 'jajanken' &&
      gon &&
      match.pirates.inside.length === 1 &&
      !match.pirates.back
    ) {
      announce('Razor renvoie le Jajanken vers Gon. Hisoka peut détourner le rebond.')
      launch({ kind: 'return', side: 'pirates', from: actor, to: gon, heavy: true }, 2.05)
      return
    }
    beginDrop(actor)
  }

  function endFlight(shot: Flight) {
    flight = undefined
    const contact = shot.contact && byName.get(shot.contact)
    if (contact) {
      groundBall(contact)
      return
    }
    const court = shot.to.z < 0 ? 'pirates' : 'challengers'
    const otherSide = court === 'pirates' ? 'challengers' : 'pirates'
    const outside = Math.abs(shot.to.z) > line ? match[otherSide].outside[0] : undefined
    const recipient = outside
      ? byName.get(outside)
      : actors
          .filter((actor) => actor.side === court && !actor.outside)
          .sort((a, b) => distance(a, shot.to) - distance(b, shot.to))[0]
    announce(
      recipient ? `La balle tombe. ${recipient.name} la récupère.` : 'La balle sort du terrain.',
    )
    possession(recipient?.side ?? court, recipient?.name)
  }

  function advanceFlight(shot: Flight) {
    const ball = trajectory(shot, time)
    const sweep = { from: shot.sample ?? shot.from, to: ball }
    shot.sample = point(ball)
    if (shot.kind !== 'drop') {
      const passing = shot.kind === 'pass'
      const actor = firstContact(actors, sweep, (candidate) =>
        passing
          ? candidate.name !== holder && aheadOfRelease(candidate, shot)
          : candidate.side !== shot.side && !candidate.outside,
      )
      if (actor) {
        if (passing) {
          flight = undefined
          announce(
            actor.side === shot.side
              ? `${actor.name} reçoit la passe.`
              : `${actor.name} intercepte la passe.`,
          )
          possession(actor.side, actor.name)
        } else hitOpponent(actor, shot)
        return
      }
    }
    if (ball.t >= 1) endFlight(shot)
  }

  function pirateTurn() {
    const pirate = byName.get(holder)
    const target = infield(striker()) ?? byName.get(match.challengers.inside[0])
    if (!pirate || !target) return
    const heavy = pirate.name === 'Razor' && match.exchange % 3 !== 2
    match.exchange++
    announce(
      heavy
        ? `Tir puissant de Razor sur ${target.name}.`
        : `${pirate.name} lance sur ${target.name}.`,
    )
    launch(
      { kind: 'pirate', side: 'pirates', from: pirate, to: target, heavy },
      heavy ? 2.45 : 1.85,
    )
  }

  function formationPoints() {
    const gon = infield(striker())
    const killua = infield(support())
    const hisoka = infield(redirect())
    if (!gon || !killua || (formation === 'trio' && !hisoka)) return []
    const anchors = [{ actor: killua, to: { x: gon.x - 0.35, z: Math.min(4, gon.z + 0.53) } }]
    if (hisoka && formation === 'trio')
      anchors.push({ actor: hisoka, to: { x: gon.x + 0.4, z: Math.min(4, gon.z + 0.63) } })
    return anchors
  }

  function formationReady() {
    const positions = formationPoints()
    return positions.length > 0 && positions.every(({ actor, to }) => distance(actor, to) < 0.23)
  }

  function dodge(direction: CourtPoint) {
    const player = infield(byName.get(selected))
    const length = Math.hypot(direction.x, direction.z)
    if (!player || !length || match.winner || time < dashReadyAt) return
    dash = {
      player: player.name,
      direction: { x: direction.x / length, z: direction.z / length },
      until: time + 0.23,
    }
    dashReadyAt = time + 0.68
  }

  function movePlayer(actor: CourtActor, motion: CourtPoint, dt: number, speed: number) {
    const stride = (speed * dt) / Math.max(1, Math.hypot(motion.x, motion.z))
    actor.x = clamp(actor.x + motion.x * stride, -edge + 0.22, edge - 0.22)
    if (!actor.outside) actor.z = clamp(actor.z + motion.z * stride, 0.25, line - 0.24)
  }

  function step(input: CourtPoint & { dt: number }) {
    if (match.winner) return
    const player = byName.get(selected)
    const dodging = dash && dash.player === selected && time < dash.until ? dash : undefined
    const dashTime = dodging ? Math.min(input.dt, dodging.until - time) : 0
    time += input.dt
    if (player && dodging && !player.outside) movePlayer(player, dodging.direction, dashTime, 9.2)
    if (player) movePlayer(player, input, input.dt - dashTime, 3.65)
    const moving = input.x || input.z || dashTime
    if (formation)
      for (const { actor, to } of formationPoints()) {
        if (actor !== player || !moving) moveToward(actor, to, input.dt * 5.8)
      }
    if (gumArmed && flight?.kind === 'return') positionHisoka(flight.to, input.dt)
    if (receptionArmed && flight?.kind === 'pirate') receiveArmedShot()
    if (flight) advanceFlight(flight)
    else if (match.ball === 'pirates' && time >= nextThrow) pirateTurn()
  }

  function catchActions() {
    if (!flight || flight.side !== 'pirates') return { together: false, grab: false, gum: false }
    const ball = trajectory(flight, time)
    const gon = infield(striker())
    const player = infield(byName.get(selected))
    const hisoka = infield(redirect())
    const near = (actor?: CourtActor) =>
      Boolean(actor && distance(actor, ball) <= 1.8 && ball.t >= 0.49)
    return {
      together:
        flight.kind === 'pirate' &&
        Boolean(flight.heavy) &&
        formation === 'trio' &&
        formationReady() &&
        near(gon),
      grab: flight.kind === 'pirate' && !flight.heavy && near(player),
      gum: flight.kind === 'return' && near(hisoka),
    }
  }

  function receive(action: 'together' | 'grab' | 'gum') {
    if (!catchActions()[action]) return
    if (action === 'gum') {
      announce('Hisoka accroche le rebond au Bungee Gum et le renvoie vers Razor.')
      launch(
        {
          kind: 'bungie',
          side: 'challengers',
          from: trajectory(flight!, time),
          to: byName.get('Razor')!,
        },
        1.05,
      )
      return
    }
    flight = undefined
    if (action === 'together') {
      announce('Gon reçoit, Killua le soutient et Hisoka stabilise la balle au Bungee Gum.')
      possession('challengers', striker()?.name)
    } else {
      announce(`${selected} réceptionne la balle.`)
      possession('challengers', selected)
    }
  }

  function prepareGum() {
    if (flight?.kind !== 'return' || gumArmed || !infield(redirect())) return
    if (catchActions().gum) {
      receive('gum')
    } else {
      gumArmed = true
      announce('Hisoka se place pour intercepter le rebond.')
    }
  }

  function prepareReception() {
    if (flight?.kind !== 'pirate') return
    if (flight.heavy && formation !== 'trio') formTrio()
    receptionArmed = true
    receiveArmedShot()
  }

  function receiveArmedShot() {
    const actions = catchActions()
    if (actions.together) receive('together')
    else if (actions.grab) receive('grab')
  }

  function formTrio() {
    if (!infield(striker()) || !infield(support()) || !infield(redirect())) return
    formation = 'trio'
    announce('Killua et Hisoka prennent position derrière Gon.')
  }

  function positionHisoka(target: CourtPoint, dt: number) {
    const hisoka = infield(redirect())
    if (!hisoka) return
    moveToward(
      hisoka,
      { x: clamp(target.x + 0.4, -edge, edge), z: Math.min(line - 0.24, target.z + 0.25) },
      dt * 5.8,
    )
    if (catchActions().gum) receive('gum')
  }

  function setAim(target: string | CourtPoint) {
    const actor = typeof target === 'string' ? byName.get(target) : undefined
    aimName = actor?.name ?? ''
    aim = typeof target === 'string' ? actor && point(actor) : target
  }

  function startCharge(kind: CourtThrow) {
    if (match.winner || match.ball !== 'challengers' || flight || charge || !byName.has(holder))
      return false
    if (
      kind === 'jajanken' &&
      (holder !== striker()?.name || !infield(striker()) || !infield(support()))
    )
      return false
    if (kind === 'jajanken') formation = 'jajanken'
    selected = holder
    charge = { kind, at: time }
    return true
  }

  function release() {
    const actor = byName.get(holder)
    if (!charge || !actor || !aim || distance(actor, aim) < 0.25) return false
    if (charge.kind === 'jajanken' && (!formationReady() || time - charge.at < 0.64)) return false
    const duration = clamp(
      distance(actor, aim) / (5.8 + Math.min(time - charge.at, 1.25) * 3.8),
      0.36,
      1.65,
    )
    const { kind } = charge
    const heavy = actor.outside || time - charge.at >= 1.18
    launch({ kind, side: 'challengers', from: actor, to: aim, heavy }, duration)
    if (formation === 'jajanken') formation = undefined
    announce(
      kind === 'jajanken'
        ? 'Killua stabilise la balle et Gon frappe avec le Jajanken.'
        : `${actor.name} met la balle en jeu.`,
    )
    return true
  }

  return {
    step,
    setAim,
    startCharge,
    release,
    receive,
    dodge,
    prepareGum,
    prepareReception,
    formTrio,
    cancel() {
      if (formation === 'jajanken') formation = undefined
      charge = undefined
    },
    select(name: string) {
      if (byName.get(name)?.side === 'challengers') selected = name
    },
    back(name: string) {
      const actor = byName.get(name)
      if (!actor || flight || charge || !callBack(match, 'challengers', name)) return
      relocate(
        actor,
        false,
        actor.name === striker()?.name ? 0 : match.challengers.inside.length - 1,
      )
      if (match.ball === 'challengers') possession('challengers', name)
      message = match.message
    },
    view() {
      const owner = byName.get(holder)
      return {
        actors,
        selected,
        holder,
        aim,
        aimName,
        message,
        possession: match.ball,
        dodging: Boolean(dash && time < dash.until),
        heavyIncoming: flight?.kind === 'pirate' && Boolean(flight.heavy),
        chargeKind: charge?.kind,
        gumAvailable: Boolean(flight?.kind === 'return' && infield(redirect()) && !gumArmed),
        ball: flight ? trajectory(flight, time) : { ...(owner ?? { x: 0, z: 0 }), y: 1.02 },
        phase: flight?.kind ?? 'ready',
        charge: charge && Math.min(1, (time - charge.at) / 0.9),
        ready: Boolean(
          charge &&
          aim &&
          (charge.kind !== 'jajanken' || (formationReady() && time - charge.at >= 0.64)),
        ),
        special: holder === striker()?.name && Boolean(infield(striker()) && infield(support())),
        receive: catchActions(),
        trio: formation === 'trio' && formationReady(),
      }
    },
  }
}

export function gymMatch(match: Match) {
  const existing = courts.get(match)
  if (existing) return existing
  const created = createGymMatch(match)
  courts.set(match, created)
  return created
}

export type GymMatch = ReturnType<typeof gymMatch>
