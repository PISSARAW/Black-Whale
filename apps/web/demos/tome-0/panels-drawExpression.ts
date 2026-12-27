import * as T from 'three'
import { part } from './returnCast'
import { head, matches, pigment, stroke } from './panelTools'

export function drawExpression({
  o,
  emotion,
  gesture,
  gaze,
  red,
}: {
  o: T.Object3D
  emotion: string
  gesture: string
  gaze: number
  red: boolean
}) {
  const h = head(o)
  if (!h) return { value: undefined }
  const joy = matches('delighted grin laugh smile sly smug smirk excited sneer hopeful', emotion)
  const anger = matches(
    'furious angry rage stern scold hostile shout yell threaten anger determined irritated grimace scowl tense insist',
    emotion,
  )
  const afraid = matches(
    'surprise surprised fear panic alarm stunned startled shock curious alert',
    emotion,
  )
  const sad = matches(
    'worried pensive thoughtful thinking concerned nervous soft downcast uneasy pain touched plea weak resigned skeptical',
    emotion,
  )
  const eyesShut = matches('sleep shut wince laugh pain', emotion) || gesture === 'shut'
  const open = matches(
    'excited delighted laugh scold call alarm plea shout cry rage yell panic talk whisper fear grin angry insist threaten pain furious',
    emotion,
  )
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'left' : 'right',
      eye = part(h, 'face-eye-' + side),
      brow = part(h, 'face-brow-' + side)
    if (!eye) continue
    if (eyesShut) {
      eye.visible = false
      const [x, y, z] = eye.position.toArray()
      stroke(
        h,
        [x - 0.043, y, z + 0.004],
        [x, y + (joy ? 0.026 : -0.023), z + 0.026],
        [x + 0.043, y, z + 0.004],
        0.0042,
      )
    } else {
      eye.scale.y *= afraid ? 1.24 : anger ? 0.85 : sad ? 0.89 : joy ? 1.03 : 1
      const pupil = part(eye, 'eye-pupil')
      if (pupil) {
        pupil.scale.multiplyScalar(afraid ? 0.67 : anger ? 0.85 : 1)
        pupil.position.x += gaze * 0.011
        pupil.position.y += sad ? -0.006 : afraid ? 0.002 : 0
      }
    }
    if (brow) {
      brow.rotation.z = s * (anger ? 0.43 : afraid ? -0.17 : sad ? -0.28 : joy ? 0.035 : 0.14)
      brow.position.y += afraid ? 0.023 : anger ? -0.012 : sad ? 0.009 : 0
    }
  }
  if (red)
    h.traverse((m) => {
      if (m instanceof T.Mesh && ['Iris', 'eye-pupil', 'clash-iris-fibres'].includes(m.name))
        m.material = new T.MeshBasicMaterial({ color: 0xe51a30 })
    })
  const old = part(h, 'face-mouth')
  if (o.userData.role === 'lukso-elder') {
    for (const n of h.children)
      if (n.name === 'Arcade') {
        n.rotation.z = Math.sign(n.position.x) * (anger ? 0.31 : sad ? -0.15 : 0.12)
        n.position.y += afraid ? 0.027 : anger ? -0.006 : 0.004
      }
    if (open)
      pigment(
        h,
        new T.SphereGeometry(1, 18, 12).scale(0.062, 0.022, 0.014),
        0x4a2421,
        'Voix',
        0,
        -0.139,
        0.277,
      )
    return { value: undefined }
  }
  if (o.userData.role === 'temoin') {
    const mouth = part(h, 'Bouche')
    if (mouth && open) mouth.scale.y *= emotion === 'rage' ? 1.36 : 1.55
    return { value: undefined }
  }
  if (!old) return { value: undefined }
  old.visible = false
  const m = new T.Group()
  m.name = 'Expression · ' + emotion
  m.userData.panel = true
  m.position.copy(old.position)
  m.position.z += 0.008
  h.add(m)
  const width = emotion === 'rage' ? 0.078 : joy ? 0.063 : open ? 0.056 : afraid ? 0.019 : 0.043
  const height =
    emotion === 'rage'
      ? 0.077
      : matches('yell laugh shout delighted', emotion)
        ? 0.052
        : open
          ? 0.026
          : afraid
            ? 0.014
            : 0
  if (height) {
    const shape = new T.Shape()
    const r = width,
      t = height
    shape.moveTo(-r, 0.01)
    shape.quadraticCurveTo(0, joy ? 0.002 : t * 1.48, r, 0.01)
    shape.bezierCurveTo(r * 0.78, -t * 1.52, -r * 0.78, -t * 1.52, -r, 0.01)
    pigment(m, new T.ShapeGeometry(shape, 16), 0x4c1c25, 'Bouche ouverte', 0, 0, 0)
    const lip = new T.Shape()
    lip.moveTo(-r * 0.76, 0.008)
    lip.quadraticCurveTo(0, joy ? 0.004 : t * 1.04, r * 0.76, 0.008)
    lip.lineTo(r * 0.67, 0)
    lip.quadraticCurveTo(0, joy ? -0.007 : t * 0.49, -r * 0.67, 0)
    if (open) pigment(m, new T.ShapeGeometry(lip), 0xffedcf, 'Dents', 0, 0, 0.001)
    if (t > 0.03)
      pigment(
        m,
        new T.CircleGeometry(1, 24).scale(r * 0.49, t * 0.21, 1),
        0xbc5854,
        'Langue',
        0,
        -t * 0.77,
        0.002,
      )
  } else {
    const curve = joy ? (emotion === 'smile' ? -0.022 : -0.036) : sad || anger ? 0.023 : -0.003
    if (matches('sneer smug smirk sly', emotion)) m.rotation.z = 0.21
    if (matches('grimace tense', emotion))
      pigment(
        m,
        new T.CircleGeometry(1, 20).scale(0.044, 0.009, 1),
        0xfff0d7,
        'Dents serrées',
        0,
        0.003,
        0,
      )
    stroke(m, [-width, 0, -0.004], [0, curve, 0.006], [width, 0, -0.004], 0.0033)
  }
  if (gesture === 'sweat' || emotion === 'panic' || emotion === 'uneasy')
    pigment(
      h,
      new T.SphereGeometry(0.009, 12, 10).scale(0.82, 1.9, 1),
      0xafd6de,
      'Sueur',
      0.122,
      -0.04,
      0.149,
    )
}
