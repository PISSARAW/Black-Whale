import * as T from 'three'
import { paintSkillHunterCover, paintSkillHunterPage } from '../../tour/skillHunterArtwork'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { part, reach } from './encounters'
import type { Actor } from './performances'

function wardrobe(a: Actor) {
  const { head, rig } = a
  const band = head.getObjectByName('chrollo-white-headband')
  if (band) band.visible = false
  const hair = head.getObjectByName('manga-layered-hair')!
  hair.scale.y *= 0.53
  hair.position.y += 0.086
  hair.position.z -= 0.06
  const crown = part(head, new T.SphereGeometry(1, 32, 20), a.profile.hair)
  crown.position.set(0, 0.098, -0.048)
  crown.scale.set(0.189, 0.177, 0.183)
  for (const side of [-1, 1]) {
    const lock = part(head, new T.SphereGeometry(1, 16, 12), a.profile.hair)
    lock.scale.set(0.035, 0.107, 0.079)
    lock.position.set(side * 0.16, 0.094, 0.015)
    lock.rotation.z = side * 0.19
  }
  const mark = head.getObjectByName('signature-forehead-cross')!
  mark.visible = false
  const cross = new T.Group()
  cross.name = 'forehead-tattoo'
  cross.position.set(0, 0.098, 0.18)
  cross.rotation.x = -0.26
  head.add(cross)
  part(cross, new T.BoxGeometry(0.012, 0.083, 0.003), 0x24182c)
  part(cross, new T.BoxGeometry(0.056, 0.012, 0.003), 0x24182c).position.y = 0.01
  for (const [x, y] of [
    [0, 0.042],
    [0, -0.041],
    [-0.029, 0.01],
    [0.029, 0.01],
  ]) {
    part(cross, new T.OctahedronGeometry(0.011), 0x24182c).position.set(x, y, 0)
  }
  for (const eye of a.eyes) eye.scale.y = 0.68
  for (let i = 0; i < 26; i++) {
    const angle = (i * Math.PI * 2) / 26
    const tuft = part(
      rig.torso,
      new T.ConeGeometry(0.068, 0.166 + 0.026 * (i % 4), 5),
      i % 2 ? 0xc0b9b1 : 0xf1eddd,
    )
    tuft.position.set(0.224 * Math.sin(angle), 0.245, 0.164 * Math.cos(angle))
    tuft.rotation.set(0.53 * Math.cos(angle), 0, -0.66 * Math.sin(angle))
  }
}

const pages = [
  ['Gallery Fake', 'clone'],
  ['Black Voice', 'puppet'],
  ['Fun Fun Cloth', 'pocket'],
] as const
function surface(index: number) {
  const mat = new T.MeshBasicMaterial({ color: index < 0 ? 0x762236 : 0xf1e4ba })
  if (typeof document === 'undefined') return mat
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 564
  const brush = canvas.getContext('2d')
  if (!brush) return mat
  if (index < 0) paintSkillHunterCover(brush)
  else {
    const [label, kind] = pages[index % pages.length]
    paintSkillHunterPage(brush, label, kind)
  }
  mat.map = new T.CanvasTexture(canvas)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.color.setHex(0xffffff)
  return mat
}

export function book(scene: T.Scene, a: Actor) {
  wardrobe(a)
  const volume = new T.Group()
  volume.name = 'skill-hunter'
  scene.add(volume)
  const front = surface(-1)
  const paper = pages.map((_, i) => surface(i))
  const faces = new T.PlaneGeometry(0.219, 0.314)
  function faceMaterial(index: number, side: number) {
    if (index === 0 && side === 1) return front
    return paper[(index + (side === 1 ? 0 : 2)) % paper.length]
  }
  const leaves = Array.from({ length: 9 }, (_, i) => {
    const leaf = new T.Group()
    leaf.name = 'leaf-' + i
    volume.add(leaf)
    const cover = i === 0 || i === 8
    const depth = cover ? 0.009 : 0.001
    part(leaf, new T.BoxGeometry(0.226, 0.324, depth), cover ? 0x3c1521 : 0xe9d9b2).position.x =
      0.113
    for (const side of [1, -1]) {
      if (i === 8 && side === -1) continue
      const artwork = faceMaterial(i, side)
      const face = new T.Mesh(faces, artwork)
      face.name = artwork === front ? 'skill-hunter-cover' : 'skill-hunter-page'
      face.rotation.y = side === 1 ? 0 : Math.PI
      face.position.set(0.113, 0, side * (depth / 2 + 0.0004))
      leaf.add(face)
    }
    return leaf
  })
  const bookmark = part(volume, new T.BoxGeometry(0.022, 0.365, 0.003), 0xb8213e)
  bookmark.name = 'double-face'
  for (const hand of a.rig.joints!.hands) humanHandRig(hand)?.pose('book')
  return (t: number, p: number) => {
    const ease = T.MathUtils.smoothstep
    const open = ease(t, 0.22, 0.64) * (1 - ease(t, 1.9, 2.4))
    a.pose(-0.24 + 0.32 * p, 0.43, 0.45)
    a.head.rotation.x = 0.055 + 0.16 * p
    volume.position.set(-0.112 * (1 - open), -0.384 + 0.058 * p, 0.315)
    volume.rotation.set(-0.32, 0.19 - 0.26 * p, 0.04 * Math.sin((t * Math.PI * 2) / 2.4))
    leaves.forEach((leaf, i) => {
      const start = 0.22 + i * 0.147
      const q =
        i === 8
          ? 0
          : ease(t, start, start + 0.39) * (1 - ease(t, 1.91 + (7 - i) * 0.024, 2.4 - i * 0.023))
      leaf.rotation.y = -0.018 - 2.85 * q - 0.004 * i
      // Reverse the stack order on the left side of the spine.
      leaf.position.z = (4 - i) * 0.0035 * (1 - 2 * q)
    })
    bookmark.visible = t > 1.44 && t < 1.92
    bookmark.position.set(0.192, 0.37 * (1 - ease(t, 1.44, 1.73)), 0.046)
    for (const i of [0, 1])
      reach(
        a,
        i,
        volume.localToWorld(new T.Vector3(i ? 0.209 : 0.014 - 0.207 * open, -0.127, 0.023)),
      )
  }
}
