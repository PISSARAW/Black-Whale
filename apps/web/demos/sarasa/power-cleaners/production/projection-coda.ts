import * as T from 'three'
import { playHall, prepareHall } from '../../meteor-city/openingScreeningStart'
import { childPortrait, portraitCamera, portraitSeat } from './projection-portraits'

import { cabinPortrait } from './projection-cabin'
import { adultAt, closeAt, duoAt, laughingDuo, twoShot } from './projection-laugh'

const fps = 24
const revealFrames = 24
const width = 1280
const height = 720
const imageHeight = 3.6
const imageWidth = (imageHeight * width) / height
const { smoothstep, lerp } = T.MathUtils

function point(
  scene: T.Scene,
  options: { color: number; power: number; at: T.Vector3Tuple; range: number },
) {
  const lamp = new T.PointLight(options.color, options.power, options.range, 1.52)
  lamp.position.set(...options.at)
  scene.add(lamp)
  return lamp
}

async function hall() {
  const stage = prepareHall()
  const scene = stage.room
  scene.background = new T.Color(0x171621)
  scene.fog = new T.FogExp2(0x292335, 0.023)
  const kuroro = stage.seats.find(({ lead }) => lead?.cast.identity === 'chrollo-lucilfer')!
  const portrait = childPortrait(kuroro.lead!)
  const playDuo = laughingDuo(scene, kuroro.lead!)
  const base = stage.projection
  base.material = new T.MeshStandardMaterial({ color: 0x9c98ab, roughness: 0.93 })
  const image = new T.Mesh(
    new T.PlaneGeometry(imageWidth, imageHeight),
    new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }),
  )
  image.position.copy(base.position)
  image.position.z += 0.021
  const screenLight = point(scene, { color: 0xc3d7ff, power: 28, at: [0, 3.4, -9.45], range: 24 })
  point(scene, { color: 0xffc899, power: 10, at: [-5.0, 5.13, -2.5], range: 16 })
  point(scene, { color: 0xcfb6ee, power: 14, at: [5.4, 5.83, 2.0], range: 18 })
  const portraitLight = point(scene, {
    color: 0xffd5a3,
    power: 0,
    at: [kuroro.x - 0.35, 1.75, kuroro.z - 1.32],
    range: 4.1,
  })
  scene.add(image)
  const loader = new T.TextureLoader()
  const plates = await Promise.all(
    Array.from({ length: revealFrames }, (_, frame) =>
      loader.loadAsync('/projection-frames/' + (frame + 1) + '.jpg'),
    ),
  )
  for (const plate of plates) plate.colorSpace = T.SRGBColorSpace
  const centre = image.position.clone()
  return {
    scene,
    stage,
    kuroro,
    portrait,
    playDuo,
    screenLight,
    portraitLight,
    image,
    plates,
    centre,
  }
}

function pullback(camera: T.PerspectiveCamera, centre: T.Vector3, frame: number) {
  const scale = smoothstep(frame, 0, duoAt)
  const reveal = smoothstep(frame, 3, 43)
  const angle = lerp(38, 45, scale)
  const distance = imageHeight / (2 * Math.tan(T.MathUtils.degToRad(angle / 2)))
  camera.fov = angle
  camera.position
    .copy(centre)
    .add(new T.Vector3(2.82 * scale, -0.34 * reveal, lerp(distance, 19.3, reveal)))
  camera.lookAt(centre.clone().add(new T.Vector3(-0.34 * scale, -1.02 * reveal, 0)))
}

type Hall = Awaited<ReturnType<typeof hall>>
function showHall({
  room,
  camera,
  frame,
}: {
  room: Hall
  camera: T.PerspectiveCamera
  frame: number
}) {
  const { centre, stage, kuroro, portrait, playDuo, image, plates, screenLight, portraitLight } =
    room
  const time = frame / fps
  const hold = 1 - smoothstep(frame, 24, 43)
  const flicker = 0.94 + 0.05 * Math.sin(frame * 1.73) + 0.03 * Math.sin(frame * 0.75)
  const aperture = smoothstep(frame, 1, 21)
  const dim = smoothstep(frame, 109, adultAt)
  image.material.map = plates[Math.min(frame, plates.length - 1)]
  image.material.color.setScalar(lerp(1, (0.25 + 0.61 * hold) * flicker, aperture))
  image.material.needsUpdate = frame === 0
  screenLight.intensity = (16 + 17 * hold) * flicker * (1 - 0.49 * dim)
  playHall(stage, 17.68 + time * 0.6, [])
  stage.image.visible = false
  stage.halo.visible = false
  stage.projection.visible = true
  stage.fill.intensity = 0.72
  stage.house.intensity = 5.2
  stage.booth.intensity = 6.1
  stage.wash.intensity = 0
  stage.beam.material.uniforms.level.value = (1.69 + 1.24 * hold) * flicker
  stage.beam.material.uniforms.time.value = time
  playDuo(frame)
  const close = frame >= duoAt
  portraitLight.intensity = close ? (2.75 + 0.5 * flicker) * (1 - dim * 0.68) : 0
  if (close) {
    const child = kuroro.lead!
    const progress = (frame - closeAt) / (adultAt - closeAt)
    const laugh = Math.sin((frame - duoAt) * 0.93)
    if (frame < closeAt) {
      const beat = smoothstep(frame, 64, 83)
      portrait.play(0.2 + 0.43 * beat, laugh * beat)
      child.cast.rig.head.rotation.y += 0.38 * beat
      twoShot(camera, frame)
    } else {
      portrait.play(lerp(0.47, 1, progress), laugh * (1 - smoothstep(progress, 0.65, 1)))
      portraitCamera(camera, portraitSeat(child.cast.rig.head), progress)
    }
  } else {
    portrait.reset()
    pullback(camera, centre, frame)
  }
  return room.scene
}

const room = await hall()
const adult = cabinPortrait()
const camera = new T.PerspectiveCamera(38, width / height, 0.022, 95)
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1
document.body.append(renderer.domElement)

Object.assign(window, {
  cleanersCoda: {
    jpeg(frame: number) {
      const scene =
        frame < adultAt
          ? showHall({ room, camera, frame })
          : adult.play(camera, (frame - adultAt) / fps)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1]
    },
  },
})
