import * as T from 'three'
import { part, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep
const tau = Math.PI * 2
type Motion = (phase: number, time: number) => void
type Staging = { scene: T.Scene; id: string; effects: Motion[] }
type ShotCamera = { id: string; camera: T.PerspectiveCamera; phase: number; time: number }

function dusk(scene: T.Scene, colors: [string, string, string]) {
  const page = document.createElement('canvas')
  page.width = 32
  page.height = 144
  const paint = page.getContext('2d')!
  const sky = paint.createLinearGradient(0, 0, 0, 144)
  sky.addColorStop(0, colors[0])
  sky.addColorStop(0.59, colors[1])
  sky.addColorStop(1, colors[2])
  paint.fillStyle = sky
  paint.fillRect(0, 0, 32, 144)
  if (scene.background instanceof T.Texture) scene.background.dispose()
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  scene.background = map
}

function regroup(scene: T.Scene) {
  dusk(scene, ['#362356', '#b35878', '#ffbd6d'])
  const rail = part(scene, 'rambarde-avant')
  if (rail) rail.position.y -= 0.21
  const rings: T.Object3D[] = []
  scene.traverse((node) => {
    if (/^balayeuse-annulaire-suspendue/.test(node.name)) rings.push(node)
  })
  const warm = new T.PointLight(0xff9a62, 3.8, 5)
  warm.position.set(0, 1.31, 1.37)
  scene.add(warm)
  const team = ['orange', 'pink', 'purple', 'yellow', 'green'].map((id, i) => {
    const hero = part(scene, 'clean-' + id + '-armor')!
    const x = (i - 2) * 0.75
    hero.position.x = x
    hero.position.z = Math.abs(i - 2) * 0.17
    hero.rotation.y = (2 - i) * 0.32
    return {
      hero,
      x,
      restore: preserveRig(hero),
      head: part(hero, 'head')!,
      arms: [reachJoint(hero, 'arm', 'left'), reachJoint(hero, 'arm', 'right')],
    }
  })
  const target = new T.Vector3()
  const elbow = new T.Vector3()
  const radialMark = new T.Mesh(
    new T.TorusGeometry(0.79, 0.018, 7, 60),
    new T.MeshStandardMaterial({
      color: 0xffae6f,
      emissive: 0xff7f36,
      emissiveIntensity: 2,
      transparent: true,
      opacity: 0,
    }),
  )
  radialMark.rotation.x = Math.PI / 2
  radialMark.position.set(0, 1.15, 0.88)
  scene.add(radialMark)
  const rim = radialMark.material
  return (_: number, time: number) => {
    const ringIn = ease(time, 2.1, 2.53)
    const ringOut = ease(time, 2.55, 3.37)
    const rally = ease(time, 2.58, 3.43)
    for (const [i, { hero, x, restore, head, arms }] of team.entries()) {
      const enter = ease(time, i * 0.08, 0.79 + i * 0.11)
      const reach = ease(time, 1.03 + i * 0.105, 2.05 + i * 0.13)
      restore()
      hero.position.z -= (1 - enter) * (0.46 + Math.abs(i - 2) * 0.12)
      hero.position.y = Math.sin(enter * Math.PI * 2) * 0.045
      hero.rotation.x += 0.17 * reach - 0.21 * rally
      head.rotation.set(
        0.16 * reach - 0.22 * rally,
        (2 - i) * 0.14 * (1 - rally),
        0.044 * Math.sin(time * 5 + i),
      )
      for (const [j, arm] of arms.entries()) {
        const side = j === 0 ? -1 : 1
        const reachX = x * (0.72 - 0.29 * reach) + side * (0.18 + 0.08 * rally)
        target.set(reachX, 0.9 + 0.24 * reach + 0.43 * rally, 0.34 + 0.53 * reach - 0.17 * rally)
        elbow.set(x + side * 0.37, 0.87 + 0.19 * rally, 0.22)
        arm.aim(target, elbow)
      }
    }
    warm.intensity = 2.8 + 5.2 * ringIn * (1 - ringOut)
    rim.opacity = ringIn * (1 - ringOut) * 0.83
    radialMark.scale.setScalar(0.6 + 1.15 * ringOut)
    for (const [i, ring] of rings.entries()) ring.rotation.z = 0.12 * Math.sin(time * 3 + i)
  }
}

function smokeMap() {
  const page = document.createElement('canvas')
  page.width = page.height = 96
  const paint = page.getContext('2d')!
  const rgba = paint.createImageData(96, 96)
  for (let y = 0; y < 96; y++)
    for (let x = 0; x < 96; x++) {
      const u = (x - 47.5) / 48,
        v = (y - 47.5) / 48
      const radius = Math.hypot(u, v)
      const noise =
        0.68 +
        0.14 * Math.sin(u * 19 + v * 9) +
        0.12 * Math.cos(v * 17 - u * 25) +
        0.06 * Math.sin((u - v) * 39)
      rgba.data.set(
        [223, 232, 248, Math.round(230 * Math.max(0, 1 - radius) ** 1.45 * noise)],
        (y * 96 + x) * 4,
      )
    }
  paint.putImageData(rgba, 0, 0)
  return new T.CanvasTexture(page)
}

function vortexPair(scene: T.Scene) {
  dusk(scene, ['#131c44', '#304d83', '#596a9a'])
  scene.fog = new T.FogExp2(0x334574, 0.045)
  const salvage = part(scene, 'kit-ferraille-et-epaves')!
  const floor = new T.Mesh(
    new T.BoxGeometry(15, 0.16, 8),
    new T.MeshStandardMaterial({ color: 0x374963, roughness: 0.72 }),
  )
  floor.position.set(0, -0.12, 0.84)
  scene.add(floor)
  scene.traverse((node) => {
    if (node.name.startsWith('fx-smoke')) node.visible = false
  })
  salvage.position.set(0.03, 2.16, -0.37)
  const scrapRest = salvage.rotation.clone()
  const pieces = salvage.children.map((child) => ({
    child,
    rest: child.position.clone(),
    tilt: child.rotation.clone(),
  }))
  const red = part(scene, 'clean-red-armor')!
  const green = part(scene, 'clean-green-armor')!
  const heroes = [green, red].map((hero, i) => {
    const dir = i === 0 ? -1 : 1
    hero.position.set(dir * 1.76, -0.028, 0.77)
    hero.rotation.set(0.2, Math.PI - dir * 0.65, dir * 0.14, 'YXZ')
    return {
      hero,
      dir,
      pose: preserveRig(hero),
      arm: reachJoint(hero, 'arm', i === 0 ? 'right' : 'left'),
    }
  })
  const blue = new T.PointLight(0x7acce9, 8, 7)
  blue.position.set(-1.04, 1.62, -0.09)
  const redLight = new T.PointLight(0xffae9d, 7, 7)
  redLight.position.set(1.05, 1.52, -0.09)
  scene.add(blue, redLight)
  const map = smokeMap()
  const fog = Array.from({ length: 62 }, (_, i) => {
    const side = i < 31 ? -1 : 1
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color: side < 0 ? 0xc2dcf5 : 0xffdbcd,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    )
    scene.add(sprite)
    return { sprite, side, t: (i % 31) / 31 }
  })
  const grip = new T.Vector3()
  const pole = new T.Vector3()
  return (_: number, time: number) => {
    const squeeze = ease(time, 0.1, 0.9)
    salvage.position.y = 1.94 + 0.79 * squeeze
    salvage.rotation.set(
      scrapRest.x + time * 0.62,
      scrapRest.y + time * 1.91,
      scrapRest.z + 0.37 * squeeze,
    )
    for (const [i, { child, rest, tilt }] of pieces.entries()) {
      child.position.copy(rest).multiplyScalar(1 + 0.2 * squeeze)
      child.rotation.set(tilt.x + time * 0.6 + i * squeeze * 0.09, tilt.y - time * 0.72, tilt.z)
    }
    for (const { hero, dir, pose, arm } of heroes) {
      pose()
      hero.rotation.x += squeeze * 0.16
      arm.aim(
        grip.set(dir * (1.34 - 0.18 * squeeze), 1.43 + 0.22 * squeeze, 0.41),
        pole.set(dir * 1.65, 1.11, 0.48),
      )
    }
    for (const { sprite, side, t } of fog) {
      const a = t * tau + side * time * 3.1
      const r = 0.7 + 0.44 * ease(time, 0.02, 0.78) + 0.17 * Math.sin(a * 3 + time * 7)
      sprite.position.set(
        side * (1.2 - 0.17 * squeeze) + Math.cos(a) * r,
        2.12 + 0.27 * squeeze + Math.sin(a) * r * 0.9,
        -0.35 + Math.sin(a) * 0.56 + 0.09 * Math.cos(23 * t),
      )
      sprite.scale.setScalar(0.57 + 0.25 * (0.5 + 0.5 * Math.sin(6 * a)) + 0.16 * squeeze)
      sprite.material.opacity = (0.47 + 0.27 * Math.sin(a * 0.5) ** 2) * (0.55 + 0.45 * squeeze)
    }
    redLight.intensity = 2.6 + 7.7 * squeeze
    blue.intensity = 2.7 + 8.8 * squeeze
  }
}

function orangeLight(scene: T.Scene) {
  dusk(scene, ['#0d1629', '#243654', '#364361'])
  const orange = part(scene, 'clean-orange-armor')!
  const projector = part(scene, 'projecteur-industriel')!
  const axis = part(projector, 'orientation-projecteur')!
  const lens = part(projector, 'optique')
  orange.position.set(0.21, 0.02, 0.2)
  orange.rotation.y = -0.33
  projector.position.set(-0.83, 0.08, -0.24)
  const rest = preserveRig(orange)
  const head = part(orange, 'head')!
  const spot = new T.SpotLight(0xffdbac, 0, 9, 0.48, 0.76, 1.2)
  const edge = new T.PointLight(0x6ab8ff, 3.4, 4)
  edge.position.set(0.89, 1.57, 0.14)
  scene.add(spot, spot.target, edge)
  const bloom = new T.Sprite(
    new T.SpriteMaterial({
      map: smokeMap(),
      color: 0xffd5a5,
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(bloom)
  const beamDirection = new T.Vector3()
  const center = new T.Vector3()
  return (_: number, time: number) => {
    const wake = ease(time, 0.06, 0.36)
    const look = ease(time, 0.34, 0.94)
    rest()
    head.rotation.set(-0.19 - 0.11 * look, -0.13 + 0.48 * look, 0.09 - 0.11 * look)
    axis.rotation.y = 0.88 + look * 0.19
    axis.rotation.x = -0.21 * look
    if (lens) lens.getWorldPosition(center)
    spot.position.copy(center)
    spot.target.position.set(0.35, 1.5 + 0.32 * look, 0.59)
    spot.intensity = 7 + 33 * wake
    beamDirection.copy(spot.target.position).sub(center).normalize()
    bloom.position.copy(center).addScaledVector(beamDirection, 0.15)
    bloom.scale.setScalar(1.33 + 0.65 * wake)
    bloom.material.opacity = 0.19 + 0.35 * wake
  }
}

function sunrise(scene: T.Scene) {
  dusk(scene, ['#4a376b', '#d77370', '#ffd59b'])
  scene.fog = new T.FogExp2(0x9b6b78, 0.035)
  const disc = part(scene, 'contrejour-disque')
  if (disc instanceof T.Mesh) {
    disc.position.y += 0.68
    disc.material = new T.MeshBasicMaterial({ color: 0xffdb9c })
  }
  const city = part(scene, 'quartier-industriel-en-gradins')
  if (city) city.position.y -= 0.55
  const morning = new T.DirectionalLight(0xffd9a8, 2.1)
  morning.position.set(-0.55, 2.82, -3.9)
  scene.add(morning)
  const kicker = new T.PointLight(0x8dbbff, 7, 10)
  kicker.position.set(0.92, 1.56, 2.7)
  scene.add(kicker)
  const cast = ['green', 'blue', 'yellow', 'red', 'orange', 'pink', 'purple'].map((id, i) => {
    const actor = part(scene, 'clean-' + id + '-armor')!
    return { actor, i, rest: preserveRig(actor), head: part(actor, 'head')! }
  })
  return (_: number, time: number) => {
    const ready = ease(time, 0.12, 1.65)
    const morningUp = ease(time, 0.14, 2.46)
    for (const { actor, i, rest, head } of cast) {
      rest()
      actor.rotation.z = (i - 3) * 0.008 * (1 - ready)
      head.rotation.x = -0.075 * ready + Math.sin(time * 2.7 + i) * 0.027
      head.rotation.y += (i - 3) * 0.044 * (1 - ready)
    }
    morning.intensity = 1.6 + 1.42 * morningUp
    kicker.intensity = 5.4 + morningUp * 2.1
  }
}

const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P2-08': regroup,
  'P3-08': vortexPair,
  'P3-06': orangeLight,
  'P3-09': sunrise,
}

export function finaleActors({ scene, id, effects }: Staging) {
  const stage = actions[id]
  if (stage) effects.push(stage(scene))
}

export function finaleCamera({ id, camera, phase, time }: ShotCamera) {
  camera.clearViewOffset()
  if (id === 'P2-08') {
    const approach = ease(time, 0, 1.55)
    const lift = ease(time, 2.02, 3.65)
    const hands = ease(time, 1.23, 2.45) * (1 - ease(time, 2.75, 4.03))
    camera.position.set(
      -1.52 + 1.14 * approach + 0.66 * lift,
      0.39 + 0.36 * approach - 0.21 * lift + 0.23 * hands,
      3.31 + 0.46 * approach + 0.07 * lift - 0.72 * hands,
    )
    camera.lookAt(0.15 - 0.15 * approach, 1.14 + 0.23 * lift, 0.08)
    camera.rotateZ(0.12 - 0.13 * approach + 0.062 * lift)
    camera.fov = 46 - 3 * approach + 5 * lift
  } else if (id === 'P3-08') {
    camera.position.set(0.57 - 1.11 * phase, 0.79 + 0.23 * phase, 4.87 - 0.46 * phase)
    camera.lookAt(0.03, 1.95 + phase * 0.28, 0.08)
    camera.rotateZ(-0.07 + 0.15 * phase)
    camera.fov = 48
  } else if (id === 'P3-06') {
    const glance = ease(time, 0, 1.04)
    camera.position.set(0.7 - 0.34 * glance, 1.66 + 0.06 * glance, 1.64 - 0.42 * glance)
    camera.lookAt(0.18, 1.89, 0.18)
    camera.rotateZ(-0.083 + 0.083 * glance)
    camera.fov = 38
  } else if (id === 'P3-09') {
    const reveal = ease(phase, 0, 1)
    camera.position.set(0.55 - 0.57 * reveal, 0.63 + 0.16 * reveal, 5.02 - 0.46 * reveal)
    camera.lookAt(0, 1.1 + 0.12 * reveal, -0.22)
    camera.rotateZ(0.06 * (1 - reveal))
    camera.fov = 45 - 1.4 * reveal
  }
  camera.updateProjectionMatrix()
}
