import * as T from 'three'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import score from './articulation.txt?raw'
import tracks from './speech.json'

// Kaiser/Melody V10: ouverture, largeur, dents, pression, langue.
// firstFrame is local to the shot, in frames at 24 fps. Speaker = board code.
type Mouth = [number, number, number, number, number]
type Track = { ref: string; speaker: string; firstFrame: number; mouth: Mouth[] }
const rest: Mouth = [0, 1, 0, 0.12, 0]
const shapes: Record<string, Mouth> = {
  a: [0.91, 1.08, 0.46, 0.01, 0.82],
  e: [0.5, 1.12, 0.62, 0, 0.34],
  i: [0.28, 1.22, 0.84, 0.03, 0],
  o: [0.66, 0.68, 0.07, 0.07, 0.21],
  u: [0.36, 0.56, 0, 0.11, 0],
  y: [0.3, 0.73, 0.19, 0.09, 0],
  close: [0, 0.95, 0, 0.52, 0],
  lip: [0.16, 1, 0.78, 0.26, 0],
  tip: [0.37, 0.96, 0.53, 0.06, 0.97],
  hiss: [0.2, 1.09, 0.92, 0.17, 0],
  soft: [0.22, 0.89, 0.1, 0.08, 0],
}
const lines = new Map<string, string>()
for (const line of score.trim().split(/\r?\n/)) {
  const [page, ...parts] = line.split(/\s+/)
  for (let i = 0; i < parts.length; i += 2) {
    const [, n, suffix = '', code] = parts[i].match(/^(\d+)(-[A-Z])?([A-Z])$/)!
    lines.set('P' + page + '.' + n.padStart(2, '0') + suffix + code, parts[i + 1])
  }
}
export function speechCurve(ref: string, code: string, seconds: number) {
  const aligned = (tracks as Track[]).filter((v) => v.ref === ref && v.speaker === code)
  const text = lines.get(ref + code)
  if (!text) throw Error('Articulation absente ' + ref + code)
  const points: [number, Mouth][] = [[0, rest]]
  let clock = 0
  function add(dt: number, m: Mouth) {
    clock += dt
    points.push([clock, m])
  }
  for (const token of text.match(/[a-z]+|\.\.|\.|-/g) ?? []) {
    if (token === '..') {
      add(0.09, rest)
      add(0.24, rest)
      continue
    }
    if (token === '.' || token === '-') {
      add(0.05, token === '.' ? shapes.soft : points.at(-1)![1])
      continue
    }
    for (const c of token) {
      const shape =
        shapes[c] ??
        (/[mpb]/.test(c)
          ? shapes.close
          : /[fv]/.test(c)
            ? shapes.lip
            : /[tdln]/.test(c)
              ? shapes.tip
              : /[sz]/.test(c)
                ? shapes.hiss
                : shapes.soft)
      add(shapes[c] ? 0.1 : 0.065, shape)
      if (shape === shapes.close) add(0.065, shape)
      if (shapes[c]) add(0.065, shape)
    }
  }
  add(text.endsWith('!') ? 0.17 : 0.1, rest)
  const span = Math.min(seconds * 0.91, clock * 1.65)
  return (u: number, shotTime: number): Mouth => {
    if (aligned.length) {
      for (const track of aligned) {
        const m = track.mouth[Math.floor(shotTime * 24) - track.firstFrame]
        if (m) return m
      }
      return rest
    }
    // Symmetric coarticulation keeps fast syllables readable even on a seek.
    function atTime(t: number): Mouth {
      if (t <= 0 || t >= clock) return rest
      const j = points.findIndex(([at]) => at >= t)
      const [a, start] = points[j - 1],
        [b, end] = points[j]
      const f = T.MathUtils.smoothstep(t, a, b)
      return start.map((x, k) => T.MathUtils.lerp(x, end[k], f)) as Mouth
    }
    const t = ((u * seconds - (seconds - span) * 0.33) * clock) / span
    if (t <= 0 || t >= clock) return rest
    const dt = clock / (24 * span)
    const prev = atTime(t - dt),
      mid = atTime(t),
      next = atTime(t + dt)
    return mid.map((x, k) => {
      const weight = k === 3 || mid[3] > 0.35 ? 0.1 : 0.24
      return x + weight * (prev[k] + next[k] - 2 * x)
    }) as Mouth
  }
}
const outline = new T.BufferGeometry().setFromPoints(
  Array.from({ length: 32 }, (_, i) => {
    const a = (i * Math.PI) / 16
    return new T.Vector3(0.045 * Math.cos(a), 0.0035 * Math.sin(a), -0.004 * Math.cos(a) ** 2)
  }),
)
export function speak(
  ...[head, old, ref, code, seconds, smile, tense, loud, override, silent]: [
    head: T.Object3D,
    old: T.Object3D | undefined,
    ref: string,
    code: string,
    seconds: number,
    smile: boolean,
    tense: boolean,
    loud: boolean,
    override?: (u: number, t: number) => Mouth,
    silent?: (u: number) => Partial<typeof EXPRESSION_REST>,
  ]
) {
  const sample = override ?? speechCurve(ref, code, seconds)
  const pivot = new T.Group()
  pivot.name = 'Articulation Tour'
  if (old) pivot.position.copy(head.worldToLocal(old.getWorldPosition(new T.Vector3())))
  if (code === 'D') pivot.position.set(0, -0.139, 0.28)
  else if (!old) return
  else if (old.name === 'face-mouth') pivot.position.z += 0.006
  if (code === 'W') {
    pivot.position.z = 0.174
    head.children.filter((c) => c.name === 'Dent').forEach((c) => (c.visible = false))
  }
  pivot.scale.setScalar(code === 'D' ? 1.38 : code === 'W' ? 1.24 : 1)
  head.add(pivot)
  const lip = new T.Mesh(outline, new T.MeshBasicMaterial({ color: 0x491b24, side: T.DoubleSide }))
  lip.userData.panel = true
  pivot.add(lip)
  const rig = createExpressionFace({ THREE: T, head: pivot, mouth: lip, skin: 0xe6b28a })
  const tongue = new T.Mesh(
    new T.CircleGeometry(1, 20),
    new T.MeshBasicMaterial({ color: 0xb56666 }),
  )
  tongue.name = 'speech-tongue'
  tongue.userData.panel = true
  lip.add(tongue)
  return (u: number, t: number, hit: number) => {
    if (old) old.visible = false
    const [o, w, teeth, press, tip] = sample(u, t)
    const jaw = o * (ref === 'P08.03' ? 0.56 : loud ? 1.09 : code === 'P' ? 0.8 : 0.9)
    const curve = (1 - o * 0.82) * (0.62 + hit * 0.31)
    drawExpressionFace(
      rig,
      {
        ...EXPRESSION_REST,
        jaw,
        effort: o * 0.82,
        teeth,
        mouthPress: press,
        mouthWidth: (w - 1) * 3.1,
        smile: smile ? curve : 0,
        frown: tense ? curve * 0.58 : 0,
        ...(silent && o === 0 ? silent(u) : {}),
      },
      t,
    )
    lip.scale.x *= loud ? 1.05 + 0.22 * o : 1.04
    lip.position.z = 0.004 * Math.max(0, 1 - w)
    tongue.visible = tip > 0.22 && o > 0.15
    tongue.scale.set(0.016 * tip, 0.0024 * tip, 1)
    tongue.position.set(0, -0.003, 0.002)
    const upper = lip.getObjectByName('expression-visible-teeth')
    if (upper) {
      if (upper instanceof T.Mesh && !upper.userData.panel) {
        upper.geometry.dispose()
        upper.geometry = new T.CircleGeometry(1, 32)
        upper.userData.panel = true
      }
      upper.visible = teeth > 0.2 && o > 0.14
      upper.scale.set(0.022 + 0.006 * teeth, 0.0008 + 0.0014 * teeth, 1)
      upper.position.set(
        0,
        0.001 + 0.0032 * o + (tense ? 0.001 : smile ? -0.001 : 0) * curve,
        0.001,
      )
    }
    return o
  }
}
