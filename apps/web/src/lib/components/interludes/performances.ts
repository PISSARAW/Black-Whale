import { centenary, apparition } from './centenary'
import { decks } from './decks'
import { households } from './households'
import { voyage, interrogateHanal } from './voyage'
import { witnesses } from './witnesses'
import { watch } from './watch'
import { passengers } from './passengers'
import { expedition } from './expedition'
import { buildPadailleWeapon } from '@black-whale/clash/padailleModel'
import { abilities } from './abilities'
import { biscuitTrueFormProfile, shapeBiscuitTrueForm } from '@black-whale/clash/biscuitFigure'
import { succession, transformBiscuit } from './succession'
import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

import { paperDance, barrage, projection, crossGame } from './hunters'
import { techniques, future } from './techniques'
import { concert, drain, doorway, slash, cleanup } from './encounters'

function prepareWeapon(id: string, model: ReturnType<typeof buildHumanFigure>) {
  if (id === 'padaille') buildPadailleWeapon({ THREE: T, glow, model })
}
const ease = T.MathUtils.smoothstep
const glow = (color: number, opacity = 1) =>
  new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

function actor(scene: T.Scene, slug: string, form?: 'adult' | 'masked') {
  const id =
    slug === 'without-you' ? 'prince-kacho' : slug === 'rising-sun' ? 'feitan-portor' : slug
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: 'interlude',
    tierId: 'stage',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0x171318,
    stage: 0,
    hidden: false,
    human: {
      identity: id,
      role: id === 'silent-majority' ? 'silent-majority' : 'hunter',
      pose: id === 'prince-woble' ? 'held' : id === 'melody' ? 'flute' : 'idle',
      royalCostume: slug === 'without-you' ? 'twins-banquet' : undefined,
      aura: 'none',
    },
  }
  const adult = form === 'adult'
  const profile = adult ? biscuitTrueFormProfile(humanProfile(seen)) : humanProfile(seen)
  const model = buildHumanFigure({
    THREE: T,
    glow,
    seen,
    profile:
      form === 'masked'
        ? { ...profile, face: 'round', skin: 0xb5aa97, hairStyle: 'short' }
        : profile,
  })
  prepareWeapon(id, model)
  if (adult) shapeBiscuitTrueForm(model)
  const rig = humanAnimationRig(model.turns)!
  const { figure, head } = rig
  // Use the head as the framing anchor regardless of the character's stature.
  figure.scale.setScalar(1)
  figure.rotation.set(0, 0, 0)
  figure.position.set(0, -head.position.y, 0)
  scene.add(figure)
  const eyes = ['left', 'right'].map((side) => head.getObjectByName('face-eye-' + side)!)
  const elbows = model.joints.elbows
  function pose(turn: number, lift: number, sweep: number) {
    figure.rotation.y = turn
    head.rotation.set(0.16 - lift * 0.22, -0.6 * Math.sin(turn), -0.07 + lift * 0.09)
    rig.arms[0].rotation.set(-0.15 - lift * 1.27, sweep, -0.13, 'YXZ')
    elbows[0].rotation.x = -lift * 1.56
    rig.arms[1].rotation.set(-0.12, 0, 0.1 + lift * 0.16)
    elbows[1].rotation.x = -0.35
  }
  return { figure, head, eyes, pose, profile, rig, seen, hand: model.joints.hands[0] }
}
export type Actor = ReturnType<typeof actor>

function emperor({ head, eyes, pose, hand, figure }: Actor) {
  const chain = new T.Group()
  figure.add(chain)
  const link = new T.TorusGeometry(0.012, 0.0035, 6, 12)
  const silver = glow(0xb9c9e2)
  const links = Array.from({ length: 18 }, () => {
    const ring = new T.Mesh(link, silver)
    chain.add(ring)
    return ring
  })
  const scarlet = new T.Color(0xff0022)
  const irises = eyes.map((eye) => {
    const iris = eye.getObjectByName('eye-pupil') as T.Mesh
    const red = glow(0xee0022)
    iris.material = red
    const gleam = new T.Mesh(new T.SphereGeometry(0.003, 8, 6), glow(0xffffff))
    gleam.position.set(-0.004, 0.003, 0.004)
    iris.add(gleam)
    const flare = new T.Mesh(new T.SphereGeometry(1, 12, 8), glow(0xff1025, 0.6))
    flare.position.z = 0.006
    eye.add(flare)
    return { red, flare }
  })
  const sparks = Array.from({ length: 24 }, (_, i) => {
    const ray = new T.Mesh(new T.OctahedronGeometry(1), glow(i % 3 ? 0xff2435 : 0xfff1af, 0.84))
    head.add(ray)
    return ray
  })
  return (t: number, power: number) => {
    pose(-0.42 + 0.65 * power, power, -0.16)
    hand.getWorldPosition(chain.position)
    figure.worldToLocal(chain.position)
    chain.position.z += 0.048
    links.forEach((ring, i) => {
      const swing = 0.3 * Math.sin(t * 5 - i * 0.09)
      ring.position.set(-0.023 + i * 0.028 * swing, -i * 0.027, 0)
      ring.rotation.set(0, i % 2 ? 1.05 : -0.22, swing)
      ring.scale.y = 1.5
    })
    head.rotation.x = 0.33 - power * 0.39
    for (const { red, flare } of irises) {
      red.color.setHex(0x302d28)
      red.color.lerp(scarlet, power)
      flare.scale.set(0.008 + 0.11 * Math.sin(power * Math.PI), 0.007, 0.003).multiplyScalar(power)
    }
    eyes.forEach((eye) => (eye.scale.y = 0.35 + power * 0.94))
    sparks.forEach((s, i) => {
      const p = (t * 1.2 + i * 0.618) % 1
      s.position.set(
        (i % 2 ? 1 : -1) * (0.18 + (0.21 * (i % 7)) / 7 + 0.09 * p),
        p * 0.84 - 0.5,
        -0.09,
      )
      s.rotation.z = i % 2 ? -0.2 : 0.2
      s.scale
        .set(0.006, 0.035 + (0.06 * (i % 4)) / 4, 0.006)
        .multiplyScalar(power * Math.sin(Math.PI * p))
    })
  }
}

// A diagonal cut through world space follows the hand across the costume or body.
function reveal(scene: T.Scene, [from, to]: [Actor, Actor], color: number) {
  const normal = new T.Vector3(1, 0.32, 0).normalize()
  const front = new T.Plane(normal)
  const back = front.clone().negate()
  for (const [body, plane] of [
    [from, front],
    [to, back],
  ] as const) {
    body.figure.traverse((n) => {
      if (!(n instanceof T.Mesh)) return
      const clip = (m: T.Material) => {
        const copy = m.clone()
        copy.clippingPlanes = [plane]
        return copy
      }
      n.material = Array.isArray(n.material) ? n.material.map(clip) : clip(n.material)
    })
  }
  const ribbon = new T.Group()
  ribbon.rotation.z = Math.atan(0.32)
  for (const [x, width, tint] of [
    [0, 0.013, color],
    [-0.016, 0.005, 0xffffff],
    [0.021, 0.003, color],
  ]) {
    const strip = new T.Mesh(new T.PlaneGeometry(width, 1.8), glow(tint))
    strip.position.x = x
    ribbon.add(strip)
  }
  scene.add(ribbon)
  return (p: number) => {
    const d = (p - 0.5) * 1.48
    front.constant = -d
    back.constant = d
    ribbon.position.copy(normal).multiplyScalar(d)
    ribbon.position.z = 0.65
    ribbon.visible = p > 0 && p < 1
    from.figure.visible = p < 1
    to.figure.visible = p > 0
  }
}

function recolor(c: T.Color, side: T.Side) {
  const { s, l } = c.getHSL({ h: 0, s: 0, l: 0 })
  if (l > 0.87) c.setHex(0x9aecec)
  else if (l > 0.28 && s < 0.16) c.setHex(0x116c85)
  else if (s > 0.18 && l > 0.13) c.offsetHSL(0.46, 0.13, 0.04)
  else if (l < 0.2 && side !== T.BackSide) c.setHex(0x39225c)
}

function texture(scene: T.Scene, original: Actor) {
  const changed = actor(scene, 'hisoka')
  const wipe = reveal(scene, [original, changed], 0xe52393)
  changed.figure.traverse((n) => {
    if (!(n instanceof T.Mesh)) return
    const c = n.material.color as T.Color
    if (!c || c.getHex() === changed.profile.skin) return
    recolor(c, n.material.side)
  })
  return (t: number, p: number) => {
    const lift = ease(t, 0, 0.27) * (1 - ease(t, 0.83, 1.28))
    for (const a of [original, changed]) {
      a.pose(0.34 - 0.63 * p, lift, -0.32 + 1.6 * p)
      a.head.rotation.z = 0.12 - 0.3 * p
    }
    wipe(p)
  }
}

function unpin(scene: T.Scene, original: Actor) {
  const masked = actor(scene, 'illumi', 'masked')
  const pins = Array.from({ length: 9 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 9
    const pin = new T.Group()
    const stem = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.135, 8), glow(0xd7e2e4))
    stem.rotation.x = Math.PI / 2
    const cap = new T.Mesh(new T.SphereGeometry(0.022, 14, 10), glow(0xe4b531))
    cap.position.z = 0.07
    pin.add(stem, cap)
    const x = Math.sin(angle),
      y = Math.cos(angle)
    pin.rotation.set(-y * 0.7, x * 0.75, 0)
    original.head.add(pin)
    return { pin, x, y }
  })
  return (t: number, p: number) => {
    const pull = ease(t, 0.32, 0.92) * (1 - ease(t, 1.85, 2.4))
    for (const a of [original, masked]) {
      a.pose(-0.35 + 0.55 * p, ease(t, 0, 0.28) * (1 - ease(t, 0.68, 1.1)), 0.67 - 0.86 * pull)
      a.head.rotation.x = 0.22 - 0.33 * p
    }
    // Keep the pins in the same head coordinates on either side of the change.
    const face = p > 0.54 ? original : masked
    masked.figure.visible = face === masked
    original.figure.visible = face === original
    masked.head.scale.x = 0.93 - 0.23 * p
    masked.head.scale.y = 0.59 + 0.18 * p
    pins.forEach(({ pin, x, y }, i) => {
      if (pin.parent !== face.head) face.head.add(pin)
      const q = ease(t, 0.24 + 0.025 * i, 0.77 + 0.025 * i) * (1 - ease(t, 2.12, 2.4))
      pin.position.set(
        x * (0.119 + q * 0.53) - q * 0.19,
        y * (0.129 + q * 0.42) - q * q * 0.22,
        0.175 + q * 0.42,
      )
      pin.scale.setScalar(1 - ease(q, 0.61, 1))
      pin.rotation.x = -y * 0.7 + q * 4
    })
  }
}

function cry({ head, figure, eyes }: Actor) {
  head.getObjectByName('face-mouth')!.visible = false
  const mouth = new T.Mesh(new T.SphereGeometry(1, 24, 16), glow(0x611e32))
  mouth.position.set(0, -0.089, 0.17)
  head.add(mouth)
  const tongue = new T.Mesh(new T.SphereGeometry(1, 16, 8), glow(0xf37683))
  tongue.scale.set(0.66, 0.32, 0.4)
  tongue.position.set(0, -0.53, 0.61)
  mouth.add(tongue)
  const drops = eyes.map((eye, i) => {
    const drop = new T.Mesh(new T.SphereGeometry(1, 16, 10), glow(0x73ddff, 0.92))
    const shine = new T.Mesh(new T.SphereGeometry(0.3), glow(0xffffff))
    shine.position.set(-0.25, 0.25, 0.9)
    drop.add(shine)
    head.add(drop)
    return { eye, drop, side: i ? 1 : -1 }
  })
  return (t: number) => {
    const sob = Math.pow(0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 0.8), 0.6)
    figure.rotation.y = 0.13 * Math.sin((t * 2 * Math.PI) / 2.4)
    head.rotation.set(-0.24 * sob, 0.09 * Math.sin(t * 7.85), 0.06 * Math.sin(t * 15.7))
    mouth.scale.set(0.034 + 0.021 * sob, 0.009 + 0.04 * sob, 0.014)
    drops.forEach(({ eye, drop, side }, i) => {
      eye.scale.y = 1 - 0.92 * sob
      eye.rotation.z = side * (0.12 + sob * 0.23)
      const q = (t / 0.8 + i * 0.23) % 1
      drop.position.set(side * (0.079 + 0.04 * q), -0.01 - 0.32 * q * q, 0.18 + 0.03 * q)
      drop.scale.set(0.014, 0.019 + 0.018 * q, 0.012).multiplyScalar(Math.sin(q * Math.PI))
    })
  }
}

function transform(scene: T.Scene, lead: Actor) {
  const cast = ['hisoka', 'kurapika', 'illumi', 'leorio-paradinight', 'biscuit-krueger', 'hanzo']
  const copy = actor(scene, cast[Math.floor(Math.random() * cast.length)])
  const wipe = reveal(scene, [lead, copy], 0x9667ff)
  return (t: number, p: number) => {
    for (const a of [lead, copy])
      a.pose(-0.25 + 2 * Math.PI * p, 0.38 + 0.6 * Math.sin(p * Math.PI), 0.64)
    wipe(p)
  }
}

const actions: Record<
  string,
  (scene: T.Scene, lead: Actor) => (seconds: number, power: number) => void
> = {
  ...techniques,
  ...succession,
  ...abilities,
  ...expedition,
  ...passengers,
  ...watch,
  ...witnesses,
  ...voyage,
  ...households,
  ...decks,
  ...centenary,
  loberry: (scene, lead) => apparition(lead, actor(scene, 'silent-majority')),
  hanal: (scene, lead) => interrogateHanal(scene, lead, actor(scene, 'lynch-fullbokko')),
  'biscuit-krueger': (scene, lead) =>
    transformBiscuit(scene, lead, actor(scene, 'biscuit-krueger', 'adult')),
  'kalluto-zoldyck': paperDance,
  'franklin-bordeau': barrage,
  'mizaistom-nana': crossGame,
  hanzo: (scene, lead) => projection(lead, actor(scene, 'hanzo')),
  'prince-tserriednich': (scene, lead) => future(scene, lead, actor(scene, 'prince-tserriednich')),
  kurapika: (_, lead) => emperor(lead),
  hisoka: texture,
  illumi: unpin,
  'prince-woble': (_, lead) => cry(lead),
  'bonolenov-ndongo': transform,
  melody: concert,
  'prince-kacho': drain,
  'without-you': doorway,
  'feitan-portor': slash,
  'shizuku-murasaki': cleanup,
}

export function createPerformance(scene: T.Scene, slug: string) {
  const update = actions[slug](scene, actor(scene, slug))
  // The original close-ups use a tighter camera. Leave room for hands and props elsewhere.
  const wide = ![
    'kurapika',
    'hisoka',
    'illumi',
    'prince-woble',
    'bonolenov-ndongo',
    'prince-kacho',
  ].includes(slug)
  return (seconds: number, camera: T.OrthographicCamera) => {
    const t = seconds % 2.4
    const power = ease(t, 0.17, 0.82) * (1 - ease(t, 1.85, 2.4))
    update(t, power)
    camera.position.y = wide ? -0.175 : slug === 'prince-woble' ? -0.06 : -0.12 + 0.048 * power
    camera.zoom = wide
      ? 1.72 + 0.12 * power
      : slug === 'prince-woble'
        ? 2.02
        : 2.16 + power * (slug === 'kurapika' ? 1.16 : 0.38)
    camera.updateProjectionMatrix()
  }
}
