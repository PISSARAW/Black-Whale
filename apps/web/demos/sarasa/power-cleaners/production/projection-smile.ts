import * as T from 'three'

const columns = 30
const { lerp } = T.MathUtils
type Range = { width: number; gap: number; skew: number; tooth: number }

function ribbon(color: number, innerColor: number) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1, 1, columns, 2),
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    }),
  )
  const colors: number[] = []
  const top = new T.Color(color)
  const bottom = new T.Color(innerColor)
  for (let i = 0; i < 3; i++) {
    for (let column = 0; column <= columns; column++) {
      const along = Math.abs((column / columns) * 2 - 1)
      colors.push(
        ...top
          .clone()
          .lerp(bottom, Math.min(1, i / 2 + along * 0.26))
          .toArray(),
      )
    }
  }
  mesh.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.frustumCulled = false
  return mesh
}

function faceSampler(head: T.Object3D) {
  const face = head.getObjectByName('manga-face')!
  const skin = face.children.find(
    (part) => part instanceof T.Mesh && part.material instanceof T.MeshLambertMaterial,
  )!
  const ray = new T.Raycaster()
  const origin = new T.Vector3()
  const front = new T.Vector3()
  const back = new T.Vector3()
  return (x: number, y: number, fallback: number) => {
    head.localToWorld(front.set(x, y, 0.37))
    head.localToWorld(back.set(x, y, -0.07))
    ray.set(front, back.sub(front).normalize())
    const hit = ray.intersectObject(skin, false)[0]
    return hit ? head.worldToLocal(origin.copy(hit.point)).z : fallback
  }
}

function curves(s: number, range: Range) {
  const arch = Math.sqrt(Math.max(0, 1 - s * s))
  const corner = 0.0145 * s * s + 0.0028 * s * range.skew
  return { top: corner + 0.0031 * arch, bottom: corner - range.gap * arch }
}

type Sample = ReturnType<typeof faceSampler>
type Mesh = ReturnType<typeof ribbon>
function conform(
  mesh: Mesh,
  sample: Sample,
  options: { range: Range; origin: T.Vector3; teeth: boolean },
) {
  const { range, origin, teeth } = options
  const attr = mesh.geometry.getAttribute('position')
  for (let i = 0; i < attr.count; i++) {
    const row = Math.floor(i / (columns + 1)) / 2
    const across = ((i % (columns + 1)) / columns) * 2 - 1
    const s = across * (teeth ? 0.78 : 1)
    const { top, bottom } = curves(s, range)
    const thickness = range.tooth * (1 - 0.48 * across ** 2)
    const contour = teeth ? top - 0.0016 - thickness * row : lerp(top, bottom, row)
    const x = origin.x + s * range.width
    const y = origin.y + contour
    const surface = Math.max(origin.z + 0.006 - 0.003 * s ** 2, sample(x, y, origin.z - 0.004))
    const z = surface + (teeth ? 0.0128 : 0.0111)
    attr.setXYZ(i, x, y, z)
  }
  attr.needsUpdate = true
}

export function fittedSmile(head: T.Object3D, origin: T.Vector3) {
  const inner = ribbon(0x392833, 0x68434a)
  const teeth = ribbon(0xcbb9a5, 0xb9a494)
  const fittedOrigin = origin.clone().add(new T.Vector3(0, 0.008, 0))
  const sample = faceSampler(head)
  head.add(inner, teeth)
  inner.visible = teeth.visible = false
  return {
    play({
      joy,
      ready,
      laugh,
      flutter,
    }: {
      joy: number
      ready: number
      laugh: number
      flutter: number
    }) {
      const breath = Math.max(0, 0.46 + 0.31 * laugh + 0.3 * flutter)
      const range = {
        width: 0.028 + 0.011 * joy - 0.003 * ready,
        gap: 0.002 + 0.015 * joy * (0.28 + 0.91 * breath) * (1 - 0.67 * ready),
        skew: 0.63 + 0.37 * flutter,
        tooth: 0.003 * joy * (1 - 0.8 * ready),
      }
      inner.visible = true
      teeth.visible = range.gap > 0.008 && range.tooth > 0.0009
      conform(inner, sample, { range, origin: fittedOrigin, teeth: false })
      if (teeth.visible) conform(teeth, sample, { range, origin: fittedOrigin, teeth: true })
    },
    reset() {
      inner.visible = teeth.visible = false
    },
  }
}
