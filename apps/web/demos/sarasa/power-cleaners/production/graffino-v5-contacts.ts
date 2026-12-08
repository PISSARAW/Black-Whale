import * as T from 'three'
import { box, group, oval, torus, tube } from '../models/geometry'
import { cleaners } from '../models/heroes'
import {
  arrival,
  bank,
  beats,
  between,
  colors,
  ease,
  firing,
  lerp,
  pulse,
  starts,
  stations,
  type Motion,
  type Point,
} from './graffino-v5-staging'

export function movement(t: number, i: number): Motion {
  const march = ease(t, 141.52, 153.22)
  const pose = ease(t, 171.94, 175.06)
  const deploy = ease(t, 179.1, 182.6)
  const warm = pulse(t, [starts[i] + 0.11, starts[i] + 1.37, starts[i] + 2.19])
  const finish = pulse(t, [231.38, 232.22, 234.66])
  const work = beats
    .filter(([id]) => id === i)
    .reduce((n, a) => Math.max(n, pulse(t, a.slice(1))), 0)
  const start = between(arrival[i], stations[i], march)
  if (i === 0) {
    start[0] = lerp(arrival[i][0], stations[i][0], ease(t, 145.45, 151.1))
    start[2] = arrival[i][2] + 2.58 * ease(t, 141.52, 145.45) - 2.67 * ease(t, 151.1, 154.0)
  }
  if (i === 3) start[2] = lerp(arrival[i][2], stations[i][2], ease(t, 149.1, 153.22))
  const stay = between(between(start, firing[i], pose), bank[i], deploy)
  const unite = ease(t, 204.16, 209.48) * (1 - ease(t, 217.1, 221.23))
  const huddle = i === 0 ? [0.33, 0, 1.24] : i === 4 ? [1.19, 0, 0.89] : [1.98, 0, 1.49]
  const advance = i === 0 || i === 4 || i === 3 ? unite : 0
  if (advance > 0) {
    stay[0] = lerp(stay[0], huddle[0], advance) - (i === 0 ? 0.92 * Math.sin(Math.PI * advance) : 0)
    stay[2] =
      lerp(stay[2], huddle[2], advance) + Math.sin(Math.PI * advance) * (i === 0 ? 2.45 : 0.12)
  }
  const duck = pulse(t, [158.81, 159.8, 160.75]) * Number(i === 2)
  const glide = pulse(t, [166.47, 167.33, 168.55]) * Number(i === 5)
  const group = pulse(t, [171.94, 174.3, 175.23])
  const face = ease(t, 180.0, 181.81)
  return {
    at: [stay[0] - 0.36 * duck - 0.49 * glide, 0, stay[2] - 0.25 * (work + finish)],
    heading: lerp(i % 2 ? 0.47 : -0.31, Math.PI - 0.34 * Math.sign(stay[0]), face),
    t,
    action: 0.12 + 0.44 * warm + 0.53 * work + 0.27 * finish,
    crouch: 0.06 + 0.41 * duck + 0.51 * glide + 0.21 * group + 0.14 * work,
    gait:
      0.63 * Math.sin(Math.PI * march) +
      0.41 * Math.sin(Math.PI * pose) +
      0.36 * Math.sin(Math.PI * deploy) +
      0.49 * Math.sin(Math.PI * advance),
    jaw: 0,
  }
}

export function workContacts(set: T.Group) {
  const drain = group('canal aval découvert', set, [1.01, 0.01, -2.72])
  box(drain, 'lit de la troisième sortie', {
    size: [4.67, 0.045, 0.78],
    at: [2.28, 0, -0.07],
    color: 0x594454,
  })
  for (const z of [-0.47, 0.32])
    box(drain, 'bord du canal', { size: [4.72, 0.12, 0.075], at: [2.26, 0.06, z], color: 0x677c83 })
  const flow = Array.from({ length: 28 }, (_, i) =>
    oval(drain, 'courant aval', {
      radii: [0.12 + (i % 4) * 0.042, 0.023, 0.1],
      at: [0, 0.039, 0],
      color: i % 6 === 0 ? 0xead8ef : 0x843d9e,
    }),
  )
  const water = Array.from({ length: 18 }, (_, i) =>
    oval(set, 'eau sous le bord de la plaque', {
      radii: [0.051 + (i % 3) * 0.04, 0.045, 0.098],
      at: [0, 0, 0],
      color: 0x9fdaf0,
    }),
  )
  const link = tube(set, 'câble accroché au bord de la plaque', {
    a: [2.18, 0.78, 0.08],
    b: [1.47, 0.51, -1.73],
    ra: 0.026,
    rb: 0.026,
    color: 0xba6dd8,
  })
  const lever = tube(set, 'raclette sous le rebord', {
    a: [-0.84, 0.32, -0.21],
    b: [0.44, 0.1, -1.66],
    ra: 0.035,
    rb: 0.035,
    color: 0x6da67b,
  })
  const hub = group('outils convergents', set, [0.24, 0.136, -0.28])
  for (const [i, id] of colors.entries()) {
    const theta = (i * Math.PI * 2) / 7
    const color = cleaners.find((item) => item.id === id)!.color
    const from: Point = [Math.cos(theta) * 1.06, 0, Math.sin(theta) * 1.06]
    const end: Point = [Math.cos(theta) * 0.2, 0, Math.sin(theta) * 0.2]
    tube(hub, 'attache ' + id, { a: from, b: end, ra: 0.044, rb: 0.052, color })
  }
  return (t: number) => {
    drain.visible = t >= 181.15
    flow.forEach((part, i) => {
      const travel = ease(t, 232.5 + i * 0.018, 234.12 + i * 0.044)
      part.visible = travel > 0.002
      part.position.set(travel * (3.18 + (i % 5) * 0.25), 0.047, -0.086 + 0.19 * Math.sin(i * 5.19))
    })
    const jet = Math.max(pulse(t, [187.52, 188.79, 190.51]), pulse(t, [222.18, 223.2, 225.01]))
    water.forEach((part, i) => {
      part.visible = jet > 0.06
      const step = (t * 4.2 + i * 0.213) % 1
      part.position.set(
        lerp(-0.34, 0.77, step),
        0.09 + 0.24 * Math.sin(Math.PI * step) * jet,
        lerp(0.69, -1.81, step),
      )
      part.scale.set(0.045 + 0.09 * jet, 0.043, 0.115 + 0.094 * jet)
    })
    link.visible = (t >= 182.09 && t < 199) || (t >= 220.1 && t < 232.62)
    lever.visible = (t >= 184.65 && t < 189.56) || (t >= 221.28 && t < 232.61)
    lever.rotation.z =
      0.18 * Math.max(pulse(t, [185.15, 188.75, 189.5]), pulse(t, [221.28, 223.01, 232.9]))
    hub.visible = t >= 219.11 && t <= 220.56
    hub.scale.setScalar(lerp(1.63, 1, ease(t, 219.11, 219.62)))
  }
}

export function relayProps(set: T.Group) {
  const foam = Array.from({ length: 10 }, (_, i) =>
    oval(set, 'mousse déposée par Pink', {
      radii: [0.13, 0.047, 0.11],
      at: [-2.64 + 0.151 * i, 0.044, 1.06],
      color: 0xf3eee6,
    }),
  )
  const dry = oval(set, 'zone asséchée', {
    radii: [0.76, 0.027, 0.64],
    at: [1.59, 0.022, 0.72],
    color: 0xd1a66e,
  })
  const rail = tube(set, 'appui de la raclette', {
    a: [-2.37, 0.82, 0.82],
    b: [-1.28, 0.82, 0.82],
    ra: 0.027,
    rb: 0.027,
    color: 0x699e73,
  })
  const rope = tube(set, 'câble entre les deux ancrages', {
    a: [1.68, 0.69, 1.43],
    b: [3.53, 0.69, 1.85],
    ra: 0.022,
    rb: 0.022,
    color: 0xb466de,
  })
  const glows = colors.map((id) => {
    const hue = cleaners.find((item) => item.id === id)!.light
    const ring = torus(set, 'liseré du verrouillage ' + id, {
      major: 0.48,
      minor: 0.016,
      at: [0, 0, 0],
      color: hue,
      metal: 0.13,
      glow: 1.31,
    })
    ring.rotation.x = Math.PI / 2
    return ring
  })
  return { foam, dry, rail, rope, glows }
}

export function drawRelay(relay: ReturnType<typeof relayProps>, t: number) {
  relay.foam.forEach((value, i) => {
    value.visible =
      (t > 155.24 + i * 0.061 && t < 160.74) || (t >= 202.01 && t < 202.55) || t > 227.14
    const roll = ease(t, 227.82, 231.44)
    if (t >= 202.01 && t < 202.55) {
      const flow = ease(t, 202.01 + i * 0.021, 202.2 + i * 0.022)
      value.position.set(-2.42 + flow * 0.71, 0.94 + flow * 1.77, 0.77 - flow * 3.64)
      return
    }
    value.position.set(
      lerp(-2.64 + 0.151 * i, 0.38 + 0.081 * i, roll),
      0.044,
      lerp(1.06, -0.69 - 0.034 * i, roll),
    )
  })
  relay.dry.visible = (t >= 162.8 && t <= 169.2) || (t >= 192.7 && t <= 198.7)
  relay.rail.visible = t >= 157.53 && t < 160.76
  relay.rope.visible = t >= 165.53 && t < 170.32
  relay.glows.forEach((ring, i) => {
    const p = ease(t, starts[i] + 0.16, starts[i] + 1.78)
    const lock = pulse(t, [starts[i] + 0.22, starts[i] + 1.51, starts[i] + 1.96])
    ring.visible = lock > 0.07
    ring.position.set(stations[i][0], lerp(0.28, 1.54, p), stations[i][2])
    ring.scale.setScalar(0.78 + 0.62 * lock)
  })
}
