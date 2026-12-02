export type MooringSide = 'port' | 'starboard'

export const moorings = {
  port: { x: 4, z: -6.4 },
  starboard: { x: 4, z: 6.4 },
} satisfies Record<MooringSide, { x: number; z: number }>

export const BUNGEE_STEP = 1 / 120
export const BUNGEE_RANGE = 10
export const BOW_ATTACHMENT = 2.65
export const STERN = 3.2
export const WATER_CURRENT = { x: 0.035, z: 0.04 }
export const WAKE_LIFETIME = 12

export type WakeSample = {
  time: number
  x: number
  z: number
  heading: number
  speed: number
}

export function createBungeeSimulation() {
  const boat = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, turn: 0 }
  const wake: WakeSample[] = []
  let time = 0
  let nextWake = 0
  let started = false
  let hooked = false
  let snapped = false
  let tether: { side: MooringSide; length: number } | null = null

  function bowDistance(side: MooringSide) {
    const { x, z } = moorings[side]
    const dx = x - boat.x - BOW_ATTACHMENT * Math.cos(boat.yaw)
    const dz = z - boat.z - BOW_ATTACHMENT * Math.sin(boat.yaw)
    return Math.hypot(dx, dz, 0.9)
  }

  function attach() {
    if (!started) {
      started = true
      boat.vx = 1.65
    }
    hooked = true
    snapped = false
  }

  function pull(side: MooringSide) {
    if (!hooked || bowDistance(side) > BUNGEE_RANGE || tether?.side === side) return
    tether = { side, length: bowDistance(side) }
  }

  function release() {
    tether = null
    hooked = false
    snapped = false
  }

  function tension() {
    if (!tether) return { x: 0, z: 0 }
    const distance = bowDistance(tether.side)
    if (distance > BUNGEE_RANGE) {
      release()
      snapped = true
      return { x: 0, z: 0 }
    }
    const anchor = moorings[tether.side]
    const leverX = BOW_ATTACHMENT * Math.cos(boat.yaw)
    const leverZ = BOW_ATTACHMENT * Math.sin(boat.yaw)
    const dx = anchor.x - boat.x - leverX
    const dz = anchor.z - boat.z - leverZ
    const outwardSpeed =
      -((boat.vx - boat.turn * leverZ) * dx + (boat.vz + boat.turn * leverX) * dz) / distance
    tether.length = Math.max(2.4, tether.length - 3.1 * BUNGEE_STEP)
    const stretch = distance - tether.length
    const force = stretch > 0 ? Math.max(0, stretch * 2.1 + outwardSpeed * 1.3) : 0
    return { x: (dx / distance) * force, z: (dz / distance) * force }
  }

  function recordWake(speed: number) {
    while (wake[0] && time - wake[0].time > WAKE_LIFETIME) wake.shift()
    if (time < nextWake) return
    nextWake = time + 0.05
    wake.push({
      time,
      x: boat.x - STERN * Math.cos(boat.yaw),
      z: boat.z - STERN * Math.sin(boat.yaw),
      heading: boat.yaw,
      speed,
    })
  }

  function step() {
    if (!started) return
    time += BUNGEE_STEP
    const cos = Math.cos(boat.yaw)
    const sin = Math.sin(boat.yaw)
    const relativeX = boat.vx - WATER_CURRENT.x
    const relativeZ = boat.vz - WATER_CURRENT.z
    const forward = cos * relativeX + sin * relativeZ
    const lateral = -sin * relativeX + cos * relativeZ
    const force = tension()
    const thrust = 1.35 * Math.max(0, Math.min(1, (19 - time) / 3))
    const surge = thrust - forward * 0.68
    const sway = -lateral * 1.6
    boat.vx += (surge * cos - sway * sin + force.x) * BUNGEE_STEP
    boat.vz += (surge * sin + sway * cos + force.z) * BUNGEE_STEP
    boat.turn += ((cos * force.z - sin * force.x) * 0.92 - boat.turn * 2.25) * BUNGEE_STEP
    boat.x += boat.vx * BUNGEE_STEP
    boat.z += boat.vz * BUNGEE_STEP
    boat.yaw += boat.turn * BUNGEE_STEP
    recordWake(Math.hypot(relativeX, relativeZ))
  }

  return {
    boat,
    wake,
    step,
    attach,
    pull,
    release,
    get time() {
      return time
    },
    get side() {
      return tether?.side ?? null
    },
    get hooked() {
      return hooked
    },
    get snapped() {
      return snapped
    },
    inRange: (side: MooringSide) => bowDistance(side) <= BUNGEE_RANGE,
  }
}
