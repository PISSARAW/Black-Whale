import * as T from 'three'
import { blinky } from '@black-whale/scene-kit/tour/apparitionMangaObjectView'
import type { Actor } from './performances'

const ease = T.MathUtils.smoothstep
const ink = 0x191426
const paint = (color: number, opacity = 1) =>
  new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
export function part(parent: T.Object3D, geometry: T.BufferGeometry, color: number) {
  const mesh = new T.Mesh(geometry, paint(color))
  parent.add(mesh)
  return mesh
}

// Solve the elbow in figure space to keep both bones at their authored lengths.
export function reach(actor: Actor, index: number, target: T.Vector3) {
  const arm = actor.rig.arms[index]
  const elbow = actor.rig.joints!.elbows[index]
  const direction = actor.figure.worldToLocal(target).sub(arm.position)
  const upper = elbow.position.length() * arm.scale.y
  const lower = actor.rig.joints!.hands[index].position.length() * arm.scale.y * elbow.scale.y
  const d = T.MathUtils.clamp(direction.length(), 0.04, upper + lower - 0.001)
  direction.normalize()
  const along = (upper * upper - lower * lower + d * d) / (2 * d)
  const bend = new T.Vector3(index ? 1 : -1, -1, 0)
  bend.addScaledVector(direction, -bend.dot(direction)).normalize()
  const joint = bend
    .multiplyScalar(Math.sqrt(Math.max(0, upper * upper - along * along)))
    .addScaledVector(direction, along)
  const down = new T.Vector3(0, -1, 0)
  arm.quaternion.setFromUnitVectors(down, joint.clone().normalize())
  elbow.quaternion.setFromUnitVectors(
    down,
    direction
      .multiplyScalar(d)
      .sub(joint)
      .normalize()
      .applyQuaternion(arm.quaternion.clone().invert()),
  )
}

export function concert(scene: T.Scene, actor: Actor) {
  const { figure, head, eyes } = actor
  const flute = figure.getObjectByName('signature-flute')!
  const lip = head.getObjectByName('melody-mouth')!
  const embouchure = flute.getObjectByName('signature-flute-embouchure')!
  // A pursed mouth remains visible just above the lip plate.
  const lips = part(lip, new T.SphereGeometry(0.018, 16, 10), 0x6f3a38)
  lips.scale.set(1, 0.58, 0.36)
  lips.position.y = -0.011
  const contact = new T.Vector3()
  const offset = new T.Vector3()
  const keys = flute.children.filter((n) => n.name.startsWith('signature-flute-key'))
  const notes = Array.from({ length: 5 }, () => {
    const note = new T.Group()
    const base = part(note, new T.SphereGeometry(0.024), ink)
    base.scale.y = 0.68
    base.rotation.z = 0.38
    const stem = part(note, new T.BoxGeometry(0.008, 0.075, 0.008), ink)
    stem.position.set(0.02, 0.04, 0)
    const flag = part(note, new T.BoxGeometry(0.036, 0.015, 0.008), ink)
    flag.position.set(0.035, 0.073, 0)
    flag.rotation.z = -0.42
    scene.add(note)
    return note
  })
  return (t: number, p: number) => {
    const breath = Math.sin(t * Math.PI * 5)
    figure.position.x = 0.13
    figure.rotation.y = 0.27 + 0.09 * Math.sin(t * 2.6)
    head.rotation.x = 0.055 + 0.035 * breath
    eyes.forEach((eye) => (eye.scale.y = 1 - 0.79 * p))
    flute.rotation.z = Math.PI / 2 + 0.026 * breath
    // The lower lip is the bottom of the half-ellipse. Seat the back of the
    // embouchure ring against it after the head and instrument have rotated.
    lip.localToWorld(contact.set(0, -0.018, 0))
    flute.parent!.worldToLocal(contact)
    offset.copy(embouchure.position)
    offset.x += 0.0132
    offset.z -= 0.0176
    offset.multiply(flute.scale).applyQuaternion(flute.quaternion)
    flute.position.copy(contact).sub(offset)
    reach(actor, 0, flute.localToWorld(new T.Vector3(0, 0.075, 0)))
    reach(actor, 1, flute.localToWorld(new T.Vector3(0, -0.076, 0)))
    keys.forEach((key, i) => (key.position.z = 0.017 + 0.007 * Math.sin(i + t * 20)))
    notes.forEach((note, i) => {
      const q = (t - 0.13 - i * 0.36) / 0.85
      note.visible = q >= 0 && q < 1
      note.position.set(-0.03 - 0.36 * q, 0.01 + 0.28 * q + 0.035 * Math.sin(q * 7), 0.4)
      note.rotation.z = 0.28 * Math.cos(q * 7)
      note.scale.setScalar(Math.max(0, Math.sin(q * Math.PI)))
    })
  }
}

export function drain(scene: T.Scene, { head, eyes, pose, figure }: Actor) {
  const spirits = Array.from({ length: 6 }, (_, i) => {
    const ghost = new T.Group()
    const skull = part(ghost, new T.SphereGeometry(0.068, 18, 14), ink)
    skull.scale.y = 1.19
    for (const side of [-1, 1]) {
      const eye = part(ghost, new T.SphereGeometry(0.014, 10, 8), 0xdfff90)
      eye.position.set(side * 0.026, 0.016, 0.063)
      eye.scale.y = 0.6
      eye.rotation.z = side * 0.45
    }
    const maw = part(ghost, new T.SphereGeometry(0.017), 0x9262b0)
    maw.position.set(0, -0.028, 0.064)
    const tail = part(ghost, new T.ConeGeometry(0.053, 0.21, 12), ink)
    tail.rotation.z = Math.PI + 0.28
    tail.position.set(0.026, -0.125, 0)
    scene.add(ghost)
    const wisps = Array.from({ length: 4 }, () =>
      part(scene, new T.OctahedronGeometry(0.012), 0xfaffbf),
    )
    return { ghost, wisps, side: i % 2 ? 1 : -1 }
  })
  const pulse = part(scene, new T.SphereGeometry(1), 0xfff4b1)
  pulse.position.set(0, -0.25, 0.25)
  return (t: number, p: number) => {
    pose(0.14 * Math.sin(t * 5), 0.22 * p, 0.5)
    figure.position.y = -head.position.y - 0.065 * p
    head.rotation.x = 0.41 * p
    eyes.forEach((n) => (n.scale.y = 1 - 0.84 * p))
    pulse.scale.setScalar(0.046 * (1 - 0.89 * p))
    spirits.forEach(({ ghost, wisps, side }, i) => {
      const y = 0.12 - Math.floor(i / 2) * 0.22
      ghost.position.set(
        side * (0.55 - 0.29 * p + 0.042 * Math.sin(5 * t + i)),
        y + 0.052 * Math.sin(6 * t + i),
        0.19,
      )
      ghost.rotation.z = side * (0.36 + 0.2 * Math.sin(6 * t + i))
      ghost.scale.setScalar(0.48 + 0.58 * p)
      wisps.forEach((w, j) => {
        const q = (t * 1.6 + j / 4 + i * 0.1) % 1
        w.position.lerpVectors(pulse.position, ghost.position, q)
        w.position.y += 0.045 * Math.sin(q * 6.28)
        w.scale.setScalar(Math.sin(q * Math.PI) * p)
      })
    })
  }
}

export function doorway(scene: T.Scene, actor: Actor) {
  const { figure, pose, head } = actor
  const hinge = new T.Group()
  hinge.position.set(-0.385, -0.17, 0.54)
  scene.add(hinge)
  const panel = part(hinge, new T.BoxGeometry(0.77, 1.15, 0.048), 0x693049)
  panel.position.x = 0.385
  for (const x of [0.04, 0.73]) {
    const trim = part(hinge, new T.BoxGeometry(0.024, 1.15, 0.025), 0xffd686)
    trim.position.set(x, 0, 0.033)
  }
  for (const y of [-0.49, 0.49]) {
    const trim = part(hinge, new T.BoxGeometry(0.68, 0.02, 0.025), 0xffd686)
    trim.position.set(0.385, y, 0.033)
  }
  const heart = new T.Shape()
  heart.moveTo(0, -0.14)
  heart.bezierCurveTo(-0.31, 0.07, -0.12, 0.24, 0, 0.11)
  heart.bezierCurveTo(0.12, 0.24, 0.31, 0.07, 0, -0.14)
  const carving = part(
    hinge,
    new T.ExtrudeGeometry(heart, { depth: 0.012, bevelSize: 0.008, bevelThickness: 0.004 }),
    0xffadb8,
  )
  carving.position.set(0.385, 0.095, 0.032)
  const knob = part(hinge, new T.SphereGeometry(0.038), 0xffd686)
  knob.position.set(0.65, -0.13, 0.061)
  for (const side of [-1, 1]) {
    const jamb = part(scene, new T.BoxGeometry(0.05, 1.2, 0.08), 0x341e39)
    jamb.position.set(side * 0.41, -0.17, 0.51)
  }
  return (t: number, p: number) => {
    hinge.rotation.y = -p * 1.49

    pose(0.28 - 0.43 * p, 0.71 - 0.32 * p, -0.47)
    figure.position.x = -0.07 + 0.13 * p
    figure.position.z = -0.3 + 0.38 * p
    head.rotation.z = -0.12 * p
    const handle = knob.getWorldPosition(new T.Vector3())
    handle.z = 0.31
    reach(actor, 0, handle)
  }
}

export function slash(scene: T.Scene, { figure, hand, pose, head }: Actor) {
  const umbrella = figure.getObjectByName('signature-umbrella')
  if (umbrella) umbrella.visible = false
  const blade = new T.Group()
  scene.add(blade)
  const steel = part(blade, new T.BoxGeometry(0.03, 0.78, 0.014), 0xf1fbff)
  steel.position.y = 0.45
  const edge = part(blade, new T.BoxGeometry(0.008, 0.78, 0.016), 0x8ca4bc)
  edge.position.set(-0.012, 0.45, 0)
  part(blade, new T.CylinderGeometry(0.019, 0.019, 0.16), ink)
  part(blade, new T.CylinderGeometry(0.065, 0.065, 0.016), 0xdab867).position.y = 0.068
  const cuts = [0.32, 0.58, 0.86].map((at, i) => {
    const strip = part(scene, new T.OctahedronGeometry(1), 0xfffcde)
    strip.rotation.z = [0.56, -0.52, 0.11][i]
    strip.position.set(0, [0.01, -0.19, -0.31][i], 0.85)
    return { strip, at }
  })
  const posts = [-0.32, 0.29, -0.225].map((x, i) => {
    const y = [-0.09, -0.17, -0.28][i]
    const base = part(scene, new T.CylinderGeometry(0.031, 0.035, 0.72, 12), 0x6a362d)
    base.position.set(x, y - 0.36, 0.62)
    const top = new T.Group()
    scene.add(top)
    part(top, new T.CylinderGeometry(0.03, 0.031, 0.34, 12), 0xc47b42).position.y = 0.17
    for (const h of [0.07, 0.1, 0.28]) {
      part(top, new T.CylinderGeometry(0.033, 0.033, 0.014, 12), 0xffcf78).position.y = h
    }
    return { top, x, y }
  })
  const shards = Array.from({ length: 18 }, (_, i) =>
    part(scene, new T.TetrahedronGeometry(0.018 + (i % 4) * 0.009), i % 3 ? ink : 0xffe6a8),
  )
  return (t: number, p: number) => {
    const a = ease(t, 0.21, 0.4) - ease(t, 0.47, 0.66) + ease(t, 0.75, 0.94)
    pose(-0.38 + 0.81 * a, 0.77 - 0.24 * a, -0.27 + 1.35 * a)
    head.rotation.x = 0.19 - 0.1 * p
    hand.getWorldPosition(blade.position)
    blade.rotation.z = 0.74 - 2.27 * a + 1.65 * ease(t, 1, 1.45)
    cuts.forEach(({ strip, at }) => {
      const q = ease(t, at - 0.075, at + 0.19)
      strip.scale.set(0.86, 0.018, 0.01).multiplyScalar(Math.sin(q * Math.PI))
    })
    posts.forEach(({ top, x, y }, i) => {
      const q = ease(t, cuts[i].at, cuts[i].at + 0.58)
      const side = Math.sign(x)
      top.position.set(x + side * 0.37 * q, y + 0.46 * q - 0.93 * q * q, 0.62 + 0.08 * q)
      top.rotation.z = -side * 3.9 * q
      top.visible = q < 1
    })
    shards.forEach((shard, i) => {
      const q = ease(t, cuts[i % 3].at, cuts[i % 3].at + 0.82)
      shard.position.set(
        (i % 2 ? 1 : -1) * (0.08 + 0.68 * q),
        -0.24 + q * ((i % 5) * 0.41) - 1.21 * q * q,
        0.53,
      )
      shard.rotation.set(i + q * 7, i - q * 5, q * 11)
      shard.scale.setScalar(Math.sin(Math.PI * q))
    })
  }
}

export function cleanup(scene: T.Scene, actor: Actor) {
  const { figure, pose, seen } = actor
  const vacuum = new T.Group()
  blinky({ ...seen, size: 0.26 }, { THREE: T, root: vacuum, glow: paint, skin: paint(0xc0b9cc) })
  scene.add(vacuum)
  const mouth = vacuum.getObjectByName('open-mouth')!
  const target = new T.Vector3()
  const scraps = Array.from({ length: 26 }, (_, i) =>
    part(
      scene,
      new T.BoxGeometry(0.044, 0.032, 0.006),
      [0xfff2d4, 0xe64675, 0x354a65, 0xffcf54][i % 4],
    ),
  )
  return (t: number, p: number) => {
    pose(0.21 - 0.34 * p, 0.46 + 0.11 * Math.cos(5 * t), 0.47)
    figure.position.x = -0.115
    vacuum.position.set(0.03 + 0.06 * Math.sin(t * 4), -0.46 + 0.038 * p, 0.3)
    vacuum.rotation.z = 0.1 * Math.sin(t * 8)
    mouth.scale.y = 0.21 + 0.028 * Math.sin(t * 22)
    reach(actor, 0, vacuum.localToWorld(new T.Vector3(-0.17, 0.085, 0.035)))
    reach(actor, 1, vacuum.localToWorld(new T.Vector3(0.175, 0.145, 0.045)))
    mouth.getWorldPosition(target)
    target.z += 0.021
    scraps.forEach((scrap, i) => {
      const q = (t / 1.2 + i * 0.618) % 1
      const angle = q * 5.2 + i * 2.4
      const radius = 0.89 * (1 - q * q)
      scrap.position.set(
        target.x + Math.cos(angle) * radius,
        target.y + Math.sin(angle) * radius * 0.69,
        target.z + 0.25 * (1 - q),
      )
      scrap.rotation.set(q * 12, i + q * 8, angle)
      scrap.scale.setScalar(1 - ease(q, 0.81, 1))
    })
  }
}

export function group(scene: T.Scene, name: string) {
  const root = new T.Group()
  root.name = name
  scene.add(root)
  return root
}
export function kit(root: T.Group) {
  const glow = (color: number) => new T.MeshBasicMaterial({ color })
  return { root, THREE: T, glow, skin: glow(0xffedcd) }
}
