import * as T from 'three'
import forest from './forest.png'
import { ease, skinHands, vec, curl } from './coverHands'
import { coverStage, createChain, createHall, prepareHandoff } from './coverStage'
import { insertShots } from './coverInserts'

async function init() {
  const stage = await coverStage(forest)
  const { s, r, cam, K, P, A } = stage
  for (const who of [K, P, A]) {
    skinHands(who, { color: who === A ? 0xe9c2a6 : 0xe8b797, roughness: 0.88 })
  }
  const { metal, links } = createChain(A, new T.TorusGeometry(0.0061, 0.00169, 10, 30), 113)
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
  const hall = createHall(s)
  const extra = await insertShots(stage, { hall, links, metal }, curl)
  const handoff = prepareHandoff(stage, hall, {
    adultFrames: 59,
    gripWindow: [0.025, 0.94],
    partnerZ: 0.877,
    pushIn: 0.102,
    curl,
  })
  function frame(n: number) {
    if (extra(n - 2)) return
    const { t, u, aim, dist, scale, adult } = handoff(n)
    chain(t)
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
