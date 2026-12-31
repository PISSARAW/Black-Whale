import * as T from 'three'
import forest from './forest.png'
import { ease, skinHands, vec, fingerBones } from './coverHands'
import { coverStage, createChain, createHall, prepareHandoff } from './coverStage'
import { insertShots } from './coverInserts'

function curl(model: T.Object3D, t: number) {
  for (const [i, finger] of fingerBones(model).entries()) {
    const u = ease(t, i === 4 ? 0.27 : 0.04 * (3 - i), i === 4 ? 1 : 0.8 + 0.05 * (3 - i))
    const bends = i === 4 ? [0.84, 0.61, 0.41] : [1.13, 1.36, 1.05]
    finger.proximal.rotation.x = -0.07 - u * bends[0]
    finger.middle.rotation.x = -0.07 - u * bends[1]
    finger.distal.rotation.x = -0.07 - u * bends[2]
    if (i === 4) finger.proximal.rotation.z = -0.76 + u * 1.36
  }
}

async function init() {
  const stage = await coverStage(forest)
  const { s, r, cam, K, P, A } = stage
  for (const who of [K, P]) skinHands(who, { color: 0xe8b797 })
  const { metal, links } = createChain(A, new T.TorusGeometry(0.008, 0.00225, 8, 24), 67)
  function chain(t: number) {
    links.forEach((l, i) => {
      const j = i - 31,
        d = Math.max(0, Math.abs(j) - 3) * 0.0145
      l.position.set(
        Math.max(-0.052, Math.min(0.052, j * 0.015)) +
          0.018 * Math.sin(t * 5 - d * 8 + j * 0.04) * d * 4,
        -0.022 + 0.083 * d * Math.sin(d * 11 + t * 4),
        0.019 - d,
      )
      l.rotation.set(0, 0, 0)
      l.rotation.y = j < -3 ? -1.57 : j > 3 ? 1.57 : 0
      l.rotateX(i % 2 ? 1.03 : -0.32)
      l.scale.x = 1.38
    })
  }
  const hall = createHall(s)
  const extra = await insertShots(stage, { hall, links, metal })
  const handoff = prepareHandoff(stage, hall, {
    adultFrames: 58,
    gripWindow: [0.15, 0.78],
    partnerZ: 0.874,
    pushIn: 0.17,
    curl,
  })
  function frame(n: number) {
    if (extra(n)) return
    const { t, u, aim, dist, scale } = handoff(n)
    chain(t)
    cam.position.copy(aim).addScaledVector(vec(0.98, 0.17 + 0.34 * u, 0.15), dist * scale)
    cam.lookAt(aim)
    r.render(s, cam)
  }
  Object.assign(window, { renderCover0: frame, done: true })
}
init()
