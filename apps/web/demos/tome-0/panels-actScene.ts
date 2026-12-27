import * as T from 'three'
import { part } from './returnCast'
import { head, actors, marks } from './panelTools'
import { rad } from './panelTools'

export function actScene({
  ref,
  get,
  acting,
  pose,
  codes,
  selected,
  a,
  face,
}: {
  ref: string
  get: ReturnType<typeof actors>
  acting: Record<string, string[]>
  pose: typeof import('./panels').pose
  codes: string[]
  selected: T.Object3D[]
  a: number
  face: typeof import('./panels').face
}) {
  const scarlet = ref >= 'P43.02' && ref < 'P55.05'
  if (scarlet && get('K') && !acting.K) acting.K = ['angry', '']
  for (const [code, [emotion = 'neutral', gesture = '']] of Object.entries(acting)) {
    const o = get(code)
    if (!o) continue
    for (const side of ['left', 'right']) {
      const hand = part(o, 'hand-' + side)
      if (!hand) continue
      // SkeletonUtils clones the bones, so pose the cloned joints directly.
      const count =
        side === 'right'
          ? ({ point: 1, warn: 1, promise: 1, two: 2, three: 3 } as Record<string, number>)[
              gesture
            ] || 0
          : 0
      const grip = /^(drink|write|map|reading|phone|glasses|basket|drops)$/.test(gesture)
      for (let j = 0; j < 5; j++) {
        const thumb = j === 4
        // On the right hand, digit 3 is adjacent to the thumb (+X).
        const extended = !thumb && j >= 4 - count
        const curled =
          (ref === 'P56.02' &&
            ((code === 'K' && side === 'right') || (code === 'P' && side === 'left'))) ||
          gesture === 'fists' ||
          (count > 0 && !extended)
        const angles = curled
          ? thumb
            ? [-0.48, -0.58, -0.42]
            : [-1.36, -1.26, -0.92]
          : grip
            ? thumb
              ? [-0.46, -0.32, -0.22]
              : [-0.34, -0.48, -0.32]
            : thumb
              ? [-0.12, -0.1, -0.06]
              : count || gesture === 'wave'
                ? [0, 0, 0]
                : [-0.08, -0.12, -0.08]
        const base = 'hand-' + side + '-' + (thumb ? 'thumb' : 'finger-' + j) + '-'
        for (const [i, name] of ['proximal', 'middle', 'distal'].entries()) {
          const bone = hand.getObjectByName(base + name)
          if (!bone) continue
          bone.rotation.x = angles[i]
          if (!thumb && !i && (extended || gesture === 'wave')) {
            bone.rotation.z += count === 1 ? -0.09 : (j - (count ? 3.5 - count / 2 : 1.5)) * 0.19
          }
        }
      }
      if (gesture === 'offer' && side === 'right') hand.rotation.x = -1.05
    }
    o.userData.acting = { emotion, gesture, code }
    pose(o, gesture)
    const [, , , roll = 0, gaze] = marks.get(ref)!
    const index = codes.indexOf(code)
    const inward =
      selected.length > 1 && Math.abs(a) < 2.57 ? Math.sign((selected.length - 1) / 2 - index) : 0
    head(o).rotation.z += rad * roll * (index > 0 ? -0.44 : 1)
    if (inward) head(o).rotation.y += inward * 0.09
    face(
      o,
      emotion,
      gesture,
      scarlet && code === 'K',
      gaze !== undefined ? gaze / 8 : inward ? inward * 0.71 : -Math.sin(a) * 0.78,
    )
  }
}
