import { plantSeatedShoes } from './physicalContact'
import * as THREE from 'three'
import { ease, face, rising } from './cast'
import { interviews, point as v, strategy } from './justiceFinaleSets'
import { poseJusticeAssent } from './justiceAssent'
import { arc, progress, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'
import { eyes, frame, looks, reach } from './justiceFinale'

export function interview(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof interviews>; mouthAt: MouthAt },
) {
  const { melody, zhang, vantine, guard, attorney, observer, coin } = stage
  const arrives = progress(t, [0, 6.96, 1.16])
  const takesSeat = ease(5.84, 7.82, t)
  const withVantine = t >= 28
  const visitor = withVantine ? vantine : zhang
  for (const [i, actor] of [melody, zhang, vantine, guard, attorney, observer].entries())
    reset(actor, t + 0.31 * i)
  melody.root.position.set(-1.83 + 1.83 * arrives, 0.17 * takesSeat, 1.9 - 0.91 * arrives)
  melody.root.rotation.y = 1.91 + 1.23 * ease(4.37, 6.83, t)
  walk(melody, 1.99 * arrives, arc(t, [-0.4, 0.44, 5.2, 5.92]))
  rising(melody, 1 - takesSeat, [0, 1])
  zhang.root.visible = !withVantine
  vantine.root.visible = withVantine
  guard.root.visible = t < 8
  const puzzled = arc(t, [48.4, 49.33, 50.61, 52.6])
  visitor.head.rotation.x += 0.095 * puzzled
  visitor.head.rotation.z += 0.083 * puzzled
  const studies = arc(t, [17.36, 18.8, 23.33, 25.83])
  const considers = arc(t, [31.4, 32.8, 34.8, 36.1])
  const tests = ease(44.9, 47.8, t)
  melody.head.rotation.x += 0.17 * studies + 0.2 * considers - 0.086 * tests
  melody.head.rotation.y += 0.24 * arc(t, [20.06, 20.81, 21.94, 23.18]) + 0.13 * tests
  melody.rig.figure.rotation.x += 0.088 * tests
  looks(melody, 'melody', {
    mouthAt,
    t,
    brow: 0.4 + 0.16 * considers + 0.18 * tests,
    look: -0.28 * studies + 0.25 * tests,
  })
  looks(zhang, 'zhang', { mouthAt, t: t + 0.7, brow: 0.25 })
  face(vantine, {
    t: t + 1,
    mouth: mouthAt('vantine'),
    details: {
      brow: 0.35 - 0.24 * puzzled,
      browAsymmetry: -0.14 * puzzled,
      lift: 0.007 * puzzled,
      mouthPress: 0.1,
    },
  })
  looks(guard, 'guard', { mouthAt, t: t + 0.6 })
  looks(attorney, 'attorney', { mouthAt, t: t + 0.13 })
  looks(observer, 'observer', { mouthAt, t: t + 0.96 })

  const offers = ease(17.2, 19.46, t)
  const accepts = ease(22.43, 25.13, t)
  coin.visible = t >= 17 && t < 27
  coin.position.set(
    -0.15 + 0.32 * offers - 0.28 * accepts,
    0.857 + 0.105 * (1 - offers) + 0.111 * accepts,
    -0.46 + 0.54 * offers + 0.6 * accepts,
  )
  coin.rotation.z = 0.23 * (1 - offers) - 0.28 * accepts
  reach(zhang, 0, {
    target: coin.position.clone().add(v(-0.027, 0.02, -0.025)),
    amount: arc(t, [16.8, 17.38, 19.41, 20.12]),
    toward: 1,
  })
  reach(melody, 0, {
    target: coin.position.clone().add(v(0.025, 0.022, 0.023)),
    amount: arc(t, [21.98, 23.44, 25.06, 26.46]),
  })

  if (t < 8) {
    frame(c, v(-1.91 + 1.08 * arrives, 1.57, 2.61 - 0.22 * arrives), {
      target: eyes(melody, 0.22).lerp(v(-0.13, 1.15, -0.34), 0.42),
      fov: 53,
    })
  } else if (t < 17) {
    if (t > 12.42 && t < 13.9) frame(c, v(0.83, 1.44, -0.19), { target: eyes(melody), fov: 38 })
    else frame(c, v(0.65, 1.46, 0.95), { target: eyes(zhang, 0.11), fov: 43 })
  } else if (t < 23) {
    frame(c, v(0.48, 1.16, 0.39), { target: coin.position, fov: 41 })
  } else if (t < 28) {
    frame(c, v(0.75, 1.46, -0.23), { target: eyes(melody), fov: 35 })
  } else if (t < 36) {
    if (t < 32) frame(c, v(0.79, 1.55, 1.13), { target: eyes(vantine, 0.15), fov: 46 })
    else frame(c, v(0.78, 1.42, -0.25), { target: eyes(melody, 0.052), fov: 33 })
  } else if (t < 46) {
    if (t >= 39.9 && t < 43.65) frame(c, v(0.54, 1.48, 0.93), { target: eyes(vantine), fov: 40 })
    else frame(c, v(0.83, 1.46, -0.16), { target: eyes(melody), fov: 37 })
  } else if (t < 52.5) {
    if (t < 49.15) frame(c, v(0.76, 1.44, -0.22), { target: eyes(melody, 0.051), fov: 32 })
    else frame(c, v(0.54, 1.48, 0.94), { target: eyes(vantine, 0.065), fov: 36 })
  } else {
    const closesIn = ease(52.5, 57.9, t)
    frame(c, v(0.73 - 0.085 * closesIn, 1.43, -0.16 + 0.045 * closesIn), {
      target: eyes(melody, 0.032),
      fov: 35 - 2 * closesIn,
    })
  }
}

export function discussions(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof strategy>; mouthAt: MouthAt },
) {
  const { kacho, kaiser, melody, phone } = stage
  poseJusticeAssent(16.5 + t / 12, stage, mouthAt)
  const morning = t >= 83 && t < 134
  const showing = arc(t, [82.8, 83.6, 98.61, 102.3])
  kacho.root.visible = t >= 83
  kaiser.root.visible = t < 83 || t >= 109
  if ((t >= 109 && t < 131) || (t >= 201 && t < 212)) {
    plantSeatedShoes(kacho)
    stage.shadeKacho()
  }
  phone.visible = morning && t < 101
  phone.position.set(1.26 - 0.047 * showing, 0.86 + 0.24 * showing, 1.32 - 0.04 * showing)
  phone.rotation.set(-0.27 + 0.12 * showing, -0.25, 0.08)
  const indicates = arc(t, [85.2, 86.02, 87.28, 88.4])
  const holding = ease(82.72, 83.07, t) * (1 - ease(98.75, 101.1, t))
  const phoneRotation = phone.getWorldQuaternion(new THREE.Quaternion())
  touch(kacho, 0, {
    point: phone.localToWorld(v(-0.063, -0.077, 0.009)),
    amount: 0.99 * holding,
    fingers: v(0.33, 0.94, -0.11).applyQuaternion(phoneRotation),
    palm: v(0.31, -0.1, -0.94).applyQuaternion(phoneRotation),
    pole: kacho.root.localToWorld(v(-0.42, 0.79, -0.06)),
    pose: 'book',
  })
  touch(kacho, 1, {
    point: phone.localToWorld(v(0.082 - 0.01 * indicates, -0.09 + 0.049 * indicates, 0.035)),
    amount: showing * (0.71 + 0.28 * indicates),
    fingers: v(-0.68, 0.69, -0.13).applyQuaternion(phoneRotation),
    palm: v(-0.65, -0.34, -0.67).applyQuaternion(phoneRotation),
    pole: kacho.root.localToWorld(v(0.39, 0.84, -0.1)),
    pose: 'point',
  })
  const remembers = arc(t, [91, 94.9, 97, 100.4])
  const turns = ease(108.55, 111.5, t)
  const followsKacho = arc(t, [117.2, 118.25, 121.55, 122.32])
  const addsCondition = arc(t, [121.69, 122.31, 124.55, 125.84])
  melody.head.rotation.y += 0.31 * followsKacho - 0.21 * addsCondition
  melody.head.rotation.x += 0.07 * followsKacho - 0.055 * addsCondition
  kacho.head.rotation.y -= 0.13 * addsCondition
  kaiser.head.rotation.x -= 0.067 * addsCondition
  melody.head.rotation.x += 0.105 * showing - 0.075 * remembers
  melody.head.rotation.y += 0.44 * showing
  const fear = arc(t, [90.78, 92.4, 97.7, 100.6])
  kacho.head.rotation.x += 0.087 * showing - 0.15 * fear
  kacho.head.rotation.y += 0.17 * showing - 0.28 * turns + 0.29 * fear
  kaiser.head.rotation.y += 0.23 * turns
  looks(melody, 'melody', { mouthAt, t, brow: 0.52 + 0.1 * remembers })
  face(kacho, {
    t: t + 0.93,
    mouth: mouthAt('kacho'),
    look: 0.49 * fear,
    details: {
      brow: 0.44 + 0.13 * showing - 0.4 * fear,
      eye: 0.96 + 0.2 * fear,
      lift: 0.009 * fear,
      mouthPress: 0.13,
      sweat: 0.65 * fear,
    },
  })
  looks(kaiser, 'kaiser', { mouthAt, t: t + 1.18, brow: 0.39 })

  discussionShot(t, c, stage)
}

function discussionShot(
  t: number,
  c: THREE.PerspectiveCamera,
  { kacho, kaiser, melody, phone }: ReturnType<typeof strategy>,
) {
  if (t < 67)
    frame(c, v(-2.48, 1.26, 2.13), { target: eyes(melody).lerp(eyes(kaiser), 0.52), fov: 47 })
  else if (t < 75) frame(c, v(-0.66, 1.37, 0.92), { target: eyes(kaiser), fov: 42 })
  else if (t < 83) frame(c, v(-0.79, 1.3, 0.84), { target: eyes(melody, 0.025), fov: 35 })
  else if (t < 86.95) {
    const centers = ease(83.05, 85.41, t)
    const screen = phone.localToWorld(v(0.003, 0.014, 0.01))
    frame(
      c,
      phone.localToWorld(
        v(-0.064 + 0.019 * centers, 0.098 - 0.061 * centers, 0.315 - 0.041 * centers),
      ),
      { target: screen, fov: 41 - 5 * centers },
    )
  } else if (t < 89) frame(c, v(-0.82, 1.37, 0.93), { target: eyes(melody, 0.07), fov: 40 })
  else if (t < 91)
    frame(c, phone.localToWorld(v(0.062, 0.115, 0.425)), {
      target: phone.position.clone().lerp(eyes(kacho, 0.16), 0.22),
      fov: 42,
    })
  else if (t >= 92.0 && t < 93.8)
    frame(c, v(0.75, 1.3, 0.73), { target: eyes(kacho, 0.04), fov: 37 })
  else if (t >= 96.48 && t < 99.96)
    frame(c, phone.position.clone().add(v(-0.22, 0.18, 0.45)), { target: phone.position, fov: 36 })
  else if (t < 101) frame(c, v(-0.79, 1.31, 0.85), { target: eyes(melody, 0.04), fov: 36 })
  else if (t < 102.65) frame(c, v(0.75, 1.3, 0.73), { target: eyes(kacho, 0.04), fov: 37 })
  else if (t < 106.65) frame(c, v(-0.87, 1.32, 0.91), { target: eyes(melody, 0.074), fov: 41 })
  else if (t < 109) frame(c, v(0.75, 1.3, 0.73), { target: eyes(kacho, 0.04), fov: 37 })
  else if (t < 113.5) frame(c, v(1.11, 1.33, 0.5), { target: eyes(kacho, 0.066), fov: 40 })
  else if (t < 117.3) frame(c, v(-0.84, 1.35, 0.91), { target: eyes(melody, 0.066), fov: 41 })
  else if (t < 120.45) frame(c, v(1.11, 1.34, 0.48), { target: eyes(kacho, 0.08), fov: 42 })
  else if (t < 122.15) frame(c, v(-0.75, 1.41, 0.96), { target: eyes(kaiser, 0.076), fov: 42 })
  else if (t < 126) frame(c, v(-0.82, 1.34, 0.92), { target: eyes(melody, 0.061), fov: 39 })
  else if (t < 201) frame(c, v(-0.66, 1.39, 0.97), { target: eyes(kaiser, 0.085), fov: 42 })
  else if (t < 201.72 || t >= 210.24)
    frame(c, v(-1.96, 1.49, 0.47), {
      target: eyes(kaiser, 0.2).lerp(eyes(kacho, 0.27), 0.54),
      fov: 54,
    })
  else if (t < 205.1) frame(c, v(-0.64, 1.4, 0.88), { target: eyes(kaiser, 0.12), fov: 42 })
  else frame(c, v(-0.78, 1.33, 0.85), { target: eyes(melody, 0.09), fov: 43 })
}
