import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { theShip } from '$lib/tour/blueprint'
import { ApartmentSurface } from '$lib/tour/apartmentDetailSurface'
import { BanquetDetailBuilder } from '$lib/tour/banquetDetailBuilder'
import { dressPrinceBedroomBed } from '$lib/tour/princeBedroomBed'
import { actor, box, receiveLight } from '../succession-opening/stage'
import { cast, ease, framed, metal, oval } from '../succession-opening/onirique/sets'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { lamp, reach, stroll } from './acting'

const wobleBedroom = 'tier-1-royal-residential-sector-room-1014-bedroom'
const latchHeight = 1.12
const lockX = 1.14
const doorX = 1.48

function bedModel() {
  const bed = theShip().structures.find(({ id }) => id === `${wobleBedroom}-bed-01`)!
  const model = new BanquetDetailBuilder(T)
  dressPrinceBedroomBed(
    new ApartmentSurface(model, { ...bed, at: [-1.6, 2.22], size: [1.32, 2.47], rotation: -90 }, 0),
  )
  const group = model.finish('visit-1014-bed')
  receiveLight(group)
  return group
}

function architecture(scene: T.Scene) {
  scene.add(
    box([8.2, 0.14, 5.2], [0, -0.075, 2.6], 0x3c2b28),
    box([18.8, 0.14, 2.88], [-5.7, -0.075, -1.44], 0x273c4d),
    box([18.7, 3.25, 0.15], [-5.7, 1.61, -2.87], 0x283949),
    box([4.7, 3.25, 0.15], [-1.62, 1.62, 0], 0x453126),
    box([2.6, 3.25, 0.15], [3.49, 1.62, 0], 0x493227),
    box([8.2, 3.25, 0.14], [0, 1.62, 5.2], 0x422c24),
    box([0.15, 3.25, 5.2], [-4.02, 1.62, 2.6], 0x563a2b),
    box([0.15, 3.25, 5.2], [4.02, 1.62, 2.6], 0x4b3428),
  )
  for (let x = -14; x < 3; x += 2.06) {
    scene.add(
      box([0.12, 3.14, 0.17], [x, 1.57, -2.74], 0x435569),
      box([0.9, 0.035, 0.23], [x + 0.58, 2.74, -1.64], 0x638497),
      box([0.75, 0.016, 0.14], [x + 0.58, 2.715, -1.64], 0xffffff),
    )
    const wash = new T.PointLight(0xa6c8ef, 5.1, 7, 1.68)
    wash.position.set(x + 0.58, 2.6, -1.5)
    scene.add(wash)
  }
  for (let x = -3.8; x < 4; x += 0.66) {
    if (x < 0.73 || x > 2.22) scene.add(box([0.036, 3, 0.05], [x, 1.49, 0.098], 0x75513a))
    for (const z of [1.1, 2.2, 3.3, 4.4])
      scene.add(box([0.029, 0.003, 1.02], [x, -0.002, z], 0x493327))
  }
}

function doorMechanism(scene: T.Scene) {
  const door = new T.Group()
  door.position.x = doorX
  door.add(
    box([1.51, 2.51, 0.155], [0, 1.278, 0], 0x303743),
    box([1.67, 0.16, 0.26], [0, 2.61, 0], 0x596170),
  )
  for (const side of [-1, 1]) {
    door.add(
      box([0.13, 2.65, 0.25], [0.79 * side, 1.325, 0], 0x5d5a5a),
      box([1.42, 0.021, 0.015], [0, 0.13, side * 0.086], 0x776a60),
      box([1.42, 0.018, 0.015], [0, 2.37, side * 0.086], 0x6a6d72),
    )
    // A single spindle carries both levers. The roses stay bolted to the leaf.
    door.add(box([0.13, 0.192, 0.022], [lockX - doorX + 0.155, latchHeight, side * 0.09], 0x766c61))
  }
  const spindle = new T.Group()
  spindle.position.set(lockX - doorX + 0.155, latchHeight, 0)
  const steel = metal(0xb2a28f, 0.72)
  for (const side of [-1, 1]) {
    spindle.add(oval([0, 0, side * 0.115], [0.052, 0.049, 0.064], steel))
    const lever = new T.Mesh(new RoundedBoxGeometry(0.218, 0.035, 0.041, 3, 0.014), steel)
    lever.position.set(-0.098, 0, side * 0.171)
    spindle.add(lever)
  }
  door.add(spindle)
  scene.add(door)
  const grip = (side: number) =>
    spindle.localToWorld(new T.Vector3(-0.168, side > 0 ? -0.021 : 0.027, side * 0.181))
  return { spindle, grip }
}

function floorLight(scene: T.Scene) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { sweep: { value: 0 }, steady: { value: 0 }, cue: { value: 0 } },
    vertexShader: `
      varying vec2 floorUV;
      void main() {
        floorUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 floorUV;
      uniform float sweep;
      uniform float steady;
      uniform float cue;
      void main() {
        float shadow=1.-.88*steady*(1.-smoothstep(.049,.11,abs(floorUV.x-.27)));
        float pass=1.-.78*cue*(1.-smoothstep(.04,.087,abs(floorUV.x-sweep)));
        float light=pow(floorUV.y,3.8)*shadow*pass;
        gl_FragColor=vec4(.35,.52,.71,.83*light);
      }`,
  })
  const strip = new T.Mesh(new T.PlaneGeometry(1.46, 0.56).rotateX(-Math.PI / 2), material)
  strip.position.set(doorX, 0.001, 0.355)
  scene.add(strip, box([1.47, 0.014, 0.06], [doorX, 0.002, 0.075], 0x596b83))
  return material.uniforms
}

function bedding(scene: T.Scene) {
  const rest = new T.Vector3(-2.12, 0.725, 2.29)
  const woble = actor(scene, { id: 'prince-woble', position: [0, 0, 0], pose: 'held' })
  receiveLight(woble.root)
  woble.root.rotation.set(0.03, -0.39, 0.43)
  woble.update(0)
  const offset = woble.head.getWorldPosition(new T.Vector3()).sub(woble.root.position)
  scene.add(oval([-2.08, 0.622, 2.27], [0.29, 0.08, 0.29], metal(0xbeb19c, 0)))
  const fabric = new T.PlaneGeometry(0.59, 0.5, 23, 16).rotateX(-Math.PI / 2)
  const positions = fabric.getAttribute('position')
  const basis = new Float32Array(positions.array)
  const blanket = new T.Mesh(
    fabric,
    new T.MeshStandardMaterial({ color: 0xd4c09c, roughness: 1, side: T.DoubleSide }),
  )
  blanket.position.set(-1.64, 0.65, 2.24)
  scene.add(blanket)
  return (time: number, tuck: number) => {
    const breath = Math.sin(time * 3.1)
    woble.update(time * 0.24)
    woble.root.position.copy(rest).sub(offset).y += 0.012 * breath
    for (let i = 0; i < positions.count; i++) {
      const x = basis[i * 3]
      const z = basis[i * 3 + 2]
      const fold = Math.exp(-((x + 0.29 - tuck * 0.08) ** 2 * 180 + (z - 0.14) ** 2 * 40))
      const hem = Math.cos(z * 41 - x * 14) * 0.011
      const drape = Math.exp(-((z + 0.015) ** 2 * 32)) * (0.105 + 0.009 * breath)
      positions.setXYZ(i, x - 0.1 * tuck, hem + drape + 0.095 * fold * tuck, z)
    }
    positions.needsUpdate = true
    fabric.computeVertexNormals()
    return new T.Vector3(-1.94 - 0.073 * tuck, 0.683 + 0.099 * tuck, 2.38)
  }
}

function suite() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x151b26)
  scene.fog = new T.FogExp2(0x18202d, 0.049)
  scene.add(new T.HemisphereLight(0xdac6be, 0x554458, 0.83), bedModel())
  architecture(scene)
  scene.add(box([0.53, 0.65, 0.54], [-2.92, 0.325, 2.24], 0x503329))
  lamp(scene, [-2.91, 1.0, 2.24], { hue: 0xffc28b, power: 5.9 })
  const warm = new T.PointLight(0xffbc8b, 8.2, 9, 1.52)
  warm.position.set(-1.47, 2.42, 3.44)
  const cool = new T.PointLight(0xb0cbf6, 5.7, 7, 1.6)
  cool.position.set(1.55, 1.94, -1.46)
  const doorSide = new T.PointLight(0xffc899, 3.5, 6, 1.6)
  doorSide.position.set(0.53, 2.1, 0.96)
  scene.add(warm, cool, doorSide)
  const lock = doorMechanism(scene)
  const streak = floorLight(scene)
  const moveBlanket = bedding(scene)
  const oito = cast(scene, 'queen-oito', { at: [-1.45, 0, 2.97], yaw: -2.64, room: wobleBedroom })
  const kurapika = cast(scene, 'kurapika', {
    at: [1.62, 0, -0.61],
    yaw: -0.7,
    room: 'veille-coursive',
  })
  const watch = [-1, 1].map((side) =>
    cast(scene, side < 0 ? 'bill' : 'royal-army-soldier', {
      at: [0, 0, -1.6],
      yaw: -Math.PI / 2,
      guard: side > 0,
    }),
  )

  function bedAct(t: number, beat: 'first' | 'hold' | 'last') {
    oito.root.position.set(-1.66, 0.03, 2.98)
    oito.root.rotation.y = -2.55
    const focus = beat === 'hold' ? ease(t, 1.0, 2.15) : 0
    const rising = beat === 'hold' ? ease(t, 4.6, 6.95) : 0
    const pull =
      beat === 'hold' ? 0.33 * (1 - focus) : ease(t, 0.42, 2.75) * (1 - ease(t, 2.94, 5.72))
    const fold = moveBlanket(t, pull)
    oito.root.position.x += 0.51 * rising
    oito.root.position.z -= 0.54 * rising
    oito.play(t * 0.54, 'idle', (rig) => {
      rig.figure.position.y -= 0.42 * (1 - rising)
      rig.figure.rotation.x += 0.11 * (1 - rising)
      rig.head.rotation.x += 0.29 * (1 - focus)
      rig.head.rotation.y -= 0.89 * focus
      for (let i = 0; i < 2; i++) {
        rig.legs[i].rotation.x = -1.23 * (1 - rising)
        rig.knees[i].rotation.x = 1.43 * (1 - rising)
      }
    })
    oito.face(t, { eye: 0.59 + 0.33 * focus, brow: 0.06 + 0.13 * focus, mouthPress: 0.13 })
    reach(oito, 1, {
      point: fold,
      direction: new T.Vector3(-0.15, -0.49, -0.7),
      weight: (1 - rising) * (0.56 + 0.44 * pull),
    })
  }

  function latchAct(t: number) {
    const down = ease(t, 0.08, 0.46)
    const up = ease(t, 0.84, 1.17)
    const withdraw = ease(t, 1.16, 2.18)
    lock.spindle.rotation.z = 0.17 * down - 0.17 * up
    const approach = ease(t, -3.8, -1.16)
    oito.root.position.set(0.94 - 0.91 * (1 - approach), 0, 0.51 + 0.96 * (1 - approach))
    oito.root.rotation.y = 2.88
    oito.play(Math.max(0, t + 5), approach < 0.99 ? 'walk' : 'idle')
    oito.rig.head.rotation.x += 0.22
    kurapika.root.position.set(0.83 - 0.3 * withdraw, 0, -0.45 - 0.29 * withdraw)
    kurapika.root.rotation.y = 0.56 + 1.61 * withdraw
    kurapika.play(Math.max(0, t), 'idle', (rig) => {
      rig.head.rotation.x += 0.24 * (1 - withdraw)
      rig.head.rotation.y -= 0.46 * withdraw
    })
    kurapika.face(t, { eye: 0.63, brow: -0.16, mouthPress: 0.15 })
    reach(oito, 0, {
      point: lock.grip(1),
      direction: new T.Vector3(-0.06, 0.33, -0.86),
      weight: ease(t, -0.57, 0.48),
      pose: 'point',
    })
    reach(kurapika, 1, {
      point: lock.grip(-1),
      direction: new T.Vector3(0.16, -0.36, 0.86),
      weight: 1 - withdraw,
      pose: 'book',
    })
  }

  function passage(t: number) {
    watch.forEach((guard, index) =>
      stroll(guard, t + 0.62 * index, {
        a: [2.36 + index * 0.35, 0, -1.72 - index * 0.27],
        b: [-9.2, 0, -1.72 - index * 0.27],
        leave: 8.2,
      }),
    )
    const yield_ = ease(t, 0.12, 0.94) * (1 - ease(t, 1.11, 2.56))
    kurapika.root.position.set(0.82, 0, -0.4 - 0.15 * yield_)
    kurapika.root.rotation.y = -2.18 + 0.23 * yield_
    kurapika.play(t * 0.71, 'idle', (rig) => {
      rig.torso.rotation.z += 0.09 * yield_
      rig.head.rotation.y -= 0.47 * ease(t, 0.5, 1.6)
    })
  }

  return { scene, oito, kurapika, watch, bedAct, latchAct, passage, streak, moveBlanket }
}

const fixed = (at: Point, aim: Point, lens: number) => ({ marks: [at, at], aims: [aim, aim], lens })
const chamber = fixed([-3.48, 1.33, 4.2], [-0.77, 0.96, 1.6], 45)

export function passageShots() {
  const s = suite()
  function reset() {
    s.oito.root.visible = true
    s.kurapika.root.visible = false
    s.watch.forEach(({ root }) => {
      root.visible = false
    })
    s.streak.steady.value = 0
    s.streak.cue.value = 0
    s.moveBlanket(0, 0)
  }
  function bedroom(t: number, beat: 'first' | 'hold' | 'last') {
    reset()
    s.bedAct(t, beat)
    if (beat === 'hold') {
      s.streak.sweep.value = 0.89 - 0.51 * ease(t, 0.24, 2.55)
      s.streak.cue.value = ease(t, 0.21, 0.86)
    }
  }
  function latch(t: number, outside: boolean) {
    reset()
    s.kurapika.root.visible = true
    s.latchAct(outside ? t + 2 / 24 : t - 188 / 24)
  }
  function relief(t: number) {
    reset()
    s.oito.root.visible = false
    s.kurapika.root.visible = true
    s.watch.forEach(({ root }) => {
      root.visible = true
    })
    s.passage(t)
  }

  return {
    tuck: framed(
      s.scene,
      {
        marks: [
          [-2.64, 1.16, 3.6],
          [-2.55, 1.13, 3.44],
          [-2.56, 1.11, 3.37],
        ],
        aims: [
          [-1.99, 0.77, 2.3],
          [-2.0, 0.78, 2.26],
          [-2.03, 0.79, 2.25],
        ],
        lens: 25,
      },
      (t) => bedroom(t, 'first'),
    ),
    bedside: framed(s.scene, chamber, (t) => bedroom(t + 6, 'first')),
    notice: framed(
      s.scene,
      {
        marks: [chamber.marks[0], [-3.14, 1.38, 4.01], [-2.68, 1.42, 3.78]],
        aims: [chamber.aims[0], [-0.39, 0.96, 1.44], [0.04, 1.06, 1.02]],
        lens: 42,
      },
      (t) => bedroom(t, 'hold'),
    ),
    inside: framed(
      s.scene,
      {
        marks: [
          [0.08, 1.45, 1.44],
          [0.37, 1.33, 1.23],
          [1.42, 1.03, 0.88],
        ],
        aims: [
          [1.12, 1.24, 0.26],
          [1.1, 1.16, 0.21],
          [1.17, 1.12, 0.16],
        ],
        lens: 32,
        follow(mark, p) {
          mark.at.lerp(new T.Vector3(1.42, 1.03, 0.88), ease(p, 0.5, 0.76))
          mark.aim.lerp(new T.Vector3(1.17, 1.12, 0.16), ease(p, 0.5, 0.76))
          return mark
        },
      },
      (t) => latch(t, false),
    ),
    outside: framed(
      s.scene,
      {
        marks: [
          [1.21, 1.33, -1.08],
          [1.2, 1.4, -1.11],
          [1.34, 1.63, -1.49],
        ],
        aims: [
          [1.13, 1.22, -0.17],
          [0.99, 1.42, -0.46],
          [0.63, 1.52, -0.72],
        ],
        lens: 36,
        follow(mark, progress) {
          const face = s.kurapika.rig.head.getWorldPosition(new T.Vector3())
          face.y -= 0.09
          mark.aim.lerp(face, ease(progress, 0.27, 0.91))
          return mark
        },
      },
      (t) => latch(t, true),
    ),
    patrol: framed(
      s.scene,
      {
        marks: [
          [2.24, 1.48, -1.83],
          [2.12, 1.5, -1.93],
          [2.02, 1.51, -1.91],
        ],
        aims: [
          [0.42, 1.27, -0.68],
          [0.46, 1.34, -0.73],
          [0.45, 1.4, -0.62],
        ],
        lens: 42,
      },
      relief,
    ),
    finishTuck: framed(
      s.scene,
      {
        marks: [
          [-2.72, 1.3, 3.52],
          [-2.67, 1.24, 3.41],
        ],
        aims: [
          [-1.91, 0.84, 2.37],
          [-1.96, 0.81, 2.31],
        ],
        lens: 32,
      },
      (t) => bedroom(t + 0.55, 'last'),
    ),
    shoes: framed(s.scene, fixed([2.5, 0.2, -1.51], [0.73, 0.14, -0.39], 38), (t) =>
      relief(t + 4.45),
    ),
    threshold: framed(s.scene, fixed([1.51, 0.085, 1.11], [1.48, 0.15, 0.031], 36), (t) => {
      reset()
      s.oito.root.visible = false
      s.streak.cue.value = 1 - ease(t, 0.57, 1.77)
      s.streak.steady.value = 1
      s.streak.sweep.value = 0.84 - 0.74 * ease(t, 0, 1.68)
    }),
  }
}
