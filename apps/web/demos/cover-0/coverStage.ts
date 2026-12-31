import * as T from 'three'
import { arm, ease, hand, pos, vec } from './coverHands'
import { actor } from '../tome-0/cast'
import { tourHands } from '../tome-0/hands'
import { buildHumanFigure, type HumanFigureBuild } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { flat, receiveLight } from '../succession-opening/stage'

export async function coverStage(forest: string) {
  const r = new T.WebGLRenderer({
    canvas: document.querySelector('canvas')!,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 9 / 16, 0.005, 60)
  const bg = await new T.TextureLoader().loadAsync(forest)
  bg.colorSpace = T.SRGBColorSpace
  const sun = new T.DirectionalLight(0xffefd7, 2),
    rim = new T.DirectionalLight(0xbdeaff, 2)
  sun.position.set(3, 5, 4)
  rim.position.set(-4, 3, -2)
  s.add(sun, rim, new T.HemisphereLight(0xfffaff, 0xbfb9c9, 1.52))
  const K = actor(s, 0, 0, 0),
    P = actor(s, 1, 0, 0, Math.PI)
  const seen: HumanFigureBuild['seen'] = {
    id: 'kurapika',
    kind: 'avatar',
    spaceId: 'cover-0',
    tierId: 'cover',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xb11224,
    stage: 0,
    hidden: false,
    human: { identity: 'kurapika', role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = humanProfile(seen)
  const A = buildHumanFigure({ THREE: T, glow: flat, seen, profile }).root
  s.add(A)
  receiveLight(A)
  tourHands(A, profile)
  return { r, s, cam, bg, sun, K, P, A }
}
export type CoverStage = Awaited<ReturnType<typeof coverStage>>

type Block = { at: T.Vector3Tuple; size: T.Vector3Tuple }
export function box(parent: T.Object3D, { at, size }: Block, finish: number | T.MeshBasicMaterial) {
  const material =
    typeof finish === 'number' ? new T.MeshStandardMaterial({ color: finish }) : finish
  const mesh = new T.Mesh(new T.BoxGeometry(...size), material)
  parent.add(mesh)
  mesh.position.set(...at)
  return mesh
}

export function createHall(s: T.Scene) {
  const hall = new T.Group()
  s.add(hall)
  for (const i of [-1, 1]) {
    box(hall, { at: [i * 1.55, 1.65, 0], size: [0.1, 3.8, 28] }, 0x243849)
    for (let j = -10; j < 13; j += 2) {
      box(hall, { at: [i * 1.46, 1.65, j], size: [0.1, 3.8, 0.13] }, 0x102032)
      box(hall, { at: [i * 1.4, 1.9, j], size: [0.025, 1.8, 0.04] }, 0xb9edff)
    }
  }
  box(hall, { at: [0, -0.055, 0], size: [4, 0.1, 28] }, 0x172737)
  box(hall, { at: [0, 1.5, -11], size: [4, 4, 0.2] }, 0x122336)
  return hall
}

export function createChain(model: T.Object3D, geometry: T.TorusGeometry, length: number) {
  const metal = new T.MeshStandardMaterial({ color: 0xb7d2ef, roughness: 0.27, metalness: 0.27 })
  const palm = hand(model)
  const links = Array.from({ length }, () => {
    const link = new T.Mesh(geometry, metal)
    palm.add(link)
    return link
  })
  return { metal, links }
}

interface Handoff {
  adultFrames: number
  gripWindow: [start: number, end: number]
  partnerZ: number
  pushIn: number
  curl: (model: T.Object3D, t: number) => void
}

export function prepareHandoff(stage: CoverStage, hall: T.Group, shot: Handoff) {
  const { s, bg, K, P, A } = stage
  return function handoff(n: number) {
    const adult = n >= 48
    K.visible = P.visible = !adult
    A.visible = hall.visible = adult
    s.background = adult ? new T.Color(0x0e1c2a) : bg
    const a = adult ? A : K
    const t = adult ? (n - 48) / shot.adultFrames : n / 47
    const u = adult ? 1 : ease(t, 0, 0.83)
    arm(a, { shoulder: -0.42 - 0.77 * u, elbow: -0.64 + 0.24 * u })
    shot.curl(a, adult ? ease(t, ...shot.gripWindow) : 0.26 * (1 - u))
    arm(P, { shoulder: -0.39 - 0.78 * ease(t, 0.26, 0.95), elbow: -0.52 }, 'left')
    const h = hand(a)
    const q = pos(h)
    const scale = h.getWorldScale(vec()).x
    P.position.set(0, 0.069, shot.partnerZ)
    const aim = q.clone().add(vec(0, 0, 0.032 * scale))
    const dist = adult ? 0.56 - shot.pushIn * ease(t) : childhoodDistance(t, aim)
    return { t, u, adult, aim, dist, scale }
  }
}

function childhoodDistance(t: number, aim: T.Vector3) {
  if (t < 0.48) {
    aim.lerp(vec(0, 1.08, 0.46), 1)
    return 4.8 - 0.45 * t
  }
  return 0.86 - 0.3 * ease(t, 0.48, 0.97)
}
