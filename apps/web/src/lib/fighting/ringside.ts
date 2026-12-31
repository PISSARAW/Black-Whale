import { observeFightSize } from './fightSceneResize'
import { rememberDuel } from './duelStill'
import { backlight } from './ringArt'
import type { ArcadeFighter, FightState } from '@black-whale/clash/types'
import { loadFightStage } from './loadFightStage'
import { buildFightFigure } from '@black-whale/clash/fighterFigure'
import { bodyPlan, fightBodyMotion } from '@black-whale/clash/fightBodyMotion'
import { addPoses, type BodyPlan } from '@black-whale/clash/fightPose'
import { disposeMountedVisitHatsu } from '@black-whale/clash/visitHatsuModel'
import { fighterAuraHex } from '@black-whale/clash/auraColours'
import { readFightComfort } from '@black-whale/clash/fightComfort'

type Stage = NonNullable<Awaited<ReturnType<typeof loadFightStage>>>
type View = { canvas: HTMLCanvasElement; state: FightState; painted: () => void }

function duelStance(fighter: ArcadeFighter, seconds: number): BodyPlan | undefined {
  const plan = bodyPlan(fighter, { seconds, progress: 0 })
  if (!plan) return
  // Use the fighter's in-match guard, with a tighter lean for the close-up.
  return {
    ...plan,
    pose: addPoses(plan.pose, {
      body: [0.4, 0.03, 0.02],
      chest: [0.26, 0, 0.05],
      head: [-0.31, 0, 0],
      leadShoulder: [-0.12, 0, 0],
      rearShoulder: [-0.19, 0, 0],
      rearElbow: [-0.34, 0, 0],
    }),
  }
}
// A waist-up two-shot in the actual arena. The camera, never the combat state, moves.
function actor(stage: Stage, fighter: ArcadeFighter) {
  const { THREE, scene, glow } = stage
  const model = buildFightFigure({ THREE, glow, fighter })
  const bodyAngle = fighter.facing * 1.49
  const group = new THREE.Group()
  group.rotation.y = bodyAngle
  group.add(model.root)
  scene.add(group)
  return {
    animate(seconds: number, separation: number) {
      group.position.x = -fighter.facing * (separation - 0.075)
      group.position.y = fighter.facing === 1 ? 0.025 : -0.145
      const motion = fightBodyMotion({
        fighter,
        seconds,
        progress: 0,
        activity: 0.85,
        plan: duelStance(fighter, seconds),
      })
      model.animate(seconds, 'idle', {
        motion,
        transitionKey: 'idle',
      })
    },
    dispose() {
      disposeMountedVisitHatsu(model.root)
      group.removeFromParent()
    },
  }
}
function motes(stage: Stage, fighter: ArcadeFighter) {
  const { THREE, geometry, scene } = stage
  const cloud = geometry(new THREE.BufferGeometry())
  const coords = new Float32Array(84 * 3)
  cloud.setAttribute('position', new THREE.BufferAttribute(coords, 3))
  const dust = new THREE.PointsMaterial({
    color: fighterAuraHex(fighter.id),
    size: 0.009,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  })
  const points = new THREE.Points(cloud, dust)
  points.frustumCulled = false
  scene.add(points)
  return {
    animate(t: number, separation: number) {
      for (let i = 0; i < 84; i++) {
        const height = (i * 0.618 + t * (0.055 + (i % 5) * 0.008)) % 1
        const radius = 0.31 + (i % 7) * 0.047
        coords[3 * i] = -fighter.facing * separation + Math.sin(i * 17 + t * 0.4) * radius
        coords[3 * i + 1] = 0.35 + height * 1.68
        coords[3 * i + 2] = radius * Math.cos(i * 17 + t * 0.4)
      }
      cloud.attributes.position.needsUpdate = true
    },
    dispose() {
      dust.dispose()
      points.removeFromParent()
    },
  }
}
function framing(stage: Stage, canvas: HTMLCanvasElement) {
  const { camera, renderer } = stage
  const w = Math.max(1, canvas.clientWidth)
  const h = Math.max(1, canvas.clientHeight)
  const wide = !canvas.closest('.compact') && (w > 820 || (w >= 676 && w > h))
  const aspect = w / h
  const spread = Math.max(0.56, Math.min(0.94, aspect * (wide ? 0.41 : 0.55)))
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1, 2000 / w))
  renderer.setSize(w, h, false)
  camera.setViewOffset(w, h, wide ? -w * 0.163 : 0, 0, w, h)
  camera.updateProjectionMatrix()
  return { spread, wide, distance: Math.max(2.48, (wide ? 4.35 : 3.18) / aspect) }
}
function present(stage: Stage, view: View, still: boolean) {
  const { canvas, state } = view
  const { renderer, scene, camera, scenery } = stage
  scene.fog = new stage.THREE.FogExp2(0x0b1c2a, 0.095)
  const actors = [state.player, state.opponent].map((f) => actor(stage, f))
  actors.push(backlight(stage, state))
  if (!still) actors.push(motes(stage, state.player), motes(stage, state.opponent))
  let frame = 0,
    last = -100,
    active = true,
    dirty = true
  let lens = framing(stage, canvas)
  function paint(time: number) {
    const t = still ? 0 : time / 1000
    camera.position.set(
      0.12 * Math.sin(t * 0.21),
      1.27 + 0.03 * Math.sin(t * 0.25),
      lens.distance + 0.06 * Math.cos(t * 0.28),
    )
    camera.lookAt(0, 1.32, 0)
    camera.rotateZ(-0.036)
    scenery.update?.(t)
    for (const actor of actors) actor.animate(t, lens.spread)
    renderer.render(scene, camera)
    if (dirty && !canvas.closest('.character-showcase')) rememberDuel(canvas, state, lens.wide)
    if (last < 0) view.painted()
    last = time
    dirty = false
  }
  function draw(time: number) {
    if (active && !document.hidden && (dirty || (!still && time - last >= 32))) paint(time)
    if (!still) frame = requestAnimationFrame(draw)
  }
  const stopResize = observeFightSize(canvas, () => {
    lens = framing(stage, canvas)
    dirty = true
    if (still) paint(0)
  })
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
  })
  visibility.observe(canvas)
  draw(0)
  return () => {
    cancelAnimationFrame(frame)
    stopResize()
    visibility.disconnect()
    actors.forEach((a) => a.dispose())
    stage.dispose()
  }
}
export function ringside(view: View) {
  let stopped = false,
    release = () => {}
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  async function load() {
    let store: Storage | undefined
    try {
      store = window.localStorage
    } catch {
      /* Private browsing. */
    }
    const settings = readFightComfort(store)
    const still = motion.matches || settings.camera === 0 || settings.graphics === 'performance'
    const stage = await loadFightStage({
      canvas: view.canvas,
      graphics: settings.graphics ?? 'balanced',
      state: () => view.state,
      reducedMotion: still,
      stageId: view.state.environment.stageId,
      disposed: () => stopped,
    })
    if (!stage) return
    if (stopped) return stage.dispose()
    try {
      release = present(stage, view, still)
    } catch {
      stage.dispose()
    }
  }
  void load().catch(() => {
    /* The local poster remains visible without WebGL. */
  })
  return () => {
    stopped = true
    release()
  }
}
