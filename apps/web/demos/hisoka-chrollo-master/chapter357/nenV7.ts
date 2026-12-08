import * as T from 'three'
import { wrapInAura } from '$film/tour/humanAuraSkin'
import type { Cast357 } from './cast'
import { HISOKA_RIGHT } from './hisokaBlocking'
import type { Shot357 } from './types'

const ease = T.MathUtils.smoothstep
const skins = new WeakMap<Cast357, ReturnType<typeof makeSkin>>()
const details = new WeakMap<Cast357, ReturnType<typeof accent>>()
const memory = ['closing', 'lastReach', 'order', 'memoryBlast']
const alert = [
  'greeting',
  'advice',
  'sealFace',
  'restoreFace',
  'restoreHand',
  'restoreFoot',
  'capture',
  'bindLimbs',
  'gumFoot',
  'launch',
  'strike',
]

function makeSkin(actor: Cast357, shot: Shot357) {
  const ren = actor.cue.role === 'machi'
  const colour = ren ? (shot.visualReference === '351-ren' ? 0xe2e7ff : 0xf6bca9) : 0xe375d4
  const layer = wrapInAura(T, actor.built.rig.figure, { colour, level: ren ? 'ren' : 'ten' })
  return { layer, material: layer[0].material as T.ShaderMaterial }
}

function intensity(actor: Cast357, shot: Shot357, t: number) {
  if (shot.revision !== 7) return 0
  const { beat = '' } = shot
  if (actor.cue.role === 'machi') {
    const reference = shot.visualReference === '351-ren'
    return beat === 'machiThreat'
      ? (reference ? 0.63 : 0.42) *
          ease(t, 0.35, reference ? 0.55 : 0.64) *
          (1 - ease(t, 0.81, 0.99))
      : 0
  }
  if (actor.cue.role !== 'hisoka') return 0
  if (memory.includes(beat)) return 0.29 * (beat === 'memoryBlast' ? 1 - ease(t, 0.65, 0.79) : 1)
  if (beat === 'standFromCot') return 0.19 * ease(t, 0.78, 1)
  if (beat === 'strike') return 0.2 * (1 - ease(t, 0.3, 0.4)) * (1 - ease(t, 0.53, 0.9))
  return alert.includes(beat) ? 0.21 : 0
}

function accent(actor: Cast357, scope: 'eye' | 'fist') {
  const iris = scope === 'eye'
  const glow = new T.Mesh(
    new T.SphereGeometry(1, 16, 12),
    new T.MeshBasicMaterial({
      color: iris ? 0xffe6c1 : 0xf795d7,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  glow.name = `nen-v7-${scope}`
  glow.scale.set(...(iris ? ([0.128, 0.032, 0.018] as const) : ([0.058, 0.078, 0.05] as const)))
  glow.position.set(...(iris ? ([0, -0.013, 0.129] as const) : ([0, -0.035, 0.018] as const)))
  const joint = iris ? actor.built.rig.head : actor.built.joints.hands[HISOKA_RIGHT]
  joint.add(glow)
  glow.visible = false
  return glow
}

function showAccent(actor: Cast357, shot: Shot357, t: number) {
  const eye = shot.revision === 7 && shot.beat === 'machiEyes' && actor.cue.role === 'machi'
  const fist = shot.revision === 7 && shot.beat === 'strike' && actor.cue.role === 'hisoka'
  let detail = details.get(actor)
  if ((eye || fist) && !detail) {
    detail = accent(actor, eye ? 'eye' : 'fist')
    details.set(actor, detail)
  }
  if (!detail) return
  const opacity = eye
    ? 0.18 * ease(t, 0.54, 0.67) * (1 - ease(t, 0.78, 0.97))
    : fist
      ? 0.51 * ease(t, 0.32, 0.425) * (1 - ease(t, 0.46, 0.58))
      : 0
  detail.visible = opacity > 0.003
  detail.material.opacity = opacity
}

export function presentNen(actors: Cast357[], shot: Shot357, t: number) {
  for (const actor of actors) {
    const opacity = intensity(actor, shot, t)
    let skin = skins.get(actor)
    if (!skin && opacity > 0.002) {
      skin = makeSkin(actor, shot)
      skins.set(actor, skin)
    }
    if (skin) {
      skin.material.uniforms.u_opacity.value = opacity
      skin.material.uniforms.u_time.value = (t * shot.frames) / 24 + (shot.arenaFrame ?? 0) / 24
      for (const piece of skin.layer) piece.visible = opacity > 0.002
    }
    showAccent(actor, shot, t)
  }
}
