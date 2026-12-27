import * as T from 'three'
import { part, pos, reach } from './returnCast'
import { v, head, matches } from './panelTools'

export function poseActor({ o, g }: { o: T.Object3D; g: string }) {
  const h = head(o),
    t = part(o, 'torso')
  const arm = (...[side, x, z, e]: [side: string, x: number, z: number, e: number]) => {
    const a = part(o, 'shoulder-' + side),
      b = part(o, 'elbow-' + side)
    if (a && b) {
      a.rotation.set(x, 0, z)
      b.rotation.set(e, 0, 0)
    }
  }
  const both = (x: number, z: number, e: number) => {
    arm('left', x, -z, e)
    arm('right', x, z, e)
  }
  const right = (x: number, z: number, e: number) => arm('right', x, z, e)
  const tilt = (a: number) => {
    if (t) t.rotation.x += a * 0.6
    h.rotation.x += a
    h.position.z += Math.sin(a) * 0.13
    h.position.y -= 0.23 * (1 - Math.cos(a))
  }
  if (g === 'bow' || g === 'fold' || g === 'rest') {
    tilt(g === 'fold' ? 0.91 : g === 'bow' ? 0.58 : 0.31)
    both(-0.04, 0.14, -0.12)
  }
  if (g === 'lean' || g === 'write' || g === 'desk' || g === 'map') {
    tilt(0.26)
    both(-0.86, 0.24, -0.58)
  }
  if (g === 'ears') {
    for (const s of [-1, 1])
      reach(o, s < 0 ? 'left' : 'right', h.localToWorld(v(0.18 * s, 0.018, 0)), [s, -1, 0])
    tilt(0.09)
  }
  if (matches('chin brow glasses beard self eyes drink', g) && part(o, 'hand-right')) {
    const target = h.localToWorld(
      v(
        g === 'self' ? 0 : 0.091,
        g === 'self'
          ? -0.39
          : g === 'brow'
            ? 0.124
            : g === 'eyes' || g === 'glasses'
              ? 0.006
              : -0.13,
        0.212,
      ),
    )
    reach(o, 'right', target, [1, -1, 0.3])
  }
  if (g === 'point' || g === 'two' || g === 'three' || g === 'warn' || g === 'promise') {
    right(-0.42, 0.27, -2.16)
  }
  if (g === 'wave' || g === 'call') arm('left', -0.24, -2.55, -0.34)
  if (g === 'spread' || g === 'burst') both(-0.19, 1.32, -0.23)
  if (g === 'celebrate' || g === 'jump') {
    both(-0.23, 2.4, -0.48)
    part(o, 'hip-left').rotation.x = -0.44
    part(o, 'knee-left').rotation.x = 0.64
  }
  if (g === 'recoil' || g === 'hit') {
    h.rotation.z += 0.39
    tilt(-0.41)
    both(-0.22, 1.04, -0.31)
  }
  if (g === 'fists' || g === 'breathe' || g === 'thanks') both(-0.31, 0.2, -1.77)
  if (g === 'indicate' || g === 'aside') right(-0.25, 1.53, -0.05)
  if (g === 'reins' || g === 'present' || g === 'pour') both(-1.06, 0.22, -0.58)
  if (g === 'offer' || g === 'protest' || g === 'threaten' || g === 'reach' || g === 'stop')
    right(-1.48, 0.26, -0.13)
  if (g === 'turn') h.rotation.y += 0.59
  if (g === 'nod' || g === 'search') tilt(0.36)
  if (g === 'sweat') h.rotation.z = 0.074
  if (g === 'run' || g === 'step' || g === 'trip') {
    part(o, 'hip-right').rotation.x = -1.05
    part(o, 'knee-right').rotation.x = 0.96
    part(o, 'hip-left').rotation.x = 0.54
    arm('left', -1.08, -0.28, -0.85)
    right(0.84, 0.33, -0.77)
    tilt(0.27)
  }
  if (g === 'kick') {
    part(o, 'hip-right').rotation.x = -1.38
    part(o, 'knee-right').rotation.x = 0.08
    tilt(-0.22)
  }
  if (g === 'pivot' || g === 'strike' || g === 'spin') {
    right(-1.59, 0.05, 0)
    arm('left', 0.8, -1.18, -0.43)
    t.rotation.y = -0.53
    part(o, 'hip-left').rotation.x = -0.48
    tilt(0.15)
  }
  if (g === 'ear') arm('left', -0.28, -1.01, -2.38)
  if (g === 'sit') {
    for (const side of ['left', 'right']) {
      part(o, 'hip-' + side).rotation.x = -1.42
      part(o, 'knee-' + side).rotation.x = 0.24
    }
    o.position.y += 0.21 - pos(part(o, 'hip-right')).y
  }
  if (g === 'restrain' || g === 'clasp') {
    both(-1.22, 0.19, -0.45)
    tilt(0.19)
  }
  if (g === 'vial') {
    arm('left', -0.63, -0.52, -1.89)
  }
  if (g === 'breathe') {
    both(-0.64, 0.15, -2.14)
    tilt(0.17)
  }
  if (g === 'taunt') {
    right(-0.18, 0.78, -1.55)
    tilt(-0.12)
    h.rotation.z += 0.13
  }
  if (g === 'plea') {
    both(-0.53, 0.1, -1.69)
    tilt(0.18)
  }
  if (g === 'step') {
    part(o, 'hip-right').rotation.x = -0.42
    part(o, 'hip-left').rotation.x = 0.29
  }
  if (g === 'rise') tilt(0.29)
}
