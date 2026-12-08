import * as THREE from 'three'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { theShip } from '../../src/lib/tour/blueprint'
import { gangwayPaths } from '../../src/lib/tour/gangwayNavigation'
import { buildGangwayView, PRINCE_VIEW_SPACE } from '../../src/lib/tour/gangwayView'
import { buildLaunchPod, LIFEBOAT_BAY } from '../../src/lib/tour/lifeboatBayView'
import { traverseeHull } from './traverseeHull'
import { gulls } from './gulls'
import { openSea } from './water'
import { mangaPanels } from './mangaCatalog'
import type { MangaPanel } from './mangaPanel'
import { airship, harborScene } from './mangaPort'
import {
  flare,
  flyingFish,
  foregroundBirds,
  funnelSmoke,
  mangaSky,
  searchlights,
} from './mangaDetails'
import { drawMangaSection } from './mangaSection'
import { pilotSpray } from './pilotSpray'
import { portWitness } from './filmWitness'
import { filmSequences } from './filmSequences'
import { projectTether } from './hatsuProjection'
import film from './film.json'
import { extendedFrame, positionExtendedCamera, type ExtendedShot } from './extendedCamera'
import {
  filmDuration,
  gangwayShot,
  paintPilot,
  panelEffects,
  pilotDuration,
  pilotFrame,
  pilotGrade,
  pilotMotion,
  pilotPalette,
  pilotSeaPalette,
  type PilotFrame,
} from './pilotLook'

const width = new URLSearchParams(location.search).get('extended') === '540' ? 960 : 1280
const height = (width * 9) / 16
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
const image = document.createElement('canvas')
image.width = width
image.height = height
document.body.style.margin = '0'
document.body.append(image)
const pen = image.getContext('2d', { alpha: false })!

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1500)
const blueprint = theShip()
const ship = traverseeHull(blueprint)
const oceanLiner = ship.getObjectByName('royal-liner-exterior')!
const originalLinerVisibility = oceanLiner.visible
const smoke = funnelSmoke()
const funnelOrigin = new THREE.Vector3()
const { flock, fly } = gulls()
const sky = mangaSky(pilotPalette)
const day = { value: 1 }
const seaPhase = { value: 0 }
const waves = { value: 1 }
const wake = { value: 1 }
const sea = openSea(seaPhase, {
  span: 1450,
  waveScale: waves,
  wakeScale: wake,
  daylight: day,
  palette: pilotSeaPalette,
})
const port = harborScene()
const blimp = airship()
const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(1, 48),
  new THREE.MeshBasicMaterial({
    color: 0x18272b,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  }),
)
shadow.rotation.x = -Math.PI / 2
shadow.scale.set(6.6, 2.2, 1)
shadow.visible = false
scene.add(shadow)
const podPlacement = blueprint.plans
  .get('tier-1-c')!
  .structures.find(
    (structure) => structure.spaceId === LIFEBOAT_BAY && structure.kind === 'lifeboat',
  )!
const { root: rescue, cradle } = buildLaunchPod(THREE, podPlacement)
cradle.removeFromParent()
rescue.scale.setScalar(0.68)
const hatch = new THREE.Group()
const hatchEdge = new THREE.Mesh(
  new THREE.TorusGeometry(2.4, 0.18, 8, 36),
  new THREE.MeshStandardMaterial({ color: 0x879597, roughness: 0.48 }),
)
const hatchWell = new THREE.Mesh(
  new THREE.CircleGeometry(2.34, 36),
  new THREE.MeshBasicMaterial({ color: 0x1d1b19, side: THREE.DoubleSide }),
)
hatch.add(hatchWell, hatchEdge)
const hatchCover = new THREE.Mesh(
  new THREE.CircleGeometry(2.36, 36),
  new THREE.MeshStandardMaterial({ color: 0x18272c, roughness: 0.4 }),
)
hatchCover.position.z = 0.09
hatch.add(hatchCover)
hatch.position.set(17, 7.3, 29)
hatch.rotation.y = 0.13
ship.add(hatch)
const birds = foregroundBirds()
const fish = flyingFish()
const flash = flare()
const spray = pilotSpray()
const witness = portWitness()
const beams = searchlights()
ship.add(flash, beams)
const royal = buildGangwayView(THREE, blueprint)
const routeA = gangwayPaths(blueprint).find((route) => route.link.to === 'tier-1-route-a-landing')!
royal?.setLocation(PRINCE_VIEW_SPACE, true)
if (royal) scene.add(royal.root)

const sunlight = new THREE.DirectionalLight(0xfffaf0, 3.3)
sunlight.position.set(-38, 84, -32)
const fill = new THREE.HemisphereLight(0xffffff, 0x596068, 1.52)
const sequences = filmSequences({
  scene,
  camera,
  sea,
  ship,
  blimp,
  hullLight: sunlight,
  liner: ship,
  flock,
  rescue,
  splash: spray.splash,
  crest: spray.crest,
})
scene.add(
  ship,
  smoke.group,
  sea,
  sky.mesh,
  flock,
  port,
  blimp,
  rescue,
  birds.group,
  fish.group,
  spray.mesh,
  witness.group,
  sunlight,
  fill,
)

function setScene(panel: MangaPanel, t: number) {
  sequences.reset()
  pilotPalette.tint.value = 0
  sunlight.color.set(0xfffaf0)
  fill.color.set(0xffffff)
  fill.groundColor.set(0x596068)
  flash.material.opacity = 1
  beams.rotation.y = 0
  shadow.visible = false
  spray.mesh.visible = false
  witness.group.visible = panel.set === 'festival'
  if (witness.group.visible) witness.update(t)
  const isRoyal = panel.set === 'royal'
  ship.visible = !isRoyal
  smoke.group.visible = Boolean(panel.smoke)
  sea.visible = !isRoyal
  if (royal) royal.root.visible = isRoyal
  if (isRoyal && t === 0) royal?.setExtended(true)
  if (panel.id === '419-passerelles' && t > 0) {
    royal?.advance({ extended: false, delta: 1 / 24, cutaway: false, instant: false })
  }
  port.visible = panel.set === 'port' || panel.set === 'festival' || panel.set === 'air'
  blimp.visible = panel.set === 'air'
  rescue.visible = panel.set === 'rescue'
  hatch.visible = panel.id === '383-sortie'
  birds.group.visible = fish.group.visible = flash.visible = Boolean(panel.flare)
  beams.visible = ['369-projecteurs', '385-faisceaux', '387-route'].includes(panel.id)
  flock.visible = !port.visible && !flash.visible && panel.look !== 'night'
  seaPhase.value = 0.9 + t * 1.04
  day.value = panel.look === 'night' ? 0.025 : panel.look === 'dawn' ? 0.27 : 1
  waves.value = panel.sea ?? 1
  wake.value = panel.wake ?? 1
  sky.daylight.value = day.value
  sunlight.intensity = day.value * 3.95 + 0.48
  sunlight.position.set(
    ...((panel.id.startsWith('412') ? [-32, 61, 93] : [-38, 84, -32]) as [number, number, number]),
  )
  fill.intensity = isRoyal ? 1.19 : 0.5 + day.value * 1.1
}

function advance(panel: MangaPanel, t: number, frame?: PilotFrame) {
  ship.position.y = 0.12 * Math.sin(t * 1.6)
  ship.rotation.z = 0.004 * Math.sin(t * 1.9)
  blimp.position.set(-41 - 3 * t, 58, 43 - t * 2)
  blimp.rotation.set(0.03, 1.22, 0.04)
  rescue.position.set(17 + t * 1.8, 0.22 + 0.38 * Math.sin(t * 2.3), 33 + t * 3.4)
  rescue.rotation.set(0.09 * Math.sin(t * 3), -1.42, 0.09)
  fly(t * 0.82)
  camera.position.fromArray(panel.eye)
  camera.position.x -= t * 0.22
  camera.position.y += t * 0.04
  camera.position.z += t * 0.42
  camera.lookAt(...panel.aim)
  camera.fov = panel.lens
  camera.setViewOffset(width, height, (panel.offset ?? 0) * width, 0, width, height)
  if (frame) pilotMotion(frame, camera)
  camera.updateMatrixWorld()
  const effects = frame ? panelEffects(frame) : undefined
  birds.update(t, camera, effects?.near)
  fish.update(t, camera)
  funnelOrigin.set(10.1, 47.65 + ship.position.y, -1.5)
  smoke.update(funnelOrigin, t)
  sky.mesh.position.copy(camera.position)
}

function renderPilot(frame: PilotFrame, extension?: { shot: ExtendedShot; time: number }) {
  const effects = panelEffects(frame)
  const t = frame.local
  setScene(frame.panel, t)
  oceanLiner.visible = Boolean(extension) || originalLinerVisibility
  paintPilot(frame, sunlight, fill)
  seaPhase.value = 0.9 + frame.time * 1.04
  if (frame.look === 'panel') {
    waves.value += 0.38 * effects.wave
    flash.material.opacity = 0.5 + 0.46 * effects.glint
  }
  advance(frame.panel, t, frame)
  if (extension) positionExtendedCamera(camera, frame.panel, extension)
  if (!extension && frame.full && frame.panel.id === '419-passerelles' && (t < 1.1 || t >= 3.45)) {
    const [x, z] = routeA.to
    const dx = (x - routeA.from[0]) / routeA.run
    const dz = (z - routeA.from[1]) / routeA.run
    camera.position.set(x + 10 * dx + 18 * dz, routeA.toY + 6, z + 10 * dz - 18 * dx)
    camera.lookAt(x - 15 * dx, (routeA.fromY + routeA.toY) / 2 + 0.6, z - 15 * dz)
    camera.fov = 52
    camera.setViewOffset(width, height, 0, 0, width, height)
    camera.updateMatrixWorld()
    sky.mesh.position.copy(camera.position)
  }
  if (frame.look === 'panel') {
    spray.mesh.visible = true
    spray.scatter(camera, frame.local, effects.breakTime)
  }
  if (frame.look === 'port') stagePort(frame)
  if (frame.panel.id === '383-sortie') {
    const { hatchRelease, podSplash } = film.cues
    const open = THREE.MathUtils.smoothstep(t, hatchRelease, hatchRelease + 1.15)
    hatchCover.position.x = -4.74 * open
    hatchCover.visible = open < 0.98
    const away = THREE.MathUtils.smoothstep(t, 0.9, frame.seconds)
    const fall = THREE.MathUtils.smoothstep(t, 1.24, podSplash)
    rescue.visible = t >= 1.14
    rescue.position.set(
      17 + 10 * away,
      0.35 + (1 - fall) * 5.85 + fall * Math.sin((t - podSplash) * 5.1) * 0.37,
      29 + 24 * away,
    )
    spray.splash(rescue.position, t - podSplash)
  }
  if (frame.full && frame.look === 'royal') stageGangway(frame)
  if (frame.look === 'night') {
    beams.rotation.y = Math.sin(t * 0.31) * 0.045
  }
  if (frame.full && !extension) sequences.draw(frame)
  sky.mesh.position.copy(camera.position)
  if (extension) renderer.render(scene, camera)
  else renderFilmLens(frame)
  pilotGrade(frame, pen, {
    source: renderer.domElement,
    submerged: Boolean(sea.material.uniforms.submerged.value),
  })
}

let fishLens: { composer: EffectComposer; bokeh: BokehPass } | undefined
let refractionPass: THREE.WebGLRenderTarget | undefined

function renderFilmLens(frame: PilotFrame) {
  if (sea.material.uniforms.submerged.value) {
    refractionPass ??= new THREE.WebGLRenderTarget(width, height)
    sea.visible = false
    renderer.setRenderTarget(refractionPass)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    sea.visible = true
    sea.material.uniforms.refraction.value = refractionPass.texture
    sea.material.uniforms.refractionSize.value.set(width, height)
  }
  if (!frame.full || frame.panel.id !== '380-sillage') {
    renderer.render(scene, camera)
    return
  }
  if (!fishLens) {
    const composer = new EffectComposer(renderer)
    const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.002, maxblur: 0.009 })
    composer.addPass(new RenderPass(scene, camera))
    composer.addPass(bokeh)
    composer.addPass(new OutputPass())
    fishLens = { composer, bokeh }
  }
  fishLens.bokeh.materialBokeh.uniforms.focus.value = sequences.focusDistance()
  fishLens.composer.render()
}

function stagePort(frame: PilotFrame) {
  const { local, time, panel, full } = frame
  if (panel.id === '342-foule') return
  const clock = full ? time : local
  blimp.visible = true
  blimp.position.set(-73 + 3.45 * clock, 35, 40 + 1.4 * clock)
  blimp.rotation.set(0.05, -0.13, -0.04)
  shadow.visible = true
  shadow.position.set(blimp.position.x + 7, 0.23, blimp.position.z - 10)
}

function stageGangway(frame: PilotFrame) {
  const retracts = frame.panel.id === '419-passerelles'
  royal?.setExtended(frame.panel.id !== '420-bassin')
  if (retracts) {
    royal?.advance({
      extended: false,
      delta: Math.max(0, frame.local - 1.1),
      cutaway: false,
      instant: false,
    })
  }
}

function record(panel: MangaPanel, t: number) {
  if (panel.set === 'section') {
    drawMangaSection(pen, panel.id.slice(0, 3))
    return
  }
  setScene(panel, t)
  oceanLiner.visible = originalLinerVisibility
  advance(panel, t)
  renderer.render(scene, camera)
  const contrast = panel.look === 'night' ? 1.32 : 1.12
  const brightness = panel.look === 'night' ? 0.87 : 1.04
  pen.filter = `grayscale(1) contrast(${contrast}) brightness(${brightness})`
  if (panel.screen) {
    pen.fillStyle = '#1f1f1f'
    pen.fillRect(0, 0, width, height)
    pen.drawImage(renderer.domElement, 105, 68, width - 210, height - 136)
  } else pen.drawImage(renderer.domElement, 0, 0)
  pen.filter = 'none'
}

const panelById = new Map(mangaPanels.map((panel) => [panel.id, panel]))

Object.assign(window, {
  mangaCapture: {
    panels: mangaPanels,
    fps: 24,
    extendedCanvas: image,
    extendedFrame(shot: ExtendedShot, time: number) {
      const panel = panelById.get(shot.panel)
      if (!panel || panel.set === 'section')
        throw new RangeError(`Plan 3D introuvable : ${shot.panel}`)
      const original = pilotFrame(panelById, shot.anchor, true)
      const extension = { shot, time }
      renderPilot(extendedFrame(original, panel, extension), extension)
    },
    pilotDuration,
    filmDuration,
    gangwayDuration: gangwayShot.seconds,
    hatsuFrame(time: number, subject: 'ship' | 'boat') {
      renderPilot(pilotFrame(panelById, time, true))
      const target =
        subject === 'ship'
          ? ship.localToWorld(new THREE.Vector3(-43, 19, 12))
          : rescue.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.12, 0))
      return projectTether(camera, target, {
        phase: seaPhase.value,
        wave: waves.value,
        wake: wake.value,
      })
    },
    gangwayJpeg(time: number) {
      renderPilot(pilotFrame(panelById, gangwayShot.start + time, true))
      return image.toDataURL('image/jpeg', 0.95).split(',')[1]
    },
    pilotJpeg(time: number, full = false) {
      renderPilot(pilotFrame(panelById, time, full))
      return image.toDataURL('image/jpeg', 0.95).split(',')[1]
    },
    jpeg(index: number, time: number) {
      const panel = mangaPanels[index]
      if (!panel) throw new RangeError(`Case ${index} indisponible`)
      record(panel, time)
      return image.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
  },
})
