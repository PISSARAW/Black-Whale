import * as THREE from 'three'
import { voyageGull } from './gulls'
import type { PilotFrame } from './pilotLook'
import { seaHeight } from './water'
import film from './film.json'

const { lerp, smoothstep } = THREE.MathUtils
const vector = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const heading = vector(0, 0, 1)

function flight(points: number[][]) {
  return new THREE.CatmullRomCurve3(points.map(([x, y, z]) => vector(x, y, z)))
}

const gullPath = flight([
  [62, 3.8, 41],
  [40, 4.2, 45],
  [12, 4.4, 44],
  [-18, 8, 41],
  [-36, 12, 36],
  [-55, 17, 26],
  [-69, 18, 19],
])
const crossingPath = flight([
  [21, 8, 57],
  [17, 7, 48],
  [13, 5.4, 38],
  [8, 6, 32],
  [-1, 8, 27],
])
const riseAlongHull = flight([
  [76, 0.65, 38],
  [58, 1.65, 36],
  [38, 4.8, 33],
  [19, 10.1, 33],
  [1, 18.5, 28.5],
  [-10, 28, 23.5],
  [-16, 40, 19.5],
  [-19, 55, 22],
  [-30, 66, 32],
  [-43, 74, 45],
  [-53, 81, 52],
])

function dockCrane() {
  const root = new THREE.Group()
  const steel = new THREE.MeshStandardMaterial({ color: 0x3e4543, roughness: 0.53 })
  const paint = new THREE.MeshStandardMaterial({ color: 0xa6804c, roughness: 0.68 })
  const box = (at: [number, number, number], size: [number, number, number], material = steel) => {
    const part = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
    part.position.set(...at)
    root.add(part)
    return part
  }
  for (const x of [-76.9, -64.1]) {
    box([x, 6, 76.2], [0.85, 12, 1.15])
    for (let height = 2; height < 7; height += 0.54) {
      box([x, height, 76.81], [0.91, 0.18, 0.07], paint)
    }
  }
  box([-70.5, 11.6, 76.2], [15, 0.72, 1.2])
  box([-64.1, 6, 76.21], [2.45, 12, 1.42])
  box([-70.5, 8.6, 76.2], [14.1, 0.14, 0.3])
  return root
}

function flyingFishModel() {
  const group = new THREE.Group()
  const silver = new THREE.MeshStandardMaterial({
    color: 0xa6c9d1,
    metalness: 0.36,
    roughness: 0.28,
    emissive: 0x263e48,
  })
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), silver)
  body.scale.set(0.13, 0.12, 0.76)
  group.add(body)
  const back = body.clone()
  back.material = new THREE.MeshStandardMaterial({
    color: 0x456473,
    metalness: 0.2,
    roughness: 0.4,
  })
  back.scale.set(0.115, 0.071, 0.72)
  back.position.y = 0.067
  group.add(back)
  const finShape = new THREE.Shape()
  finShape.moveTo(0, 0.39)
  finShape.quadraticCurveTo(0.76, 0.06, 1.05, -0.61)
  finShape.quadraticCurveTo(0.48, -0.48, 0, -0.19)
  const membrane = new THREE.MeshStandardMaterial({
    color: 0x9bc6d6,
    roughness: 0.48,
    metalness: 0.22,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.86,
    emissive: 0x18333a,
  })
  const geometry = new THREE.ShapeGeometry(finShape, 12).rotateX(-Math.PI / 2)
  const fins = [-1, 1].map((sign) => {
    const mesh = new THREE.Mesh(geometry, membrane)
    mesh.scale.set(sign, 1, -1)
    group.add(mesh)
    return mesh
  })
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.043, 10, 7),
    new THREE.MeshStandardMaterial({ color: 0x10232a, roughness: 0.14 }),
  )
  eye.position.set(0.11, 0.037, 0.48)
  const other = eye.clone()
  other.position.x *= -1
  group.add(eye, other)
  return { group, fins }
}

function bubbles() {
  const group = new THREE.Group()
  const geometry = new THREE.IcosahedronGeometry(1, 1)
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 normalView;
      varying vec3 pointView;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.);
        normalView = normalMatrix * normal;
        pointView = at.xyz;
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: `
      varying vec3 normalView;
      varying vec3 pointView;
      void main() {
        vec3 n = normalize(normalView);
        float facing = max(0., dot(n, normalize(-pointView)));
        float rim = (1.-smoothstep(.15,.55,facing))*smoothstep(.015,.2,facing);
        float glint = pow(max(0.,dot(n,normalize(vec3(-.5,.65,.6)))),20.);
        gl_FragColor = vec4(.53,.81,.9, .06+.47*rim+.58*glint);
        #include <colorspace_fragment>
      }`,
  })
  const drops = Array.from({ length: 42 }, () => new THREE.Mesh(geometry, material))
  group.add(...drops)
  return { group, drops }
}

function nightHaze() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { sweep: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      varying vec2 tex;
      void main() {
        tex = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 tex;
      uniform float sweep;
      uniform float time;
      void main() {
        float bend = .08*sin(tex.x*10.+time*.43) + .035*sin(tex.x*36.-time*.72);
        float cloud = exp(-12.*abs(tex.y-.44-bend));
        float edge = smoothstep(0.,.20,tex.x)*(1.-smoothstep(.77,1.,tex.x));
        float moving = exp(-10.*abs(tex.x-sweep));
        gl_FragColor = vec4(.27,.40,.55,cloud*edge*(.24+.52*moving));
        #include <colorspace_fragment>
      }`,
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(61, 8), material)
}

type Set = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  sea: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  ship: THREE.Group
  blimp: THREE.Group
  hullLight: THREE.DirectionalLight
  liner: THREE.Group
  flock: THREE.Group
  rescue: THREE.Group
  splash: (at: THREE.Vector3, age: number) => void
  crest: (at: THREE.Vector3, age: number) => void
}

export function filmSequences(set: Set) {
  const { camera, scene, sea, ship, blimp, hullLight, liner, flock, rescue, splash, crest } = set
  const crane = dockCrane()
  const firstGull = voyageGull()
  const secondGull = voyageGull()
  const fish = flyingFishModel()
  const { group: air, drops } = bubbles()
  const haze = nightHaze()
  const objects = [crane, firstGull.root, secondGull.root, fish.group, air, haze]
  scene.add(...objects)
  const windowMaterial = (liner.getObjectByName('royal-lit-windows') as THREE.InstancedMesh)
    .material as THREE.MeshBasicMaterial
  const windowColor = windowMaterial.color.clone()
  const coldWater = new THREE.FogExp2(0x0b2533, 0.027)
  const target = new THREE.Vector3()
  const direction = new THREE.Vector3()
  const fishPosition = new THREE.Vector3()
  const focusPoint = new THREE.Vector3()

  function water(x: number, z: number) {
    const uniforms = sea.material.uniforms
    return seaHeight(x, z, {
      phase: uniforms.phase.value,
      wave: uniforms.waveScale.value,
      wake: uniforms.wakeScale.value,
    })
  }

  function place(eye: THREE.Vector3, aim: THREE.Vector3, optics: { fov: number; roll?: number }) {
    camera.position.copy(eye)
    camera.lookAt(aim)
    camera.rotateZ(optics.roll ?? 0)
    camera.fov = optics.fov
    const { width, height } = camera.view!
    camera.setViewOffset(width, height, 0, 0, width, height)
    camera.updateMatrixWorld()
  }

  function birdOn(
    gull: ReturnType<typeof voyageGull>,
    {
      at,
      tangent,
      t,
      roll,
    }: { at: THREE.Vector3; tangent: THREE.Vector3; t: number; roll: number },
  ) {
    const { root, left, right } = gull
    root.visible = true
    root.position.copy(at)
    root.quaternion.setFromUnitVectors(heading, tangent)
    root.rotateZ(roll * 0.75)
    const beat = 0.11 + 0.37 * Math.sin(t * 11) * (0.46 + 0.54 * Math.sin(t * 1.15) ** 2)
    left.rotation.z = -beat
    right.rotation.z = beat
  }

  function craneTrack({ local: t, seconds }: PilotFrame) {
    crane.visible = true
    const u = t / seconds
    blimp.position.set(lerp(-38, -23, u), lerp(34, 36, u), lerp(39, 31, u))
    blimp.rotation.set(0.025, -0.4, 0.035)
    place(vector(lerp(-81.8, -69.1, u), 6.4 + u * 0.72, 82.4), vector(lerp(-18, -4, u), 22, 0), {
      fov: 52,
    })
  }

  function gullTrack({ local: t, seconds }: PilotFrame) {
    flock.visible = false
    const u = t / seconds
    const at = gullPath.getPointAt(u)
    const along = gullPath.getTangentAt(u).normalize()
    const bank = 0.24 * Math.sin(Math.PI * smoothstep(u, 0.12, 0.85))
    birdOn(firstGull, { at, tangent: along, t, roll: bank })
    firstGull.root.scale.setScalar(0.77)
    const cross = smoothstep(t, 1.25, 3.65)
    if (cross > 0 && cross < 1) {
      birdOn(secondGull, {
        at: crossingPath.getPointAt(cross),
        tangent: crossingPath.getTangentAt(cross),
        t: t + 0.15,
        roll: -0.22,
      })
    }
    const position = at.clone().addScaledVector(along, -3.1)
    position.y += 0.43
    position.z += 0.61
    target
      .copy(at)
      .addScaledVector(along, 12)
      .lerp(vector(-24, 12, 12), 0.23)
    target.y = Math.max(at.y + 0.12, target.y)
    place(position, target, { fov: 56, roll: -bank })
  }

  function fishTrack({ local: t, seconds }: PilotFrame) {
    const landing = film.cues.fishLanding
    const launch = 0.54
    const flightTime = THREE.MathUtils.clamp((t - launch) / (landing - launch), 0, 1)
    const pathX = lerp(-72, -58, flightTime)
    const pathZ = lerp(37, 45, flightTime)
    const airborne = t >= launch && t < landing
    fish.group.visible = airborne
    fishPosition.set(pathX, water(pathX, pathZ) + 2.55 * Math.sin(Math.PI * flightTime), pathZ)
    fish.group.position.copy(fishPosition)
    direction.set(14, 2.55 * Math.PI * Math.cos(flightTime * Math.PI), 8).normalize()
    fish.group.quaternion.setFromUnitVectors(heading, direction)
    fish.fins.forEach((fin, i) => {
      fin.rotation.z = (i === 0 ? 1 : -1) * (0.23 + 0.08 * Math.sin(t * 9))
    })
    if (t >= landing) splash(fishPosition, t - landing)
    const follow = Math.min(1, t / (landing + 0.28))
    const pull = smoothstep(t, landing - 0.48, seconds)
    const x = lerp(-78, -62, follow) - 6 * pull
    const z = lerp(41, 52, follow)
    place(
      vector(x, water(x, z) + lerp(1.05, 0.46, pull), z),
      target.copy(fishPosition).lerp(vector(-22, 13, 2), 0.09 + 0.86 * pull),
      { fov: lerp(39, 51, pull), roll: 0.047 * Math.sin(t * 2.1) },
    )
    focusPoint.copy(fishPosition).lerp(vector(-45, 10, 12), pull)
  }

  function orbit({ local: t, seconds }: PilotFrame) {
    const u = t / seconds
    const advance = 1 - (1 - u) ** 1.35
    const at = riseAlongHull.getPoint(advance)
    sea.material.uniforms.waveScale.value *= 1 + 0.68 * (1 - smoothstep(u, 0.02, 0.38))
    const crestLine = water(at.x, at.z)
    at.y = Math.max(at.y + crestLine * 0.68 * (1 - smoothstep(u, 0.04, 0.35)), crestLine + 0.48)
    const deck = smoothstep(t, film.cues.orbitLift - 2.45, film.cues.orbitLift + 4)
    const look = vector(at.x - 26, lerp(5, 15, smoothstep(u, 0, 0.39)), 0)
    look.lerp(vector(3, 43.9, -1.5), deck)
    place(at, look, { fov: lerp(62, 49, deck), roll: 0.042 * Math.sin(t * 0.92) * (1 - deck) })
    if (t > 12.25 && t < 16.8) {
      const w = (t - 12.25) / 4.55
      birdOn(secondGull, {
        at: vector(lerp(29, -28, w), 54 + 4 * Math.sin(w * Math.PI), lerp(8, 35, w)),
        tangent: direction.set(-57, 0, 27).normalize(),
        t,
        roll: 0.16,
      })
    }
  }

  function bowPressure({ local: t, seconds }: PilotFrame) {
    const u = t / seconds
    const impact = t - film.cues.bowBreak
    const compression = Math.exp(-(impact * impact) / 2.45)
    ship.position.x = -3.2 * u
    ship.position.y *= 0.38
    ship.rotation.z *= 0.39
    sea.material.uniforms.shipOffset.value = ship.position.x
    sea.material.uniforms.pressure.value = 0.95 + 2.4 * compression
    crest(vector(-57.8 + ship.position.x, 1.9 + compression * 1.15, 11), impact)
    const glide = smoothstep(t, 3.8, 9.2)
    if (glide > 0 && glide < 1) {
      birdOn(secondGull, {
        at: vector(lerp(-59, -35, glide), 5 + 14 * glide, lerp(21, 40, glide)),
        tangent: direction.set(24, 14, 19).normalize(),
        t,
        roll: -0.3 * compression,
      })
    }
  }

  function nightWindow({ local: t }: PilotFrame) {
    const glint = Math.sin(Math.PI * smoothstep(t, 0.55, 5.75)) ** 1.8
    place(vector(-48 + t * 0.25, 52.3, 76), vector(3, 43.8, 0), { fov: 23 })
    windowMaterial.color.copy(windowColor).multiplyScalar(0.28 + 1.08 * glint)
    hullLight.position.set(lerp(-100, 54, t / 6), 69, 46)
    hullLight.intensity = 0.33 + 1.33 * glint
    haze.visible = true
    haze.position.set(4 + 0.85 * t, 43.7, 17)
    haze.quaternion.copy(camera.quaternion)
    haze.material.uniforms.sweep.value = t / 6
    haze.material.uniforms.time.value = t
  }

  function immersion({ local: t }: PilotFrame) {
    const podX = 27.1 + 1.46 * t
    const podZ = 53.1 + 1.68 * t
    rescue.position.set(podX, 0.32 + water(podX, podZ) * 0.61, podZ)
    rescue.rotation.set(0.11 * Math.sin(2.6 * t), -1.42, 0.13 * Math.sin(1.8 * t))
    const x = podX + lerp(3.2, -2.0, smoothstep(t, 1, 6.8))
    const z = podZ + lerp(2.3, 7.1, smoothstep(t, 1.3, 6.8))
    const height = water(x, z)
    const surface = film.cues.resurface
    const depth =
      1.48 - 5.1 * smoothstep(t, 0.07, 0.9) + 5.3 * smoothstep(t, surface - 1.34, surface + 0.76)
    const rise = smoothstep(t, 4.58, 6.2)
    const underwater = depth < -0.05
    sea.material.uniforms.submerged.value = underwater ? 1 : 0
    sea.material.transparent = underwater
    sea.material.depthWrite = !underwater
    scene.fog = underwater ? coldWater : null
    air.visible = underwater
    if (underwater) {
      drops.forEach((drop, i) => {
        const height = (t * (0.37 + i * 0.008) + i * 0.173) % 1
        const swirl = i * 2.399963 + t * 0.34
        const r = 0.3 + (i % 7) * 0.54 + height * 0.5
        drop.position.set(
          podX + Math.cos(swirl) * r,
          rescue.position.y - 4.75 + height * 4.55,
          podZ + Math.sin(swirl) * r,
        )
        drop.scale.setScalar(0.02 + (i % 5) * 0.028)
      })
    }
    place(
      vector(x, height + depth, z),
      target.copy(rescue.position).lerp(vector(2, 11, 0), 0.43 * rise),
      { fov: lerp(73, 52, rise), roll: 0.095 * Math.sin(t * 2.1) * (1 - 0.62 * rise) },
    )
  }

  function horizon({ local: t, seconds }: PilotFrame) {
    const u = t / seconds
    ship.position.x = -26 - 92 * u
    sea.material.uniforms.shipOffset.value = ship.position.x
    sea.material.uniforms.wakeAge.value = smoothstep(u, 0.1, 0.99)
    sea.material.uniforms.longWake.value = 1
    place(vector(259, 11.6, 117), vector(-49, 9.8, 0), { fov: 20 })
    const w = smoothstep(t, 0.8, 7.2)
    if (w > 0 && w < 1) {
      birdOn(secondGull, {
        at: vector(lerp(46, -135, w), 31 + 1.2 * Math.sin(9 * w), lerp(43, 16, w)),
        tangent: direction.set(-181, 0, -27).normalize(),
        t: t * 0.71,
        roll: 0.09,
      })
      secondGull.root.scale.setScalar(1.3)
    }
  }

  const tracks: Record<string, (frame: PilotFrame) => void> = {
    '358-dirigeable': craneTrack,
    '359-proue': gullTrack,
    '380-sillage': fishTrack,
    '378-houle': bowPressure,
    '394-plongee': orbit,
    '369-paquebot': nightWindow,
    '383-distance': immersion,
    '417-loin': horizon,
  }

  function reset() {
    objects.forEach((object) => {
      object.visible = false
    })
    secondGull.root.scale.setScalar(1)
    ship.position.x = 0
    sea.material.uniforms.shipOffset.value = 0
    sea.material.uniforms.pressure.value = 0
    sea.material.uniforms.wakeAge.value = 0
    sea.material.uniforms.longWake.value = 0
    sea.material.uniforms.submerged.value = 0
    sea.material.transparent = false
    sea.material.depthWrite = true
    scene.fog = null
    windowMaterial.color.copy(windowColor)
  }

  function focusDistance() {
    return Math.max(
      0.1,
      direction.copy(focusPoint).sub(camera.position).dot(camera.getWorldDirection(target)),
    )
  }

  return { reset, focusDistance, draw: (frame: PilotFrame) => tracks[frame.panel.id]?.(frame) }
}
