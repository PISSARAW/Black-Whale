import type { BufferGeometry, Group, Mesh } from 'three'
import type { HumanFigure, HumanFigureBuild } from './humanFigure'
import type { HumanProfile } from './humanProfiles'
import { mangaLikeness, type MangaEyes } from './mangaLikeness'
import { fitHumanJaw } from './humanJawFit'
import { prepareExpressionMouth } from './expressions/mouthGeometry'
import { mergeHumanDetails } from './humanDetailGeometry'

type Three = HumanFigureBuild['THREE']
interface FinishOptions {
  THREE: Three
  glow: HumanFigureBuild['glow']
  model: Pick<HumanFigure, 'root'>
  profile: HumanProfile
}
const CACHE = new WeakMap<Three, Map<string, BufferGeometry>>()
const EYE_HEIGHT: Record<MangaEyes, number> = {
  almond: 0.023,
  round: 0.033,
  narrow: 0.012,
  doll: 0.038,
  heavy: 0.016,
}

function geometry(THREE: Three, key: string, make: () => BufferGeometry): BufferGeometry {
  let cache = CACHE.get(THREE)
  if (!cache) {
    cache = new Map()
    CACHE.set(THREE, cache)
  }
  const held = cache.get(key)
  if (held) return held
  const made = make()
  made.userData.sharedHuman = true
  cache.set(key, made)
  return made
}

/** Shared close-up finish, attached to the existing head and eye joints. */
export function finishHumanModel(options: FinishOptions): void {
  const { model, profile } = options
  const eye = model.root.getObjectByName('face-eye-left')
  if (!eye?.parent) return
  const head = eye.parent as Group
  fitHumanJaw(options.THREE, head)
  prepareSpeakingMouth(options, head)
  // These two heads already have separately authored contours and eyes.
  if (!profile.likeness || ['kurapika', 'morena-prudo'].includes(profile.likeness)) return
  // Keep the existing rig node names for authored animations and older callers.
  if (eye.getObjectByName('clash-eyelid-contours')) return
  finishEyes(options)
  // Bandages and the high skull collar are physical occluders, not skin.
  if (!['bonolenov-ndongo', 'feitan-portor', 'hisoka'].includes(profile.likeness))
    finishFace(options, head)
}

function prepareSpeakingMouth({ THREE, profile }: FinishOptions, head: Group) {
  const mouth = head.getObjectByName('face-mouth') as Mesh | undefined
  if (!mouth?.visible || mouth.userData.expressionTeeth) return
  // Masks and Melody's native tooth group retain their own expression policy.
  if (['feitan-portor', 'bonolenov-ndongo', 'illumi', 'melody'].includes(profile.likeness ?? ''))
    return
  prepareExpressionMouth({ THREE, head, mouth })
}

function finishEyes({ THREE, glow, model, profile }: FinishOptions): void {
  const look = mangaLikeness(profile)
  const h = EYE_HEIGHT[look.eyes]
  for (const side of ['left', 'right']) {
    const eye = model.root.getObjectByName(`face-eye-${side}`)
    // The twins already have authored lash shapes and solid black irises.
    if (!eye || eye.getObjectByName('eye-upper-lashes')) continue
    const lid = new THREE.Mesh(
      geometry(THREE, `clash:eyelids:${look.eyes}`, () => {
        const curves = [
          [
            [-0.031, h * 0.8],
            [-0.012, h * 1.55],
            [0.015, h * 1.45],
            [0.031, h * 0.6],
          ],
          [
            [-0.023, -h * 0.82],
            [0, -h * 1.04],
            [0.025, -h * 0.7],
          ],
        ]
        return mergeHumanDetails(
          curves.map(
            (points) =>
              new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0.003))),
                12,
                0.0011,
                4,
                false,
              ),
          ),
        )
      }),
      glow(0x6c554d, 1),
    )
    lid.name = 'clash-eyelid-contours'
    eye.add(lid)
    // Illumi's empty black gaze is intentional and remains featureless.
    if (profile.likeness === 'illumi') continue
    const iris = eye.getObjectByName('eye-pupil') as Mesh | undefined
    if (!iris) continue
    const radius = h * 0.66
    const detail = new THREE.Mesh(
      geometry(THREE, `clash:iris:${look.eyes}`, () => {
        const parts: BufferGeometry[] = [new THREE.CircleGeometry(radius * 0.44, 16)]
        for (let i = 0; i < 12; i++) {
          const angle = (i * Math.PI) / 6
          parts.push(
            new THREE.PlaneGeometry(radius * 0.055, radius * 0.26)
              .translate(0, radius * 0.7, 0)
              .rotateZ(angle),
          )
        }
        return mergeHumanDetails(parts)
      }),
      glow(0x625950, 1),
    )
    detail.name = 'clash-iris-fibres'
    detail.position.z = 0.0005
    // The pupil remains darker than the iris fibres; existing catchlights stay above it.
    const pupil = new THREE.Mesh(
      geometry(THREE, `clash:pupil:${look.eyes}`, () => new THREE.CircleGeometry(radius * 0.4, 16)),
      glow(0x171318, 1),
    )
    pupil.name = 'clash-pupil-core'
    pupil.position.z = 0.0008
    iris.add(detail, pupil)
  }
}

function finishFace(options: FinishOptions, head: Group): void {
  if (head.getObjectByName('clash-face-contours')) return
  const { THREE, glow, profile } = options
  const look = mangaLikeness(profile)
  const key = `${profile.likeness}:${profile.frame}`
  const skinShade = new THREE.Color(profile.skin).multiplyScalar(0.78).getHex()
  const relief = new THREE.Mesh(
    geometry(THREE, `clash:face-relief:${key}`, () => {
      const parts: BufferGeometry[] = []
      for (const side of [-1, 1]) {
        // Inner ear concha, inside the existing ear; no new silhouette or accessories.
        parts.push(
          new THREE.TorusGeometry(0.009, 0.0018, 4, 12, Math.PI * 1.45)
            .scale(1, 1.65, 1)
            .rotateZ(side * 0.3)
            .translate(side * (look.cheek + 0.006), -0.027, 0.016),
        )
        // Nose wings follow the existing nose's width instead of adding a new nose.
        parts.push(
          new THREE.PlaneGeometry(0.007 * look.nose, 0.0016)
            .rotateZ(side * 0.16)
            .translate(side * 0.009 * look.nose, -0.059, 0.179),
        )
      }
      // The lower edge belongs to the animated mouth, never to the static face.
      return mergeHumanDetails(parts)
    }),
    glow(skinShade, 1),
  )
  relief.name = 'clash-face-contours'
  head.add(relief)
}
