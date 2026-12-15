import { callBack, groundRazorHit, type Match, type Side } from './razor'

import {
  type CourtActor,
  type CourtThrow,
  type CourtPoint,
  type Flight,
  type FlightKind,
  aheadOfRelease,
  initialActors,
  relocate,
  trajectory,
  firstContact,
  moveToward,
  point,
  clamp,
  line,
  edge,
  readyDelay,
  distance,
} from './razorCourt'
export type { CourtActor, CourtThrow, CourtPoint } from './razorCourt'
const courts = new WeakMap<Match, ReturnType<typeof createGymMatch>>()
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
    const findRecipient = () => {
      const otherSide = court === 'pirates' ? 'challengers' : 'pirates'
      const outside = Math.abs(shot.to.z) > line ? match[otherSide].outside[0] : undefined
      const recipient = outside
        ? byName.get(outside)
        : actors
            .filter((actor) => actor.side === court && !actor.outside)
            .sort((a, b) => distance(a, shot.to) - distance(b, shot.to))[0]
      return recipient
    }
    const recipient = findRecipient()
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

  function movePlayer(
    actor: CourtActor,
    motion: CourtPoint,
    { dt, speed }: { dt: number; speed: number },
  ) {
    const stride = (speed * dt) / Math.max(1, Math.hypot(motion.x, motion.z))
    actor.x = clamp(actor.x + motion.x * stride, -edge + 0.22, edge - 0.22)
    if (!actor.outside) actor.z = clamp(actor.z + motion.z * stride, 0.25, line - 0.24)
  }

  function step(input: CourtPoint & { dt: number }) {
    if (match.winner) return
    const moveSelected = () => {
      const player = byName.get(selected)
      const activeDash = () => {
        const dodging = dash && dash.player === selected && time < dash.until ? dash : undefined
        const dashTime = dodging ? Math.min(input.dt, dodging.until - time) : 0
        return { dodging, dashTime }
      }
      const { dodging, dashTime } = activeDash()
      time += input.dt
      if (player && dodging && !player.outside)
        movePlayer(player, dodging.direction, { dt: dashTime, speed: 9.2 })
      if (player) movePlayer(player, input, { dt: input.dt - dashTime, speed: 3.65 })
      const moving = input.x || input.z || dashTime
      return { player, moving }
    }
    const { player, moving } = moveSelected()
    if (formation)
      for (const { actor, to } of formationPoints()) {
        if (actor !== player || !moving) moveToward(actor, to, input.dt * 5.8)
      }
    const advanceBall = () => {
      if (gumArmed && flight?.kind === 'return') positionHisoka(flight.to, input.dt)
      if (receptionArmed && flight?.kind === 'pirate') receiveArmedShot()
      if (flight) advanceFlight(flight)
      else if (match.ball === 'pirates' && time >= nextThrow) pirateTurn()
    }
    advanceBall()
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
    const trioReady = () => holder === striker()?.name && infield(striker()) && infield(support())
    if (kind === 'jajanken' && !trioReady()) return false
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
    const announceRelease = () => {
      if (formation === 'jajanken') formation = undefined
      announce(
        kind === 'jajanken'
          ? 'Killua stabilise la balle et Gon frappe avec le Jajanken.'
          : `${actor.name} met la balle en jeu.`,
      )
    }
    announceRelease()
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
      const flightStatus = () => ({
        heavyIncoming: flight?.kind === 'pirate' && Boolean(flight.heavy),
        chargeKind: charge?.kind,
        gumAvailable: Boolean(flight?.kind === 'return' && infield(redirect()) && !gumArmed),
        ball: flight ? trajectory(flight, time) : { ...(owner ?? { x: 0, z: 0 }), y: 1.02 },
      })
      const chargeStatus = () => ({
        charge: charge && Math.min(1, (time - charge.at) / 0.9),
        ready: Boolean(
          charge &&
          aim &&
          (charge.kind !== 'jajanken' || (formationReady() && time - charge.at >= 0.64)),
        ),
        special: holder === striker()?.name && Boolean(infield(striker()) && infield(support())),
      })

      return {
        actors,
        selected,
        holder,
        aim,
        aimName,
        message,
        possession: match.ball,
        dodging: Boolean(dash && time < dash.until),
        ...flightStatus(),
        phase: flight?.kind ?? 'ready',
        ...chargeStatus(),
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
