import * as T from 'three'
import { greenCab } from './tour-green'
import { part, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep
type Motion = (phase: number, time: number) => void
type Staging = { scene: T.Scene; id: string; effects: Motion[] }

function ignition(scene: T.Scene): Motion {
  const green = part(scene, 'clean-green-armor')!
  const lever = part(scene, 'levier-articule')!
  lever.position.x -= 0.13
  lever.position.z -= 0.18
  lever.position.y += 0.065
  green.position.z += 0.1
  const pilot = greenCab(scene)
  const left = reachJoint(green, 'arm', 'left')
  const switchPivot = new T.Group()
  switchPivot.position.set(-0.49, 0.81, 0.37)
  scene.add(switchPivot)
  const metal = new T.MeshStandardMaterial({ color: 0x273b45, metalness: 0.7, roughness: 0.31 })
  const console = new T.Mesh(new T.BoxGeometry(0.33, 0.15, 0.34), metal)
  console.position.set(-0.49, 0.74, 0.36)
  scene.add(console)
  const stem = new T.Mesh(new T.CylinderGeometry(0.021, 0.034, 0.22, 10), metal)
  stem.position.y = 0.1
  const touch = new T.Mesh(
    new T.SphereGeometry(0.056, 14, 8),
    new T.MeshStandardMaterial({ color: 0xffae51, emissive: 0xff8a30, emissiveIntensity: 0.5 }),
  )
  touch.position.y = 0.205
  switchPivot.add(stem, touch)
  const hand = new T.Vector3()
  const pole = new T.Vector3(-0.86, 0.93, 0.36)
  return (phase, time) => {
    const engaged = ease(time, 0.14, 0.56)
    pilot(phase, Math.max(0, time - 0.23))
    switchPivot.rotation.x = 0.25 - 0.99 * engaged
    touch.material.emissiveIntensity = 0.27 + 2.8 * engaged
    touch.getWorldPosition(hand)
    hand.z -= 0.105 * (1 - ease(time, 0.02, 0.25))
    left.aim(hand, pole)
  }
}

function cleanup(scene: T.Scene): Motion {
  const machine = part(scene, 'grue-balayeuse-monumentale')!
  const crane = part(machine, 'fleche-superieure-articulee')!
  for (const color of ['orange', 'pink', 'purple', 'yellow', 'green'])
    part(scene, 'clean-' + color + '-armor')!.visible = false
  const brushes: T.Object3D[] = []
  machine.traverse((node) => {
    if (node.name.startsWith('roller-brush')) brushes.push(node)
  })
  const axles = brushes.map((node) => ({ node, rest: node.rotation.clone() }))
  const origin = brushes.at(-1)!.getWorldPosition(new T.Vector3())
  const rest = machine.position.clone()
  const craneRest = crane.rotation.clone()
  const geometry = new T.DodecahedronGeometry(1, 0)
  const materials = [0x493f3b, 0x9a6b55, 0x785646, 0x3e5557].map(
    (color) => new T.MeshStandardMaterial({ color, roughness: 0.89 }),
  )
  const rubble = Array.from({ length: 42 }, (_, i) => {
    const mesh = new T.Mesh(geometry, materials[i % materials.length])
    mesh.scale.set(0.04 + (i % 5) * 0.018, 0.035 + (i % 3) * 0.023, 0.051 + (i % 7) * 0.011)
    scene.add(mesh)
    return { mesh, hit: 0.15 + (i % 11) * 0.072, lane: (i % 14) / 13 - 0.5 }
  })
  const workLight = new T.PointLight(0xff9f65, 16, 11)
  workLight.position.set(origin.x + 0.6, 1.65, origin.z + 1.9)
  scene.add(workLight)
  return (_, time) => {
    const sweep = ease(time, 0.02, 1.12)
    const lift = ease(time, 0.68, 2.17)
    machine.position.copy(rest)
    machine.position.z += 0.78 * sweep
    crane.rotation.copy(craneRest)
    crane.rotateY(-0.41 * lift)
    crane.rotateZ(-0.09 * lift)
    for (const { node, rest } of axles) {
      node.rotation.copy(rest)
      node.rotateX(-5 * time - 0.6 * time * time)
    }
    for (const [i, { mesh, hit, lane }] of rubble.entries()) {
      const t = Math.max(0, time - hit)
      const bounce = Math.max(0, t * (2.1 + (i % 5) * 0.43) - 4.8 * t * t)
      const roll = 1 - Math.exp(-3.3 * t)
      mesh.position.set(
        origin.x + 1.7 * lane + (1.1 + lane) * roll,
        0.08 + bounce,
        origin.z + 0.51 + (i % 7) * 0.11 + 0.72 * roll,
      )
      mesh.rotation.set(i * 0.53 + 11 * roll, lane + 8.5 * roll, 6 * roll)
    }
  }
}

function rotor(scene: T.Scene, lead: number): Motion {
  const wheel = part(scene, 'rotor-mobile')!
  const rest = wheel.rotation.z
  const center = wheel.getWorldPosition(new T.Vector3())
  const halo = new T.PointLight(0xff9d58, 12, 21)
  halo.position.copy(center).add(new T.Vector3(0, 0, 2.05))
  const rim = new T.DirectionalLight(0x779bd0, 2.1)
  rim.position.set(1, 4, 5)
  scene.add(halo, rim)
  const rings = [0.96, 2.42, 3.78].map((radius, i) => {
    const mesh = new T.Mesh(
      new T.TorusGeometry(radius, 0.014 + i * 0.003, 5, 96),
      new T.MeshBasicMaterial({
        color: i === 1 ? 0xffd898 : 0xff9b54,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    mesh.position.copy(center)
    mesh.position.z += 0.7 + 0.08 * i
    scene.add(mesh)
    return mesh
  })
  const sparks = Array.from({ length: 55 }, (_, i) => {
    const mesh = new T.Mesh(
      new T.BoxGeometry(0.018, 0.06 + (i % 5) * 0.033, 0.012),
      new T.MeshBasicMaterial({ color: i % 4 === 0 ? 0xffffcc : 0xff8745 }),
    )
    scene.add(mesh)
    return mesh
  })
  return (_, time) => {
    const t = lead + time
    const wake = ease(t, 0.09, 1.7)
    const surge = ease(t, 0.69, 1.16) * (1 - ease(t, 1.16, 1.54))
    const speed = 0.38 * t + 0.86 * Math.min(t, 2.4) ** 2 + 4.128 * Math.max(0, t - 2.4)
    wheel.rotation.z = rest - speed
    halo.intensity = 12 + 45 * wake + 54 * surge
    rings.forEach((ring, i) => {
      const rise = ease(t, 0.23 + i * 0.25, 0.74 + i * 0.25)
      ring.material.opacity = rise * (0.25 + 0.32 * surge + 0.08 * Math.cos(t * 11 - i))
      ring.scale.setScalar(1 + rise * 0.016 * Math.sin(t * 8 + i))
    })
    sparks.forEach((spark, i) => {
      const cycle = (i * 0.618 + t * (0.57 + (i % 3) * 0.12)) % 1
      const angle = i * 2.399 + t * 1.82 - 1.12 * cycle
      const radius = 2.15 + (i % 7) * 0.23 + 1.6 * cycle
      spark.visible = i / sparks.length < wake && cycle < 0.94
      spark.position.set(
        center.x + radius * Math.cos(angle),
        center.y + radius * Math.sin(angle),
        center.z + 0.65 + 1.7 * cycle,
      )
      spark.rotation.z = angle + 0.27
      spark.scale.y = 0.36 + 1.19 * Math.sin(cycle * Math.PI)
    })
  }
}

function restoredCity(scene: T.Scene): Motion {
  part(scene, 'contrejour-disque')!.visible = false
  scene.fog = new T.FogExp2(0x936b70, 0.038)
  const sunKey = new T.DirectionalLight(0xffcea0, 3)
  sunKey.position.set(-7, 5, -12)
  const fill = new T.DirectionalLight(0xb7d3ff, 1.45)
  fill.position.set(5, 4, 8)
  scene.add(sunKey, fill)
  const team = ['green', 'blue', 'yellow', 'red', 'orange', 'pink', 'purple'].map((color, i) => {
    const hero = part(scene, 'clean-' + color + '-armor')!
    hero.rotation.y = Math.PI + (i - 3) * 0.08
    return { reset: preserveRig(hero), head: part(hero, 'head')! }
  })
  const district = part(scene, 'quartier-industriel-en-gradins')!
  const bands = Array.from({ length: 10 }, () => new Map<T.Material, T.MeshStandardMaterial>())
  const center = new T.Vector3()
  district.traverse((node) => {
    if (!(node instanceof T.Mesh) || !(node.material instanceof T.MeshStandardMaterial)) return
    if (node.material.color.getHex() !== 0xffae56) return
    node.getWorldPosition(center)
    const band = bands[Math.min(bands.length - 1, Math.floor(Math.abs(center.x) * 0.52))]
    const base = node.material
    let lamp = band.get(base)
    if (!lamp) {
      lamp = base.clone()
      lamp.color.setHex(0x513939)
      lamp.emissive.setHex(0xffb565)
      lamp.emissiveIntensity = 0
      band.set(base, lamp)
    }
    node.material = lamp
  })
  return (_, time) => {
    team.forEach(({ reset, head }, i) => {
      const look = ease(time, i * 0.052, 0.92 + i * 0.052)
      reset()
      head.rotation.x -= 0.16 * look
      head.rotation.y += (3 - i) * 0.073 * look
    })
    bands.forEach((band, i) => {
      const wake = ease(time, 0.03 + i * 0.095, 0.2 + i * 0.095)
      for (const lamp of band.values()) lamp.emissiveIntensity = 2.8 * wake
    })
  }
}

const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P4-01': ignition,
  'P4-02': cleanup,
  'P4-03': (scene) => rotor(scene, 0),
  'P4-04': restoredCity,
  'P4-05': (scene) => rotor(scene, 56 / 24),
}

export function codaActors({ scene, id, effects }: Staging) {
  effects.push(actions[id](scene))
}

type Frame = [eye: T.Vector3Tuple, target: T.Vector3Tuple, fov: number, roll: number]
const cameras: Record<string, (p: number, t: number) => Frame> = {
  'P4-01': (p, t) => [
    [0.76 - 0.41 * p, 1.33 + 0.14 * p, 1.87 - 0.21 * p],
    [-0.24, 1.17 + 0.12 * p, 0.22],
    43 - 3 * p,
    -0.085 + 0.08 * p + 0.014 * Math.sin(t * 39) * ease(t, 0.55, 0.66) * (1 - p),
  ],
  'P4-02': (p) => [
    [2.95 - 1.86 * p, 0.55 + 1.03 * p, 6.26 - 0.39 * p],
    [-0.88, 0.93 + 0.91 * p, 0.72],
    53 - 6 * p,
    0.098 * (1 - p),
  ],
  'P4-03': (p) => [
    [2.28 - 1.79 * p, 2.5 + 1.6 * p, 10.88 - 1.57 * p],
    [0, 4.21 + 0.33 * p, 0],
    50 - 4.1 * p,
    -0.13 + 0.106 * p,
  ],
  'P4-04': (p) => [
    [2.02 - 1.59 * p, 1.17 + 1.32 * p, 4.9 + 1.18 * p],
    [-0.19, 1.27 - 0.13 * p, -3.1],
    48 - 1.4 * p,
    -0.044 * (1 - p),
  ],
  'P4-05': (p) => [
    [0.07 * (1 - p), 4.44, 11.55 + 0.61 * p],
    [0, 4.49, 0],
    48,
    0,
  ],
}

export function codaCamera({ id, camera, phase, time }: {
  id: string; camera: T.PerspectiveCamera; phase: number; time: number
}) {
  const [eye, target, fov, roll] = cameras[id](ease(phase, 0, 1), time)
  camera.position.set(...eye)
  camera.lookAt(...target)
  camera.rotateZ(roll)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export function codaTitle(ctx: CanvasRenderingContext2D, time: number) {
  const enter = ease(time, 0, 0.31)
  const { width, height } = ctx.canvas
  const scale = width / 1280 * (0.84 + 0.16 * enter)
  ctx.save()
  ctx.translate(width * 0.5, height * 0.49 + 28 * (1 - enter))
  ctx.scale(scale, scale)
  ctx.globalAlpha = enter
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.shadowColor = '#101b30'
  ctx.shadowBlur = 12
  const lines = [
    { text: "Mighty Sweepin'", y: -86, size: 59, color: '#fff2c8', outline: 9 },
    { text: 'Power Cleaners', y: 17, size: 143, color: '#ffcb68', outline: 17 },
  ]
  for (const { text, y, size, color, outline } of lines) {
    ctx.font = `italic 900 ${size}px Impact, "Arial Black", sans-serif`
    ctx.lineWidth = outline
    ctx.strokeStyle = '#182637'
    ctx.strokeText(text, 0, y, 1070)
    ctx.fillStyle = color
    ctx.fillText(text, 0, y, 1070)
  }
  ctx.restore()
}
