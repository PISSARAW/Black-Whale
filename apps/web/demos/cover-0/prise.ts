import bookUrl from './raccord-page.png'
import * as T from 'three'
import { actor } from '../tome-0/cast'
import { tourHands } from '../tome-0/hands'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { flat, receiveLight } from '../succession-opening/stage'
import forest from './forest.png'
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  pos = (a: any) => a.getWorldPosition(vec()),
  get = (a: any, n: string) => a.getObjectByName(n)
const ease = (t: number, a = 0, b = 1) => T.MathUtils.smoothstep(t, a, b)
async function init() {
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
  const A = buildHumanFigure({
    THREE: T,
    glow: flat,
    seen: {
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
    },
  }).root
  s.add(A)
  receiveLight(A)
  tourHands(A, { likeness: 'kurapika', frame: 'adult' } as any)
  const joint = (a: any, n: string, side = 'right') => get(a, n + '-' + side)
  const hand = (a: any, side = 'right') => joint(a, 'hand', side)
  function arm(...[a, x, y, side = 'right']: [a: any, x: number, y: number, side?: string]) {
    joint(a, 'shoulder', side).rotation.set(x, 0, 0)
    joint(a, 'elbow', side).rotation.set(y, 0, 0)
  }
  function curl(a: any, t: number) {
    const h = hand(a)
    for (let i = 0; i < 5; i++) {
      const u = ease(t, i === 4 ? 0.3 : 0.045 * (3 - i), i === 4 ? 1 : 0.82 + 0.055 * (3 - i))
      for (const [j, key] of ['proximal', 'middle', 'distal'].entries()) {
        const b = get(h, 'hand-right-' + (i === 4 ? 'thumb' : 'finger-' + i) + '-' + key)
        if (i === 4) {
          if (j === 0) {
            const axis = vec(0.52, -0.65, 0.56)
              .lerp(vec(0.07, -0.41, 0.97), u)
              .normalize()
            b.quaternion.setFromUnitVectors(vec(0, -1, 0), axis)
          } else b.rotation.set(-0.19 - 0.11 * u, 0.01, -0.05 - 0.9 * u)
        } else {
          b.rotation.x = -0.088 - [1.14, 1.31, 0.91][j] * u
          if (!j) {
            b.scale.y = [0.93, 1.03, 1.19, 1.42][i]
            b.rotation.z = (i - 1.5) * 0.064 * (1 - u)
          }
        }
      }
    }
  }
  for (const who of [K, P, A])
    for (const side of ['left', 'right']) {
      const skin = get(who, 'hand-skin-' + side)
      skin.material = new T.MeshStandardMaterial({
        color: who === A ? 0xe9c2a6 : 0xe8b797,
        roughness: 0.88,
      })
    }
  const metal = new T.MeshStandardMaterial({ color: 0xb7d2ef, roughness: 0.27, metalness: 0.27 })
  const link = new T.TorusGeometry(0.0061, 0.00169, 10, 30)
  const links = Array.from({ length: 113 }, () => {
    const l = new T.Mesh(link, metal)
    hand(A).add(l)
    return l
  })
  function chain(t: number) {
    links.forEach((l, i) => {
      const j = i - 56,
        k = Math.abs(j),
        sg = Math.sign(j)
      const grip = ease(t, 0.17, 0.77),
        d = Math.max(0, k - 5) * 0.0118
      const drift = 0.048 * Math.sin(6 * t - 6 * d + 0.44 * sg) * d
      const x = sg * (Math.min(4, k) * 0.0116 + (k >= 5 ? 0.008 : 0)) + drift
      const y =
        -0.018 +
        0.004 * grip -
        0.027 * ease(j, 1, 5) +
        0.002 * Math.cos(j * 0.54) +
        d * 0.091 * Math.sin(7 * t - 8 * d)
      const z = 0.02 + 0.003 * grip - (k === 4 ? 0.008 : k >= 5 ? 0.019 + d : 0)
      l.position.set(x, y, z)
      l.rotation.set(
        0,
        k < 4 ? 0 : sg * (k === 4 ? 0.51 : k === 5 ? 1.18 : 1.57),
        -0.52 * ease(j, 1, 3) * (1 - ease(j, 3, 5)),
        'ZYX',
      )
      l.rotateX(i % 2 ? 1.14 : -0.43)
      l.scale.x = 1.38
    })
  }
  const hall = new T.Group()
  s.add(hall)
  function box(
    ...[o, x, y, z, w, h, d, c]: [
      o: any,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
    ]
  ) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }))
    o.add(m)
    m.position.set(x, y, z)
    return m
  }
  for (const i of [-1, 1]) {
    box(hall, i * 1.55, 1.65, 0, 0.1, 3.8, 28, 0x243849)
    for (let j = -10; j < 13; j += 2) {
      box(hall, i * 1.46, 1.65, j, 0.1, 3.8, 0.13, 0x102032)
      box(hall, i * 1.4, 1.9, j, 0.025, 1.8, 0.04, 0xb9edff)
    }
  }
  box(hall, 0, -0.055, 0, 4, 0.1, 28, 0x172737)
  box(hall, 0, 1.5, -11, 4, 4, 0.2, 0x122336)
  const book = new T.Group()
  s.add(book)
  box(book, 0, 0, -0.045, 4, 4, 0.03, 0x56352a)
  box(book, 0, 0, -0.018, 1.08, 0.785, 0.02, 0x771b19)
  const pg = await new T.TextureLoader().loadAsync(bookUrl)
  pg.colorSpace = T.SRGBColorSpace
  const paper = document.createElement('canvas')
  paper.width = 720
  paper.height = 1024
  const ctx = paper.getContext('2d')!
  ctx.fillStyle = '#e6eceb'
  ctx.fillRect(0, 0, 720, 1024)
  ctx.fillStyle = '#1b2b40'
  ctx.font = 'bold 30px monospace'
  ctx.fillText('BLACK WHALE    /    01', 60, 100)
  ctx.font = 'bold 66px Georgia'
  ctx.fillText('Scarlet Eyes', 58, 219)
  ctx.fillRect(60, 255, 600, 4)
  for (const x of [226, 494]) {
    ctx.beginPath()
    ctx.arc(x, 442, 109, 0, 7)
    ctx.fillStyle = '#b72931'
    ctx.fill()
    for (let j = 0; j < 90; j++) {
      const v = (j * 2 * Math.PI) / 90
      ctx.strokeStyle = '#7b1d2c'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + Math.sin(v) * 46, 442 + Math.cos(v) * 46)
      ctx.lineTo(x + Math.sin(v) * (80 + (j % 21)), 442 + Math.cos(v) * (80 + (j % 21)))
      ctx.stroke()
    }
    ctx.fillStyle = '#0e1c2a'
    ctx.beginPath()
    ctx.arc(x, 442, 49, 0, 7)
    ctx.fill()
  }
  ctx.font = '27px monospace'
  ctx.fillText('ORIGIN       KURTA CLAN', 60, 683)
  ctx.fillText('LOCATION     UNKNOWN', 60, 750)
  for (let j = 0; j < 3; j++) ctx.fillRect(60, 816 + j * 32, 460 + 82 * (j % 2), 18)
  const file = new T.CanvasTexture(paper)
  file.colorSpace = T.SRGBColorSpace
  const plane = (x: number, z: number, map: T.Texture) => {
    const a = new T.Mesh(
      new T.PlaneGeometry(0.5, 0.73, 32, 1),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
    )
    a.position.set(x, 0, z)
    book.add(a)
    return a
  }
  plane(-0.25, 0, pg)
  const _right = plane(0.25, 0, file),
    leaf = plane(0, 0.006, pg)
  leaf.geometry.translate(0.25, 0, 0)
  const shelf = new T.Group()
  s.add(shelf)
  box(shelf, 0, 0, -0.26, 1, 1.3, 0.04, 0x0e1821)
  for (const i of [-1, 1]) {
    const x = i * 0.078
    const jar = new T.Mesh(
      new T.CylinderGeometry(0.065, 0.065, 0.205, 40),
      new T.MeshPhongMaterial({ color: 0x9fe5fa, transparent: true, opacity: 0.2, shininess: 85 }),
    )
    shelf.add(jar)
    jar.position.x = x
    for (const k of [-1, 1]) {
      const cap = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.022, 36), metal)
      shelf.add(cap)
      cap.position.set(x, k * 0.103, 0)
    }
    for (const [rad, z, col] of [
      [0.046, 0, 0xf5ebda],
      [0.034, 0.018, 0xbf0811],
      [0.016, 0.039, 0x160c15],
      [0.006, 0.052, 0xffeeee],
    ]) {
      const m = new T.Mesh(
        new T.SphereGeometry(rad, 36, 26),
        new T.MeshStandardMaterial({ color: col }),
      )
      m.position.set(x + (rad < 0.01 ? -0.011 : 0), rad < 0.01 ? 0.013 : 0, z)
      shelf.add(m)
    }
  }
  const bed = new T.Group()
  s.add(bed)
  box(bed, 0, 1.36, -0.23, 1.4, 1.4, 0.15, 0xc0ad8e)
  const cushion = new T.Mesh(
    new T.SphereGeometry(1, 32, 28),
    new T.MeshStandardMaterial({ color: 0xf9eacf }),
  )
  cushion.position.set(0, 1.36, -0.172)
  cushion.scale.set(0.46, 0.29, 0.12)
  bed.add(cushion)
  const initial = A.position.clone()
  const back = new T.Mesh(
    leaf.geometry,
    new T.MeshBasicMaterial({ color: 0xe6e1d4, side: T.BackSide }),
  )
  leaf.material.side = T.FrontSide
  leaf.add(back)
  function extra(n: number) {
    book.visible = n >= 138 && n < 204
    shelf.visible = n >= 204 && n < 234
    bed.visible = n >= 234
    if (n < 106) return false
    s.background = new T.Color(0x0d1822)
    K.visible = bed.visible
    P.visible = false
    A.visible = hall.visible = n < 138
    links.forEach((l) => (l.visible = false))
    cam.rotation.set(0, 0, 0)
    if (n < 138) {
      const t = (n - 106) / 24,
        h = t * 5.72
      A.position.copy(initial)
      A.position.z = t * 1.14
      A.position.y += 0.023 * Math.cos(2 * h)
      for (const side of ['left', 'right']) {
        const f = Math.sin(h) * (side === 'right' ? 1 : -1)
        curl(A, 0.22)
        arm(A, 0.29 * f, -0.23 + 0.082 * f, side)
        joint(A, 'hip', side).rotation.x = -0.45 * f
        joint(A, 'knee', side).rotation.x =
          0.095 + 0.48 * Math.max(0, Math.cos(h) * (side === 'right' ? 1 : -1))
      }
      const z = A.position.z
      cam.position.set(0.23 - 0.18 * t, 1.31, z + 2.65 - 0.25 * t)
      cam.lookAt(0, 1.25, z)
    } else if (book.visible) {
      const t = (n - 138) / 65
      leaf.rotation.y = -Math.PI * ease(t, 0.25, 0.76)
      const p = leaf.geometry.attributes.position
      for (let j = 0; j < p.count; j++)
        p.setZ(j, 0.06 * Math.sin(t * Math.PI) * Math.sin((Math.PI * p.getX(j)) / 0.5))
      p.needsUpdate = true
      cam.position.set(0.25, -0.17, 1.69)
      cam.lookAt(0.25, 0, 0)
    } else if (shelf.visible) {
      const t = (n - 204) / 30
      cam.position.set(0.08 - 0.16 * t, 0.015, 0.99 - 0.17 * t)
      cam.lookAt(0, 0, 0)
    } else {
      const t = (n - 234) / 36
      K.rotation.y = -0.12
      sun.intensity = 0.52
      for (const side of ['left', 'right']) joint(K, 'face-eye', side).scale.y = 0.048
      cam.position.set(0.02, 1.36, 1.16 - 0.07 * t)
      cam.lookAt(0, 1.34 + 0.004 * Math.sin(5 * t), 0)
      cam.rotateZ(1.37)
    }
    r.render(s, cam)
    return true
  }
  function frame(n: number) {
    if (extra(n - 2)) return
    const adult = n >= 48
    K.visible = P.visible = !adult
    A.visible = hall.visible = adult
    s.background = adult ? new T.Color(0x0e1c2a) : bg
    const a = adult ? A : K,
      t = adult ? (n - 48) / 59 : n / 47,
      u = adult ? 1 : ease(t, 0, 0.83)
    arm(a, -0.42 - 0.77 * u, -0.64 + 0.24 * u)
    curl(a, adult ? ease(t, 0.025, 0.94) : 0.26 * (1 - u))
    arm(P, -0.39 - 0.78 * ease(t, 0.26, 0.95), -0.52, 'left')
    const h = hand(a),
      q = pos(h),
      scale = h.getWorldScale(vec()).x
    P.position.set(0, 0, 0)

    P.position.set(0, 0.069, 0.877)
    chain(t)
    const aim = q.clone().add(vec(0, 0, 0.032 * scale))
    const dist = adult
      ? 0.56 - 0.102 * ease(t)
      : t < 0.48
        ? 4.8 - 0.45 * t
        : 0.86 - 0.3 * ease(t, 0.48, 0.97)
    if (!adult) aim.lerp(vec(0, 1.08, 0.46), t < 0.48 ? 1 : 0)
    cam.position
      .copy(aim)
      .addScaledVector(
        vec(
          0.98,
          0.17 + 0.34 * u + (adult ? 0.3 * ease(t) : 0),
          0.15 + (adult ? 0.38 * ease(t) : 0),
        ),
        dist * scale,
      )
    cam.lookAt(aim)
    r.render(s, cam)
  }
  Object.assign(window, { renderCover0: frame, done: true })
}
init()
