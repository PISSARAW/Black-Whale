import * as T from 'three'
import bookUrl from './raccord-page.png'
import { arm, ease, joint, sides } from './coverHands'
import { box, type CoverStage } from './coverStage'

function coverPage() {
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
  return file
}

function createShelf(s: T.Scene, metal: T.MeshStandardMaterial) {
  const shelf = new T.Group()
  s.add(shelf)
  box(shelf, { at: [0, 0, -0.26], size: [1, 1.3, 0.04] }, 0x0e1821)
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
  return shelf
}

interface InsertProps {
  hall: T.Group
  links: readonly T.Mesh[]
  metal: T.MeshStandardMaterial
}

export async function insertShots(
  stage: CoverStage,
  { hall, links, metal }: InsertProps,
  walkPose?: (model: T.Object3D, grip: number) => void,
) {
  const { r, s, cam, sun, K, P, A } = stage
  const book = new T.Group()
  s.add(book)
  box(book, { at: [0, 0, -0.045], size: [4, 4, 0.03] }, 0x56352a)
  box(book, { at: [0, 0, -0.018], size: [1.08, 0.785, 0.02] }, 0x771b19)
  const pg = await new T.TextureLoader().loadAsync(bookUrl)
  pg.colorSpace = T.SRGBColorSpace
  const file = coverPage()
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
  plane(0.25, 0, file)
  const leaf = plane(0, 0.006, pg)
  leaf.geometry.translate(0.25, 0, 0)
  const shelf = createShelf(s, metal)
  const bed = new T.Group()
  s.add(bed)
  box(bed, { at: [0, 1.36, -0.23], size: [1.4, 1.4, 0.15] }, 0xc0ad8e)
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
  function walk(n: number) {
    const t = (n - 106) / 24,
      h = t * 5.72
    A.position.copy(initial)
    A.position.z = t * 1.14
    A.position.y += 0.023 * Math.cos(2 * h)
    for (const side of sides) {
      const f = Math.sin(h) * (side === 'right' ? 1 : -1)
      walkPose?.(A, 0.22)
      arm(A, { shoulder: 0.29 * f, elbow: -0.23 + 0.082 * f }, side)
      joint(A, 'hip', side).rotation.x = -0.45 * f
      joint(A, 'knee', side).rotation.x =
        0.095 + 0.48 * Math.max(0, Math.cos(h) * (side === 'right' ? 1 : -1))
    }
    const z = A.position.z
    cam.position.set(0.23 - 0.18 * t, 1.31, z + 2.65 - 0.25 * t)
    cam.lookAt(0, 1.25, z)
  }

  function turnPage(n: number) {
    const t = (n - 138) / 65
    leaf.rotation.y = -Math.PI * ease(t, 0.25, 0.76)
    const p = leaf.geometry.attributes.position
    for (let j = 0; j < p.count; j++)
      p.setZ(j, 0.06 * Math.sin(t * Math.PI) * Math.sin((Math.PI * p.getX(j)) / 0.5))
    p.needsUpdate = true
    cam.position.set(0.25, -0.17, 1.69)
    cam.lookAt(0.25, 0, 0)
  }

  return function extra(n: number) {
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
    if (n < 138) walk(n)
    else if (book.visible) turnPage(n)
    else if (shelf.visible) {
      const t = (n - 204) / 30
      cam.position.set(0.08 - 0.16 * t, 0.015, 0.99 - 0.17 * t)
      cam.lookAt(0, 0, 0)
    } else {
      const t = (n - 234) / 36
      K.rotation.y = -0.12
      sun.intensity = 0.52
      for (const side of sides) joint(K, 'face-eye', side).scale.y = 0.048
      cam.position.set(0.02, 1.36, 1.16 - 0.07 * t)
      cam.lookAt(0, 1.34 + 0.004 * Math.sin(5 * t), 0)
      cam.rotateZ(1.37)
    }
    r.render(s, cam)
    return true
  }
}
