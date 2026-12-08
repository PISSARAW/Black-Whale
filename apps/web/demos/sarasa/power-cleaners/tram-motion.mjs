import {
  cableShot,
  clamp,
  fall,
  finale,
  hands,
  inside,
  lerp,
  pow1,
  pow2,
  reveal,
  smooth,
} from './tram-insert.mjs'
import { cable, deck, deckCable, latch, rubble, tram, wheel } from './tram-set.mjs'
import { stretch, v } from './tram-rig.mjs'
import {
  blue,
  child,
  dust,
  green,
  orange,
  pink,
  pose,
  purple,
  rescued,
  rescuedPink,
} from './tram.mjs'

export function block(t) {
  const slip = smooth(t, 2.8, pow1)
  tram.position.set(lerp(-4.22, -3.2, slip), -0.04 - 0.1 * slip, 0)
  tram.rotation.z =
    -0.035 -
    0.105 * slip +
    (t >= pow1 ? 0.02 * Math.sin((t - pow1) * 14) * Math.exp(-(t - pow1) * 5) : 0)
  wheel.position.set(
    lerp(-9.8, -0.1, clamp(t / (reveal - 0.8))),
    0.39 - 6 * smooth(t, reveal - 1.5, reveal + 1),
    1.4,
  )
  wheel.rotation.z = t * -4.7
  wheel.visible = t < reveal + 3
  const grab = smooth(t, hands, hands + 1.8)
  const exit = smooth(t, hands + 3, finale + 1.5)
  const raise = smooth(t, fall + 1, pow2 + 0.15)
  deck.position.set(3.43, lerp(-2.95, 0.09, raise), 0.81)
  deck.rotation.z = lerp(0.93, 0.015, raise)
  deck.rotation.y = lerp(0.35, 0, raise)
  const anchor = smooth(t, pow1 - 0.05, pow1 + 0.16)
  latch.position.y = lerp(0.82, 0.69, anchor)
  latch.rotation.x = lerp(-0.88, 0, anchor)
  const shake = t < pow1 ? Math.sin(t * 15) * 0.018 : 0.007 * Math.sin(t * 11)
  const tramHook = tram.localToWorld(v(2.87, 0.51, 0.92))
  stretch(cable, tramHook, v(7.23, 0.86 + shake, 1.33))
  stretch(deckCable, v(7.4, 0.36, 0.38), deck.localToWorld(v(0.9, 0.06, -0.58)))

  const childReach = smooth(t, pow2 + 0.76, hands + 0.45)
  pose(child, [lerp(2.23, 3.08, childReach), 0.51, 0.69], {
    heading: lerp(0.14, 1.43, childReach),
    bend: childReach * 0.21,
    stride: 0.12,
    right: [0.19, lerp(1.13, 1.37, childReach), lerp(0.28, 0.55, childReach)],
  })
  pose(pink, [1.53 + 0.51 * childReach, 0.51, 0.66], {
    heading: 1.52,
    stride: 0,
    left: [-0.14, 1.44 - childReach * 0.25, 0.37],
    right: [0.13, 1.0, 0.45],
    head: -0.27,
  })
  pink.root.scale.setScalar(
    0.98 - 0.145 * Math.sin(Math.PI * smooth(t, inside - 0.3, cableShot + 0.9)),
  )
  child.root.visible = exit < 0.06
  pink.root.visible = exit < 0.06

  pose(purple, [7.74 + 0.13 * anchor, 0.02, 1.28], {
    heading: -1.22,
    bend: -0.22 + 0.15 * anchor,
    stride: 0.1,
    step: 1.23,
    left: [-0.15, 0.98, 0.66],
    right: [0.16, lerp(0.98, 1.31, anchor), 0.59],
  })
  pose(blue, [8.53 - 0.3 * exit, 0.03, 1.77], {
    heading: -1.42,
    bend: -0.24 + exit * 0.15,
    stride: 0.07,
    step: 0.5,
    left: [-0.2, 1.11, 0.57],
    right: [0.25, 1.12, 0.59],
  })
  pose(green, [7.49 + 0.3 * exit, 0.03, -0.25], {
    heading: -1.38,
    bend: 0.35 - exit * 0.26,
    stride: 0.12,
    step: 1.64,
    left: [-0.16, 0.73, 0.46],
    right: [0.19, 0.86, 0.5],
  })

  const drop = smooth(t, fall + 0.16, fall + 1.37)
  const swing = smooth(t, fall + 2.05, pow2 + 1.05)
  const sprint = smooth(t, pow2 + 0.37, hands + 0.04)
  const crawl = smooth(t, hands - 0.9, hands + 0.05)
  const salute = smooth(t, finale + 0.1, finale + 0.85)
  const hang = drop * (1 - swing)
  const orangeX = lerp(4.45, 1.04, sprint) + 1.7 * exit
  pose(orange, [orangeX, 0.2 - 1.25 * hang - crawl * 0.06, 0.86], {
    heading: -1.59,
    bend: 0.06 + crawl * 1.35 * (1 - exit) - hang * 0.4,
    roll: hang * -1.23 + salute * 0.18,
    step: (t - pow2) * 12.5,
    stride: 0.32 * (1 - grab) * (1 - hang),
    left: [-0.21, 0.95 + 0.57 * hang, 0.49],
    right: [0.2, lerp(1.21 - 0.4 * crawl, 1.69, salute), lerp(0.58, 0.22, salute)],
  })
  if (salute > 0) {
    orange.root.position.y -= 0.58 * salute
    orange.root.position.z += 0.57 * salute
    orange.root.rotation.z += salute * 0.35
  }

  rescued.root.visible = exit >= 0.06
  rescuedPink.root.visible = exit >= 0.06
  pose(rescued, [lerp(0.58, 10.1, exit), 0.115, 0.86], {
    heading: 1.42,
    step: (t - hands) * 10.8,
    stride: 0.23 * (1 - smooth(t, finale, finale + 2)),
    left: [-0.13, 1.2, 0.41],
  })
  pose(rescuedPink, [lerp(0.12, 9.43, exit), 0.115, 0.69], {
    heading: 1.48,
    step: (t - hands) * 10.8,
    stride: 0.27 * (1 - smooth(t, finale, finale + 2)),
    right: [0.25, 1.04, 0.46],
  })

  for (const { chip, x, y, z, speed } of dust) {
    chip.position.set(
      x - 0.15 * t * speed,
      y - ((t * speed) % 3),
      z + 0.12 * Math.sin(t * speed + x),
    )
    chip.rotation.set(t * speed, x, t * 0.2 + z)
  }
  for (const { lump, x, y } of rubble) {
    lump.position.x = x - t * 0.33
    lump.position.y = y + 0.3 * Math.sin(t * 0.77 + x)
    if (lump.position.x < -26) lump.position.x += 47
  }
}
