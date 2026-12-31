import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { cleanRangers } from './cast/cleanRangers'

const { smoothstep } = THREE.MathUtils

function makeStage(scene: THREE.Scene) {
  const colors = [0x597cad, 0x5279a9, 0x645b98, 0x415888]
  for (let i = 0; i < 10; i++) {
    const radius = 3.2 + ((i * 3) % 4) * 0.5
    const stripe = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 3, 0, 0.23 + (i % 3) * 0.047),
      new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide }),
    )
    stripe.position.set(0, 1.08, -2.35 + i * 0.009)
    stripe.rotation.z = (i / 10) * Math.PI * 2
    scene.add(stripe)
  }
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x665b81, roughness: 0.87 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.z = 100
  scene.add(floor)
}

function bootShadows(scene: THREE.Scene) {
  const geometry = new THREE.CircleGeometry(1, 24)
  const material = new THREE.MeshBasicMaterial({
    color: 0x231734,
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
  })
  return [-0.74, 0, 0.76].map((x) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, 0.004, 0.06)
    mesh.scale.set(0.35, 0.24, 1)
    mesh.rotation.x = -Math.PI / 2
    scene.add(mesh)
    return mesh
  })
}

let sourceReel: {
  image: HTMLImageElement
  pixels: CanvasRenderingContext2D
  texture: THREE.CanvasTexture
  lastFrame: number
} | null = null

export async function loadCleanersReel(source: string) {
  const image = new Image()
  image.src = source
  await image.decode()
  const tile = document.createElement('canvas')
  tile.width = image.naturalWidth / 12
  tile.height = tile.width === 240 ? 180 : (tile.width * 9) / 16
  const pixels = tile.getContext('2d')!
  const texture = new THREE.CanvasTexture(tile)
  texture.colorSpace = THREE.SRGBColorSpace
  sourceReel = { image, pixels, texture, lastFrame: -1 }
}

function monitorMaterial(feed: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: { feed: { value: feed }, seconds: { value: 0 }, tracking: { value: 1 } },
    vertexShader: `
      varying vec2 uvScreen;
      void main() {
        uvScreen = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 uvScreen;
      uniform sampler2D feed;
      uniform float seconds;
      uniform float tracking;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      void main() {
        vec2 uv = uvScreen;
        float tear = sin(uv.y * 41.0 + seconds * 56.0);
        uv.x += tear * (.0025 + tracking * .022);
        vec3 tape = texture2D(feed, clamp(uv, 0., 1.)).rgb;
        tape.r = texture2D(feed, clamp(uv + vec2(.0031, 0.), 0., 1.)).r;
        float scan = .87 + .13 * sin(uvScreen.y * 522. + seconds * 19.);
        float snow = hash(floor(vec2(uvScreen.x * 241., uvScreen.y * 172. + seconds * 207.)));
        float band = .38 * exp(-pow(sin(uvScreen.y * 3.1416 - seconds * 9.) * 10., 2.));
        vec3 signal = tape * scan + (snow - .39) * (.034 + tracking * .25);
        float edge = 1. - .27 * pow(length((uvScreen - .5) * 1.2), 1.3);
        gl_FragColor = vec4(max(vec3(.016), mix(signal, vec3(snow * .29 + band), tracking * .78)) * edge, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

function makeTokyoland(scene: THREE.Scene) {
  const town = new THREE.Group()
  const buildings = [0x423753, 0x594666, 0x3b405a, 0x705272]
  for (let index = 0; index < 17; index++) {
    const height = 0.52 + ((index * 7) % 13) * 0.157
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(0.61, height, 0.35),
      new THREE.MeshBasicMaterial({ color: buildings[index % buildings.length] }),
    )
    tower.position.set((index - 8) * 0.58, height / 2, -2.05 - (index % 2) * 0.12)
    town.add(tower)
  }
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 100
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#dbbd97'
  ink.font = 'bold 55px sans-serif'
  ink.textAlign = 'center'
  ink.fillText('TOKYOLAND', 256, 71)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.43, 0.28),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
  )
  sign.position.set(-1.15, 2.26, -1.75)
  town.add(sign)
  town.visible = false
  scene.add(town)
  return town
}

export function prepareRangerBroadcast(screen: THREE.Mesh, premiere = false) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x293d68)
  makeStage(scene)
  const shadows = bootShadows(scene)
  const actors = ['clean-red', 'clean-pink', 'clean-purple'].map((id) => {
    const actor = buildSupporting(cleanRangers.find((entry) => entry.id === id)!)
    scene.add(actor.model.root)
    return actor
  })
  const guests = (premiere ? ['orange', 'green', 'blue', 'yellow', 'grafino'] : []).map((id) => {
    const actor = buildSupporting(cleanRangers.find((entry) => entry.id === `clean-${id}`)!)
    actor.model.root.visible = false
    scene.add(actor.model.root)
    return actor
  })
  const town = premiere ? makeTokyoland(scene) : null
  const key = new THREE.DirectionalLight(0xffebdc, 2.7)
  const rim = new THREE.DirectionalLight(0xdac6ff, 2)
  key.position.set(2.6, 4, 3.1)
  rim.position.set(-2.2, 2.1, -3.1)
  scene.add(key, rim, new THREE.HemisphereLight(0xe4e9ff, 0x4e2d59, 2.0))
  const camera = new THREE.PerspectiveCamera(33, 4 / 3, 0.05, 100)
  const target = new THREE.WebGLRenderTarget(544, 408, { depthBuffer: true })
  const material = monitorMaterial(target.texture)
  screen.material = material
  return { scene, actors, guests, town, shadows, camera, target, material }
}
type Broadcast = ReturnType<typeof prepareRangerBroadcast>

function pose(actor: CastModel, t: number, index: number) {
  const { model } = actor
  const side = index === 0 ? -1 : 1
  const action = smoothstep(t - index * 0.09, 0.57, 1.1)
  const call = smoothstep(t, 6.93, 7.5) * (1 - smoothstep(t, 9.2, 9.78))
  const charge = action + (index === 1 ? 0.62 * call : 0)
  model.root.position.set(
    index === 1 ? -0.02 : side * (0.62 + 0.15 * action),
    0,
    index === 1 ? 0.32 : -0.16,
  )
  model.root.rotation.y = side * (index === 1 ? 0.2 - 0.51 * call : -0.38 + 0.16 * action)
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.07 + 0.12 * charge
      rig.torso.rotation.y += side * (0.16 + 0.2 * charge) + (index === 1 ? 0.51 * call : 0)
      rig.legs[0].rotation.x -= 0.24 + 0.22 * action
      rig.legs[1].rotation.x += 0.13 + 0.18 * action
      rig.knees[0].rotation.x += 0.34 + 0.19 * action
      rig.knees[1].rotation.x += 0.14
      rig.arms[0].rotation.set(-0.19 - 1.19 * charge, -0.24, -0.43 - 0.18 * action)
      rig.arms[1].rotation.set(-0.7 - 0.46 * action, 0.1, 0.28 + 0.27 * action)
      rig.arms[1].rotation.x -= index === 1 ? 0.51 * call : 0.18 * call
      model.joints.elbows[0].rotation.x = -1.32 + 0.95 * action - (index === 1 ? 1.22 * call : 0)
      model.joints.elbows[1].rotation.x = -0.81 - 0.39 * action
      rig.head.rotation.y -= side * 0.27
      rig.head.rotation.x += 0.09 - 0.18 * charge
    },
  })
  settleOn(model.root, model.joints.feet)
}

function broadcastCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 1.23) {
    camera.position.set(-0.64 + 0.25 * t, 0.85 + 0.22 * t, 3.62 - 0.24 * t)
    camera.lookAt(0, 1.04, 0)
    camera.fov = 34
  } else if (t >= 7.2 && t < 8.43) {
    const strike = smoothstep(t, 7.2, 8.43)
    camera.position.set(-0.56 + 0.37 * strike, 1.24 + 0.125 * strike, 1.85 - 0.11 * strike)
    camera.lookAt(-0.015, 1.47, 0.24)
    camera.fov = 34
  } else {
    const arc = smoothstep(t, 1.23, 8.05)
    camera.position.set(0.72 - 0.93 * arc, 1.16 + 0.08 * arc, 2.25 - 0.34 * arc)
    camera.lookAt(-0.03, 1.33 + 0.07 * arc, 0.24)
    camera.fov = 36 - 3 * arc
  }
  camera.updateProjectionMatrix()
}

function playReel(
  stage: Broadcast,
  frame: number,
  { seconds, tracking }: { seconds: number; tracking: number },
) {
  if (!sourceReel) return false
  const { image, pixels, texture } = sourceReel
  const { width, height } = pixels.canvas
  frame = THREE.MathUtils.clamp(frame, 0, 12 * (image.height / height) - 1)
  if (frame !== sourceReel.lastFrame) {
    pixels.drawImage(
      image,
      (frame % 12) * width,
      Math.floor(frame / 12) * height,
      width,
      height,
      0,
      0,
      width,
      height,
    )
    texture.needsUpdate = true
    sourceReel.lastFrame = frame
  }
  stage.material.uniforms.feed.value = texture
  stage.material.uniforms.seconds.value = seconds
  stage.material.uniforms.tracking.value = tracking
  return true
}

export function updateRangerBroadcast(stage: Broadcast, renderer: THREE.WebGLRenderer, t: number) {
  if (
    playReel(stage, Math.floor((t - 0.42) * 24), {
      seconds: t,
      tracking: 0.82 * (1 - smoothstep(t, 0.42, 0.96)),
    })
  )
    return
  // The cheap VHS stutter belongs to the signal. The room still renders at 24 fps.
  const playing = Math.floor(t * 12) / 12
  stage.actors.forEach((actor, index) => {
    pose(actor, playing, index)
    const at = actor.model.root.position
    stage.shadows[index].position.set(at.x, 0.004, at.z - 0.025)
  })
  broadcastCamera(stage.camera, playing)
  stage.material.uniforms.seconds.value = t
  stage.material.uniforms.tracking.value =
    1 - smoothstep(t, 0.42, 0.97) + 0.81 * Math.exp(-(((t - 4.56) / 0.31) ** 2))
  const previous = renderer.getRenderTarget()
  renderer.setRenderTarget(stage.target)
  renderer.render(stage.scene, stage.camera)
  renderer.setRenderTarget(previous)
}

function argumentPose(stage: Broadcast, seconds: number) {
  const protest = smoothstep(seconds, 6.27, 6.98) * (1 - smoothstep(seconds, 7.94, 8.44))
  const retort = smoothstep(seconds, 8.13, 8.71) * (1 - smoothstep(seconds, 12.91, 13.55))
  const recoil = smoothstep(seconds, 9.3, 10.02) * (1 - smoothstep(seconds, 11.81, 13.36))
  const [red, pink, purple] = stage.actors
  red.rig.torso.rotation.y += 0.35 * retort - 0.3 * protest
  red.rig.head.rotation.y += 0.57 * retort - 0.44 * protest
  red.rig.arms[0].rotation.x += 0.54 * protest + 0.41 * retort
  pink.rig.figure.rotation.x += 0.12 * protest - 0.12 * recoil
  pink.rig.torso.rotation.y += 0.43 * protest + 0.22 * recoil
  pink.rig.head.rotation.y += 0.38 * retort + 0.23 * protest
  pink.rig.arms[1].rotation.x -= 0.6 * protest - 0.33 * recoil
  pink.rig.arms[1].rotation.z += 0.15 * protest
  purple.rig.torso.rotation.y -= 0.47 * retort
  purple.rig.figure.rotation.x += 0.12 * retort
  purple.rig.head.rotation.y -= 0.42 * retort
  purple.rig.arms[0].rotation.x -= 0.71 * retort
  purple.rig.arms[0].rotation.z -= 0.23 * retort
  purple.model.joints.elbows[0].rotation.x -= retort * (0.32 + 0.24 * Math.sin(seconds * 5.3))
}

function tokyo(stage: Broadcast, background: boolean) {
  stage.scene.background = new THREE.Color(background ? 0x423e69 : 0x293d68)
}

export function updateRangerArgument(
  stage: Broadcast,
  renderer: THREE.WebGLRenderer,
  { seconds, reelTime }: { seconds: number; reelTime: number },
) {
  if (
    playReel(stage, Math.floor(reelTime * 24 + 1e-4), {
      seconds,
      tracking: 0.11 * smoothstep(seconds, 12.48, 13.38),
    })
  )
    return
  const phase = Math.floor(Math.min(seconds, 13.38) * 12) / 12
  const lineup = phase < 2.45
  const monster = phase >= 10.83
  const [orange, green, blue, yellow, grafino] = stage.guests
  const team = [...stage.actors, orange, green, blue, yellow]
  const spots = [-0.08, -0.75, 0.67, -1.94, 1.91, -1.37, 1.37]
  tokyo(stage, !lineup)
  if (stage.town) stage.town.visible = !lineup
  team.forEach((actor, index) => {
    if (!actor) return
    const visible = lineup || (!monster && (index === 1 || index === 2 || index === 5))
    actor.model.root.visible = visible
    if (!visible) return
    pose(actor, 4.08 + phase, index % 3)
    const x = lineup ? spots[index] : index === 1 ? -0.73 : index === 2 ? 0.73 : 0
    actor.model.root.position.set(
      x,
      actor.model.root.position.y,
      lineup && index > 2 ? -0.53 : 0.17,
    )
    if (lineup) {
      actor.rig.arms[0].rotation.x += 0.36
      actor.rig.arms[1].rotation.z *= 0.55
    }
    if (index === 5 && !lineup) {
      const fluster = smoothstep(phase, 7.3, 8.71)
      actor.rig.head.rotation.y += 0.48 * Math.sin(phase * 2.6) * fluster
      actor.rig.arms[0].rotation.x -= 0.77 * fluster
      actor.rig.arms[1].rotation.x -= 0.92 * fluster
      actor.rig.torso.rotation.x -= 0.19 * fluster
    }
  })
  stage.shadows.forEach((shadow) => (shadow.visible = false))
  if (!lineup && !monster) argumentPose(stage, phase)
  if (grafino) {
    grafino.model.root.visible = monster
    if (monster) {
      grafino.model.root.position.set(0, 0, 0.17)
      const threat = smoothstep(phase, 10.83, 13.28)
      grafino.model.animate(phase, 'idle', {
        motion(rig) {
          rig.torso.rotation.y = -0.29 + 0.46 * threat
          rig.head.rotation.x -= 0.17 * threat
          rig.arms[0].rotation.set(-0.88 - 0.42 * threat, 0.19, -0.45)
          rig.arms[1].rotation.set(-0.31 - 1.44 * threat, -0.08, 0.39)
          grafino.model.joints.elbows[1].rotation.x = -1.13 + 0.51 * threat
        },
      })
      settleOn(grafino.model.root, grafino.model.joints.feet)
    }
  }
  stage.camera.position.set(
    lineup ? 0 : monster ? -0.39 : 0.18,
    lineup ? 1.3 : 1.32,
    lineup ? 5.42 : monster ? 2.67 - 0.24 * smoothstep(phase, 10.83, 13.38) : 3.03,
  )
  stage.camera.lookAt(0, lineup ? 1.06 : monster ? 1.51 : 1.34, 0.12)
  stage.camera.fov = lineup ? 38 : monster ? 39 : 36
  stage.camera.updateProjectionMatrix()
  stage.material.uniforms.seconds.value = phase + 4.08
  stage.material.uniforms.tracking.value = 0.13 * smoothstep(phase, 12.48, 13.38)
  const previous = renderer.getRenderTarget()
  renderer.setRenderTarget(stage.target)
  renderer.render(stage.scene, stage.camera)
  renderer.setRenderTarget(previous)
}
