import * as T from 'three'
import type { CombatSide, CombatState } from '$lib/combat/types'
import type { FighterId } from '@black-whale/clash/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { performer } from './performer'
import { beat, type Beat } from './motion'
import { clamp, ease } from './curves'
import { wakeTrail } from './wakeTrail'
import { aura, haze, release, shade, sparks } from './energy'
import { flash, slash } from './impact'
import type { SceneFrame } from '$lib/components/tour/sceneDrive'

export interface DuelFrame {
  state: CombatState
  fighter: FighterId
  enemy: FighterId
  visible: boolean
  first: boolean
  heading: number
  steady: boolean
  pause: boolean
  rush: boolean
}
function travel() {
  let last: Vec2 | undefined,
    pace = 0,
    stride = 0,
    slip = 0,
    fall = 0
  let advancing = true,
    dashAge = 0
  let offsetX = 0,
    offsetZ = 0
  function displace(at: Vec2, dt: number, rush: boolean) {
    const dx = at[0] - (last?.[0] ?? at[0]),
      dz = at[1] - (last?.[1] ?? at[1])
    const distance = Math.hypot(dx, dz)
    if (!rush && distance > 0.72 && distance < 1.46 && dt > 0) {
      offsetX = -dx
      offsetZ = -dz
      slip = 1
    }
    last = [at[0], at[1]]
    return { dx, dz, distance }
  }
  return (b: Beat, at: Vec2, { dt, rush, yaw }: { dt: number; rush: boolean; yaw: number }) => {
    const { dx, dz, distance } = displace(at, dt, rush)
    if (distance > 0.02) advancing = dx * Math.sin(yaw) + dz * Math.cos(yaw) >= 0
    b.advancing = advancing
    dashAge = rush ? dashAge + dt : 0
    b.dash = rush ? 0.12 + 0.52 * ease(dashAge / 0.18) : 0
    const speed = distance / Math.max(0.012, dt)
    pace += (clamp(speed / 4) - pace) * (1 - Math.exp(-dt * 17))
    stride += Math.min(0.62, distance) * (advancing ? 1 : -1)
    slip = clamp(slip - dt * 5.45)
    fall += (b.down - fall) * (1 - Math.exp(-dt * 10))
    b.down = fall < 0.01 ? 0 : fall
    b.slip = Math.sin(Math.PI * slip)
    b.pace = rush ? 1 : pace
    b.stride = stride
    return [at[0] + ease(slip) * offsetX, at[1] + ease(slip) * offsetZ] as const
  }
}
function track(side: CombatSide, map: T.Texture) {
  const self = side === 'player'
  const color = self ? 0x65daff : 0xff5d81
  const root = new T.Group(),
    body = new T.Group()
  const energy = aura(map, color),
    arc = slash(color)
  const contact = shade(map)
  const wake = wakeTrail(color)
  const move = travel()
  let elapsed = 0
  let actor: ReturnType<typeof performer> | undefined
  root.add(body, contact, wake.mesh)
  body.add(energy.root, arc.blade)
  function select(frame: DuelFrame) {
    const who = self ? frame.fighter : frame.enemy
    if (who !== actor?.id) {
      actor?.dispose()
      actor = performer(who)
      body.add(actor.root)
    }
    return actor
  }
  function show(frame: DuelFrame, base: number, dt: number) {
    const f = frame.state[side]
    root.visible = self ? !frame.first : frame.visible
    if (!root.visible) return
    const model = select(frame)
    elapsed += dt
    const b = beat(frame.state, side, frame.steady ? frame.state.clock : elapsed)
    const target = frame.state.player.position
    const yaw = self
      ? frame.heading + Math.PI
      : Math.atan2(target[0] - f.position[0], target[1] - f.position[1])
    const [x, z] = move(b, f.position, { dt, rush: self && frame.rush, yaw })
    root.position.set(x, base, z)
    body.position.set(0, f.height, b.lunge)
    contact.material.opacity = 0.86 * (1 - clamp(f.height * 0.6))
    body.rotation.y = yaw
    wake.draw(root.position, dt, !frame.steady && b.power > 0)
    model.pose(b)
    energy.animate(b)
    arc.update(frame.steady ? 0 : b.reach, b.high, b.left)
  }
  return { root, show, dispose: () => actor?.dispose() }
}
function reticle(canvas: HTMLCanvasElement) {
  const node = canvas.closest('.arena-world')?.querySelector<HTMLElement>('.reticle')
  const point = new T.Vector3()
  return (view: SceneFrame, frame: DuelFrame) => {
    if (!node) return
    const foeman = frame.state.opponent
    if (frame.first || !frame.visible) {
      node.style.left = ''
      node.style.top = ''
      return
    }
    const [x, z] = foeman.position
    point.set(x, view.ground + 1.16 + foeman.height, z).project(view.camera)
    node.style.left = 50 + 50 * point.x + '%'
    node.style.top = 50 - 50 * point.y + '%'
  }
}
function mount(view: SceneFrame) {
  const root = new T.Group()
  const map = haze()
  const one = track('player', map),
    two = track('opponent', map)
  const hit = flash(map)
  const drift = sparks(0xffcf84, 128)
  const project = reticle(view.canvas)
  let previous = 0,
    time = 0,
    clock = 0
  root.name = 'arena-duel'
  root.add(one.root, two.root, hit.root, hit.shine, drift)
  view.scene.add(root)
  return {
    scene: view.scene,
    draw(v: SceneFrame, frame: DuelFrame) {
      const state = frame.state
      const now = performance.now()
      const elapsed = Math.min(0.09, (now - previous) / 1000)
      previous = now
      const dt = state.hitstop > 0 || frame.pause ? 0 : elapsed
      if (state.clock < clock) time = 0
      clock = state.clock
      if (!frame.steady) time += dt
      one.show(frame, v.ground, dt)
      two.show(frame, v.ground, dt)
      hit.update(state, v.ground, frame.steady)
      if (!frame.visible) {
        hit.root.visible = false
        hit.shine.intensity = 0
      }
      drift.position.copy(one.root.position)
      drift.material.uniforms.t.value = time
      v.camera.updateMatrixWorld()
      project(v, frame)
      const duo = frame.fighter + '-' + frame.enemy
      if (v.canvas.dataset.duel !== duo) v.canvas.dataset.duel = duo
    },
    dispose() {
      one.dispose()
      two.dispose()
      release(root)
      map.dispose()
    },
  }
}

export class DuelDirector {
  private rig?: ReturnType<typeof mount>
  draw(view: SceneFrame, frame: DuelFrame) {
    if (this.rig?.scene !== view.scene) {
      this.dispose()
      this.rig = mount(view)
    }
    this.rig.draw(view, frame)
  }
  dispose() {
    this.rig?.dispose()
    this.rig = undefined
  }
}
