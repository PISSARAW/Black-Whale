import * as T from 'three'
import type { Frame } from './panels'

// The silent cut has its own timing. Page 29 remains outside the running time.
export function filmLength(id: string, n: number) {
  const special: Record<string, number> = {
    'P01.01': 49,
    'P01.02': 29,
    'P01.03': 94,
    'P02.01': 58,
    'P02.06': 71,
    'P04.01': 64,
    'P05.02': 12,
    'P06.06': 55,
    'P07.01': 43,
    'P07.02': 43,
    'P09.02-B': 84,
    'P10.04-B': 58,
    'P10.02': 60,
    'P12.07': 101,
    'P16.01': 12,
    'P23.05': 51,
    'P24.08': 40,
    'P24.09': 40,
    'P25.04': 61,
    'P26.01': 75,
    'P26.02': 51,
    'P27.05': 43,
    'P27.06': 25,
    'P30.01': 75,
    'P35.03': 58,
    'P40.05': 48,
    'P41.02': 54,
    'P42.01': 15,
    'P42.02': 23,
    'P44.01': 16,
    'P44.02': 12,
    'P45.01': 13,
    'P45.02': 24,
    'P45.03': 13,
    'P46.01': 20,
    'P47.02': 16,
    'P48.01': 43,
    'P51.02': 43,
    'P56.02': 61,
    'P56.03-A': 68,
    'P59.08': 42,
    'P60.02': 71,
    'P61.02': 79,
    'P62.03': 125,
    'P63.01': 150,
    'P63.02': 132,
    'P63.03': 120,
    'P63.03-A': 144,
    'P63.04': 158,
  }
  return (
    special[id] ??
    (n === 0
      ? 0
      : id.includes('-')
        ? Math.min(n, 46)
        : Math.round(Math.min(76, 12 + Math.sqrt(n) * 3.54)))
  )
}
const smooth = T.MathUtils.smootherstep
const pulse = (t: number, a: number, b: number) => Math.exp(-(((t - a) / b) ** 2))
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const protectedPoses =
  /^(P(08.05|09.02|09.05|10.02|17.03|18.05|20.01|21.01|23.05|24.0[89]|26.0[3457]|27.0[56]|31.0[34]|34.0[567]|35.0[235]|37.06|40.05|41.0[127]|42.0[123]|4[4567]\.|48.01|50.04|51.0[12]|52.02|53.0[14]|55.0[134]|56.02|57.0[237]|59.08|63\.))/
export function filmMotion(
  ...[world, id, shot, board, seconds]: [
    world: T.Object3D,
    id: string,
    shot: Frame,
    board: string[],
    seconds: number,
  ]
) {
  const move: ((u: number, t: number) => void)[] = []
  const kind = board[0].slice(-1),
    wide = board[0] === 'V'
  const locked = protectedPoses.test(id),
    close = 'eflhj'.includes(kind)
  const isNight = /^P(26.0[67]|27.0[12347]|28|54|55)/.test(id)
  const cameraSign = Number(board[1]) < 0 ? -1 : 1
  const sceneDrift = wide && !locked && !board.includes('ink') && !board.includes('black')
  let number = 0
  world.traverseVisible((o) => {
    if (!o.userData.role) return
    const head = o.getObjectByName('manga-face')?.parent,
      body = o.getObjectByName('torso')
    if (!head || !body) return
    const { gesture: g = '', emotion: e = '', code = '' } = o.userData.acting ?? {}
    const actor = !!code,
      seed = number++ * 2.39 + id.charCodeAt(5) * 0.84
    const arm = o.getObjectByName('shoulder-right'),
      left = o.getObjectByName('shoulder-left')
    const elbow = o.getObjectByName('elbow-right'),
      fore = o.getObjectByName('elbow-left')
    if (!arm || !left || !elbow || !fore) return
    const talk = !!head.getObjectByName('Articulation Tour')
    const strong = /shout|rage|angry|insist|furious|call|excited|scold|threaten/.test(e)
    const sad = /worried|concerned|thoughtful|uneasy|pensive|resigned|soft|touched/.test(e)
    const surprise = /surprise|stunned|alarm|shock|startled|fear|panic/.test(e)
    const dir = code === 'P' || code === 'D' ? -1 : 1
    const restrained =
      locked ||
      /sleep|shut|pain/.test(e) ||
      /map|write|reins|phone|glasses|clasp|grip|ears|vial|drink|drops|restrain|basket|self/.test(g)
    if (restrained || id === 'P62.03') return
    const free = !g || g === 'turn' || g === 'lean' || g === 'talk'
    const walking =
      /^P(05.01|31.01|31.06|37.01|38.06|50.03|53.05)/.test(id) &&
      ['kurapika', 'pairo', 'meneur', 'fourrure', 'bretelles'].includes(o.userData.role) &&
      g !== 'step' &&
      !/^P(37.01|53.05)/.test(id)
    const legs = ['left', 'right'].map((s) => [
      o.getObjectByName('hip-' + s),
      o.getObjectByName('knee-' + s),
      o.getObjectByName('foot-' + s),
    ])
    const forward = v(0, 0, 1).applyQuaternion(o.quaternion)
    move.push((u, t) => {
      const first = pulse(u, 0.34, 0.19),
        answer = pulse(u, 0.74, 0.15),
        accent = first - 0.45 * answer
      const lift = smooth(u, 0.035, 0.43) - 0.79 * smooth(u, 0.59, 0.98)
      if (walking) {
        const cycle = 2 * Math.PI * t * 0.98 + seed
        o.position.addScaledVector(forward, (u - 0.5) * Math.min(1.7, seconds * 0.95))
        o.position.y += 0.035 * Math.abs(Math.sin(cycle))
        legs.forEach(([hip, knee, foot], i) => {
          const a = cycle + i * Math.PI,
            swing = 0.37 * Math.cos(a),
            bend = 0.64 * Math.max(0, Math.sin(a))
          if (hip) hip.rotation.x = -swing - 0.36 * bend
          if (knee) knee.rotation.x = 0.05 + bend
          if (foot) foot.rotation.x = swing - 0.5 * bend
          ;(i ? arm : left).rotation.x = 0.78 * swing - 0.14
        })
      }
      if (!actor) {
        head.rotation.y += 0.135 * Math.sin(t * 1.52 + seed)
        body.rotation.z += 0.025 * Math.sin(t * 1.91 + seed)
        if (wide && Math.sin(seed) > 0.36)
          fore.rotation.x -= 0.33 * pulse(u, 0.45 + 0.25 * Math.cos(seed), 0.22)
        return
      }
      if (kind === 'e' || kind === 'l') return
      const gain = close ? 0.46 : 1
      head.rotation.x +=
        gain *
        (surprise
          ? -0.21 * first
          : sad
            ? 0.14 * lift
            : strong
              ? 0.14 * accent
              : talk
                ? 0.088 * accent
                : 0.048 * lift)
      head.rotation.z += gain * dir * (sad ? 0.095 : 0.054) * accent
      head.rotation.y +=
        gain *
        dir *
        (surprise ? 0.19 : talk ? 0.112 : 0.085) *
        (smooth(u, 0.14, 0.53) - 0.47 * smooth(u, 0.66, 0.97))
      body.rotation.y += gain * dir * (strong ? 0.135 : 0.066) * lift
      body.rotation.x +=
        gain *
        (strong ? 0.13 * first : surprise ? -0.103 * first : sad ? 0.06 * lift : 0.024 * answer)
      if (!walking && free && !isNight && !close) {
        if (talk || strong) {
          const a = dir > 0 ? arm : left,
            b = dir > 0 ? elbow : fore
          a.rotation.z += dir * (strong ? 0.39 : 0.18) * lift
          a.rotation.x -= (strong ? 0.65 : 0.28) * lift
          b.rotation.x -= (strong ? 0.86 : 0.55) * lift + 0.23 * answer
        } else if (surprise) {
          arm.rotation.z += 0.25 * first
          left.rotation.z -= 0.25 * first
        }
      }
      if (g === 'point' || g === 'warn') {
        arm.rotation.x += 0.14 * answer
        elbow.rotation.x -= 0.17 * first
      }
      if (g === 'wave') {
        fore.rotation.z += 0.26 * Math.sin(8 * t + 0.75)
        left.rotation.x += 0.17 * accent
      }
    })
  })
  return (u: number) => {
    for (const fn of move) fn(u, u * seconds)
    const back = shot.eye.clone().sub(shot.at),
      h = 2 * back.length() * Math.tan((shot.fov * Math.PI) / 360)
    const ratio = shot.ratio
    const right = v(0, 1, 0).cross(back).normalize()
    const amount = smooth(u, 0, 1) - 0.5
    if (sceneDrift) {
      shot.eye.addScaledVector(right, h * amount * 0.28 * cameraSign)
      shot.eye.addScaledVector(back, -0.17 * amount)
      shot.at.addScaledVector(right, h * amount * 0.085 * cameraSign)
    } else if (!locked && !close && kind !== 'X') {
      shot.eye.addScaledVector(right, h * amount * 0.128 * cameraSign)
      shot.eye.addScaledVector(back, -0.085 * amount)
    }
    const factor = Math.max(0.76, Math.min(close ? 1.32 : 1.88, ratio / (16 / 9)))
    const extra = ratio > 3.2 && !close && !locked && !wide ? Math.min(0.94, ratio * 0.12) : 0
    shot.at.addScaledVector(right, h * extra * amount * cameraSign)
    shot.eye.addScaledVector(right, h * extra * amount * cameraSign)
    return (360 / Math.PI) * Math.atan(Math.tan((shot.fov * Math.PI) / 360) * factor)
  }
}
