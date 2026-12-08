import { barrageCamera } from './graffino-v4-barrage'
import { blocking, cameraView, ease, fight, lerp, pose, type Context } from './graffino-v2-action'

export function enemyInsert(context: Context, t: number) {
  const { action, camera } = context
  const early = t < 146
  action.monster.root.visible = false
  for (const [i, actor] of action.minions.entries()) {
    const p = ease(t, early ? 142 : 153.7, early ? 146 : 158)
    actor.position.set(
      (i - 4.5) * 0.84,
      lerp(6.4, early ? 4.5 : 0.12, p) + Math.abs(Math.sin(t * 11 + i)) * 0.2,
      lerp(-7.12, early ? -5.76 : -2.52, p) + (i % 3) * 0.25,
    )
    actor.rotation.set(0.27, 0, 0.13 * Math.sin(t * 14 + i))
    actor.visible = true
  }
  cameraView(camera, {
    at: early ? [-3.6, 1.75, 4.4] : [5.64, 0.75, 0.1],
    look: early ? [0.5, 5.31, -6.07] : [1.75, 0.96, -2.62],
    fov: early ? 37 : 45,
  })
}

export function drawMelee(context: Context, t: number) {
  const { action, camera } = context
  const beat = [...fight].reverse().find((cue) => t >= cue.t - 1.35) ?? fight[0]
  const entry = ease(t, beat.t - 1.3, beat.t)
  const hit = ease(t, beat.t, beat.t + 0.24) * (1 - ease(t, beat.t + 0.6, beat.t + 1.5))
  const turn = lerp(-1.1, 0.94, ease(t, 167.6, 190))
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    const active = beat.i === i
    pair.armor.root.visible = true
    pair.armor.tool.visible = true
    pose(pair.armor, style, {
      x: active ? lerp(style.x, beat.x, entry) : style.x,
      z: active ? lerp(style.z, beat.lane, entry) : style.z + 0.45,
      turn: active ? indexDirection(i) + Math.PI * 0.74 * hit : -0.34 + 0.17 * i,
      phase: t,
      power: active ? 0.24 + 0.76 * entry : 0.26,
      bend: active ? beat.bend * entry : 0.09,
      stride: active ? 1 - ease(t, beat.t - 0.6, beat.t + 0.1) : 0.08,
    })
    if (i === 2 && active && hit < 0.1) pair.armor.tool.rotation.x = (t - 173.15) * 12
  }
  action.ink.visible = true
  action.ink.position.set(hit * beat.x, 0.03, lerp(-0.62, 0.92, ease(t, 168, 187)) - hit * 0.91)
  action.ink.scale.set(1 + 0.42 * hit, 1, 1 + 0.89 * hit)
  for (const drop of action.inkDrops) {
    drop.material.color.setHex(t >= 179.9 && t <= 181.8 ? 0xbe8a5c : 0x58317a)
  }
  for (const [i, fleck] of action.flecks.entries()) {
    const drift = ((t - 166 + i * 0.31) * 0.4) % 1
    fleck.visible = true
    fleck.position.set(
      0.13 * ((i % 5) - 2) + hit * Math.sin(i * 4.1),
      0.04 + hit * Math.sin(drift * Math.PI) * (0.2 + i * 0.042),
      lerp(-2.2, 1.53, drift) - hit * 0.7,
    )
    fleck.rotation.set(hit * i * 0.53, t * 1.1 + i * 0.9, hit * 0.6)
  }
  for (const [i, actor] of action.minions.entries()) {
    const stagger = hit * (i % 3 === 0 ? 1 : 0.24)
    actor.visible = true
    actor.position.set(
      (i - 4.5) * 0.86 + stagger * (i < 5 ? -1.5 : 1.5),
      0.1 + 0.14 * Math.abs(Math.sin(t * 12 + i)) + stagger,
      -1.54 - (i % 4) * 0.57 + 0.57 * Math.sin(t * 3 + i) - 1.26 * stagger,
    )
    actor.rotation.set(0.31 + stagger, 0.14 * Math.sin(i * 6), stagger * (i < 5 ? 0.64 : -0.64))
  }
  if (context.finish) {
    action.barrage.root.visible = true
    action.barrage.update({ time: t, strike: 300, push: hit, cable: t >= 174 })
    const shot = t < 168.35 ? 0 : t < 173.7 ? 1 : t < 178.6 ? 2 : t < 185.1 ? 3 : 4
    barrageCamera(camera, { time: t, hit, beat: shot })
    return
  }
  const radius = t < 168.35 ? 9.5 : 6.9
  cameraView(camera, {
    at: [Math.sin(turn) * radius, t < 168.35 ? 2.19 : 1.29 + 0.48 * hit, Math.cos(turn) * radius],
    look: [beat.x * 0.27, 1.02, 0.04],
    fov: t < 168.35 ? 49 : 42,
  })
}

function indexDirection(index: number) {
  return index % 2 ? -0.43 : 0.71
}

export function drawCoda(context: Context, t: number) {
  const { action, camera } = context
  const flight = ease(t, 216.05, 217.36)
  const close = t < 217.55
  action.paper.visible = action.bin.visible = close
  action.paper.position.set(
    lerp(0.18, 0.97, flight),
    0.08 + 1.06 * Math.sin(Math.PI * flight) + 0.67 * flight,
    lerp(2.2, 2.4, flight),
  )
  action.paper.rotation.set(0.3 + t * 5.3, t * 3, 0.56)
  action.paper.visible = close && flight < 0.99
  for (const [i, pair] of action.pairs.entries()) {
    const style = blocking[i]
    pair.armor.root.visible = !close || i === 0 || i === 5
    const tap = i === 0 ? ease(t, 215.7, 216.55) * (1 - ease(t, 216.57, 217.14)) : 0.18
    pair.armor.tool.visible = false
    const x = close && i === 0 ? -0.38 : style.x
    pose(pair.armor, style, {
      x,
      z: style.z + 0.48,
      turn: close ? 0.58 : style.yaw * 0.3,
      phase: t,
      power: tap,
      bend: 0.16,
    })
  }
  cameraView(
    camera,
    close
      ? { at: [2.83, 1.1, 4.44], look: [0.49, 0.85, 1.82], fov: 41 }
      : { at: [lerp(0.27, -0.3, ease(t, 217.55, 220)), 1.22, 7.7], look: [0, 1.2, 0.6], fov: 41 },
  )
}
