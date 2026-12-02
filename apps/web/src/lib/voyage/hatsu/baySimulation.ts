import type { BayEntity } from './bayEntities'
import type { Binding } from './freeBindings'
import { createFreePlay } from './freePlay'
import { createBlinkyIntake, liveTarget, type BlinkyTarget } from './blinky'
import {
  BUNGEE_STEP,
  STERN,
  WAKE_LIFETIME,
  WATER_CURRENT,
  type WakeSample,
} from '$lib/components/home/bungeeSimulation'
import type { BayState, Effect, Exercise, Maneuver, Text } from './catalogueTypes'

const defaults: BayState = {
  thrust: 0.32,
  rudder: 0,
  moored: 0,
  brake: 1,
  hatch: 1,
  pump: 0,
  leak: 0,
  ballast: 0,
  cargo: 0,
  clearance: 1,
  suspended: 0,
  stored: 0,
  coupling: 0,
  tow: 0,
  obstruction: 0,
  crew: 0.5,
  relief: 0,
  probe: 0,
  signal: 0,
  charge: 0,
  pressure: 0,
  nenLock: 0,
  deformation: 0,
  wall: 0,
  fender: 0,
  transfer: 0,
  autonomy: 0,
  ignition: 0,
  assistance: 0,
  intake: 1,
}

export const gateX = 4.7
export const berth = { x: -3.2, z: -2.7 }

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function initialWorld(exercise: Exercise) {
  const systems = { ...defaults, ...exercise.initial }
  return {
    systems,
    boat: {
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      yaw: 0,
      turn: 0,
      flood: 0,
      height: systems.suspended,
      verticalSpeed: 0,
      gate: systems.hatch,
      strain: 0,
      impact: 0,
    },
  }
}

export type BayWorld = ReturnType<typeof initialWorld>

function lowerBoat(world: BayWorld) {
  const { boat, systems } = world
  const canLower = boat.height > 0 && !systems.stored && systems.nenLock < 1 && systems.brake < 1
  if (!canLower) return
  const descent = Math.max(0, 1 - systems.brake - systems.obstruction * 0.72)
  boat.verticalSpeed = Math.min(descent * 2.8, boat.verticalSpeed + 4 * BUNGEE_STEP)
  boat.height = Math.max(0, boat.height - boat.verticalSpeed * BUNGEE_STEP)
  if (boat.height === 0) boat.vx = 0.43 + boat.verticalSpeed * 0.28
}

function lineForce(world: BayWorld) {
  const { boat, systems } = world
  const attachment = systems.tow ? 2.65 : -STERN
  const foreX = Math.cos(boat.yaw) * attachment
  const foreZ = Math.sin(boat.yaw) * attachment
  const anchor = systems.tow ? { x: 4, z: Math.sign(systems.tow) * 6.4 } : berth
  const dx = anchor.x - boat.x - foreX
  const dz = anchor.z - boat.z - foreZ
  const distance = Math.max(0.01, Math.hypot(dx, dz))
  const strength = Math.max(systems.moored * 1.8, Math.abs(systems.tow) * 1.45)
  const rest = systems.tow ? 2.8 : 3
  const force = clamp((distance - rest) * strength, 0, 5)
  boat.strain = force
  const lateralMoment = ((foreX * dz - foreZ * dx) * force) / distance
  return { x: (dx * force) / distance, z: (dz * force) / distance, moment: lateralMoment }
}

function meetQuay(world: BayWorld) {
  const { boat, systems } = world
  if (!systems.wall || boat.vz >= 0) return
  const side = -2.65 + systems.fender * 0.45
  const reach = 0.82 + Math.abs(Math.sin(boat.yaw)) * 1.7
  if (boat.z - reach > side) return
  const impact = -boat.vz * (1 - 0.82 * systems.fender)
  boat.z = side + reach
  boat.vz *= -0.34 - systems.fender * 0.28
  if (boat.impact > 0) return
  boat.impact = Math.max(0.01, impact)
  if (systems.transfer) systems.deformation = clamp(impact, 0.15, 0.95)
  else systems.leak = clamp(impact * 0.95, 0, 0.85)
}

function meetGate(world: BayWorld) {
  const { boat } = world
  if (boat.gate >= 0.77 || boat.x >= gateX || boat.vx <= 0) return
  const forward = Math.cos(boat.yaw)
  const lateral = Math.sin(boat.yaw)
  const bow = Math.hypot(forward * 3.52, lateral * 0.86)
  const halfBeam = Math.hypot(lateral * 3.52, forward * 0.86)
  if (Math.abs(boat.z) > 2.5 + halfBeam || boat.x + bow < gateX) return
  boat.x = gateX - bow
  boat.vx *= -0.1
}

function sail(world: BayWorld, time: number) {
  const { boat, systems } = world
  const c = Math.cos(boat.yaw)
  const s = Math.sin(boat.yaw)
  const flood = boat.flood
  const mass = 1 + systems.cargo * 0.9 + flood * 1.65 + systems.coupling * 0.37
  const drag = 0.62 + flood * 0.45 + systems.coupling * 0.52
  const propulsion =
    1.85 * systems.thrust * systems.intake * clamp((49 - time) / 8, 0, 1) * (1 - flood * 0.55)
  const waterX = boat.vx - WATER_CURRENT.x
  const waterZ = boat.vz - WATER_CURRENT.z
  const ahead = c * waterX + s * waterZ
  const side = -s * waterX + c * waterZ
  const surge = propulsion - drag * ahead
  const sway = -1.65 * side + 0.22 * Math.sin(time * 1.68) * (1 - systems.assistance)
  const line = lineForce(world)
  boat.vx += ((c * surge - s * sway + line.x) / mass) * BUNGEE_STEP
  boat.vz += ((s * surge + c * sway + line.z) / mass) * BUNGEE_STEP
  const steering = (systems.rudder * ahead * 0.7 + line.moment * 0.39) / mass
  boat.turn += (steering - boat.turn * (1.35 + systems.assistance * 2.4)) * BUNGEE_STEP
  boat.yaw += boat.turn * BUNGEE_STEP
  boat.x += boat.vx * BUNGEE_STEP
  boat.z += boat.vz * BUNGEE_STEP
  meetQuay(world)
  meetGate(world)
}

function advanceEquipment(world: BayWorld) {
  const { systems } = world
  if (systems.autonomy > 0) {
    systems.autonomy = Math.max(0, systems.autonomy - BUNGEE_STEP * 0.24)
    if (systems.autonomy === 0) {
      systems.thrust = 0
      systems.charge = 0
      systems.crew = 0
    }
  }
  if (systems.ignition > 0) {
    systems.obstruction = Math.max(0, systems.obstruction - systems.ignition * 0.2 * BUNGEE_STEP)
  }
}

function stepWorld(world: BayWorld, time: number) {
  const { boat, systems } = world
  advanceEquipment(world)
  if (systems.nenLock < 1) {
    boat.gate += clamp(systems.hatch - boat.gate, -BUNGEE_STEP * 0.8, BUNGEE_STEP * 0.8)
  }
  boat.flood = clamp(boat.flood + BUNGEE_STEP * (systems.leak * 0.12 - systems.pump * 0.18), 0, 1)
  if (systems.stored) return
  if (boat.height > 0) lowerBoat(world)
  else sail(world, time)
}

function applyEffect(world: BayWorld, effect: Effect, charge: number) {
  const {
    impulse,
    chargedImpulse,
    launchAt,
    forecast: _forecast,
    emperorTime: _emperorTime,
    ...systems
  } = effect
  const scale = chargedImpulse ? 0.45 + 0.55 * charge : 1
  Object.assign(world.systems, systems)
  const { boat } = world
  if (systems.suspended !== undefined) boat.height = systems.suspended
  if (launchAt) [boat.x, boat.z, boat.height] = launchAt
  if (!impulse) return
  const [forward, lateral, arm] = impulse
  const c = Math.cos(boat.yaw)
  const s = Math.sin(boat.yaw)
  const mass = 1 + world.systems.cargo * 0.9 + boat.flood
  boat.vx += ((c * forward - s * lateral) / mass) * scale
  boat.vz += ((s * forward + c * lateral) / mass) * scale
  boat.turn += ((lateral * arm) / mass) * scale
}

function forecastPoints(world: BayWorld, origin: number) {
  const future = { systems: { ...world.systems }, boat: { ...world.boat } }
  const points = [{ x: future.boat.x, z: future.boat.z }]
  for (let tick = 1; tick <= 1200; tick++) {
    stepWorld(future, origin + tick * BUNGEE_STEP)
    if (tick % 24 === 0) points.push({ x: future.boat.x, z: future.boat.z })
  }
  return points
}

export function createHatsuBay(exercise: Exercise, random = Math.random) {
  const world = initialWorld(exercise)
  const wake: WakeSample[] = []
  const intake = exercise.direct === 'blinky' ? createBlinkyIntake() : undefined
  let forecast: { x: number; z: number }[] = []
  let time = 0
  let nextWake = 0
  const free = createFreePlay(exercise.bindings ?? [], world.systems)
  let active = intake !== undefined
  let emperorTime = false
  let notice: Text | undefined
  const tasks: { action: Maneuver; rule: Binding; start: number; until: number }[] = []

  function updateTechnique(effect: Effect) {
    if (effect.forecast) forecast = forecastPoints(world, time)
    emperorTime ||= Boolean(effect.emperorTime)
    if (effect.charge === 0 && !world.systems.tow) emperorTime = false
  }

  function finish(rule: Binding) {
    const { action } = rule
    const outcomes = action.outcomes
    const draw = outcomes?.[Math.floor(random() * outcomes.length)]
    const effect = draw?.effect ?? action.effect
    applyEffect(world, effect, world.systems.charge)
    updateTechnique(effect)
    notice = action.retry ?? draw?.notice ?? action.label
    free.apply(rule)
  }

  function reject(target: BayEntity) {
    notice = free.bound(target)
      ? [
          'Cette cible ne réagit pas dans son état actuel.',
          'This target does not respond in its current state.',
        ]
      : ['Ce Hatsu n’a pas d’effet sur cette cible.', 'This Hatsu has no effect on that target.']
  }

  function cast(target: BayEntity) {
    if (tasks.some((task) => task.rule.target === target || task.rule.exclusive)) return false
    const rule = free.resolve(target)
    if (!rule) {
      reject(target)
      return false
    }
    if (rule.exclusive && tasks.length) return false
    const { action } = rule
    active = true
    notice = undefined
    if (action.seconds) tasks.push({ action, rule, start: time, until: time + action.seconds })
    else finish(rule)
    return true
  }

  function vacuum(target: BlinkyTarget) {
    if (!intake || intake.draw) return
    notice = target === 'fish' ? liveTarget : undefined
    intake.start(target, time)
  }

  function updateIntake() {
    if (!intake) return
    intake.step(time)
    world.systems.intake = intake.intake
  }

  function cancel() {
    const index = tasks.findLastIndex((task) => task.action.cancel)
    if (index < 0) return
    const [task] = tasks.splice(index, 1)
    notice = task!.action.cancel
  }

  function resolveTasks() {
    const due = tasks.filter((task) => time >= task.until)
    for (const task of due) {
      tasks.splice(tasks.indexOf(task), 1)
      if (free.allowed(task.rule)) finish(task.rule)
      else reject(task.rule.target)
    }
  }

  function recordWake() {
    while (wake[0] && time - wake[0].time > WAKE_LIFETIME) wake.shift()
    if (time < nextWake || world.boat.height || world.systems.stored) return
    nextWake = time + 0.05
    const { x, z, vx, vz, yaw } = world.boat
    wake.push({
      time,
      x: x - STERN * Math.cos(yaw),
      z: z - STERN * Math.sin(yaw),
      heading: yaw,
      speed: Math.hypot(vx - WATER_CURRENT.x, vz - WATER_CURRENT.z),
    })
  }

  function step() {
    if (!active) return
    time += BUNGEE_STEP
    resolveTasks()
    updateIntake()
    stepWorld(world, time)
    recordWake()
  }

  function sealNen() {
    emperorTime = false
    world.systems.charge = 0
    world.systems.tow = 0
    world.systems.assistance = 0
    tasks.length = 0
  }

  function animated(key: keyof BayState) {
    const from = world.systems[key]
    const pending = tasks.findLast((task) => task.action.effect[key] !== undefined)
    const target = pending?.action.effect[key]
    if (target === undefined || !pending) return from
    return from + (target - from) * clamp((time - pending.start) / pending.action.seconds, 0, 1)
  }

  return {
    world,
    wake,
    intake,
    vacuum,
    step,
    cast,
    targets: free.targets,
    cancel,
    canCancel: () => tasks.some((task) => task.action.cancel),
    animated,
    sealNen,
    get time() {
      return time
    },
    get notice() {
      return notice
    },
    get pending() {
      return tasks.at(-1)
    },
    get emperorTime() {
      return emperorTime
    },
    get forecast() {
      return forecast
    },
  }
}

export type HatsuBay = ReturnType<typeof createHatsuBay>
