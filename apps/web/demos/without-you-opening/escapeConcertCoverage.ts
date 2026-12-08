import * as THREE from 'three'
import { buildConcertLandscape } from '../../src/lib/tour/concertLandscape'
import { ease, face, performer } from './cast'
import { concertIntroStage, poseIntro } from './concertIntro'
import { playFlute } from './concertOpening'
import opening from './concertOpeningScore.json'
import run from './concertRunScore.json'
import bay from './launchBayScore.json'
import farewell from './podFarewellScore.json'
import launch from './podLaunchScore.json'
import reveal from './codeRevealScore.json'
import threat from './escapeThreatScore.json'
import { frame, v, type Coverage } from './escapeCamera'
import { holdFlute } from './rehearsal'

const score = [opening, run, bay, farewell, launch, reveal, threat]
const quiet = () => undefined
const melodyEnds = 130

function poseConcert(t: number, stage: ReturnType<typeof concertIntroStage>) {
  const active = Math.min(score.length - 1, Math.floor(t / 20))
  poseIntro(20 + t, stage, quiet)
  if (t < melodyEnds) playFlute(t - active * 20, stage, score[active]!.phrase)
  else holdFlute(stage.melody, stage.flute, { lift: 0.12, breath: 0.2 })
}

export function fluteCoverage(): Coverage {
  const stage = concertIntroStage()
  return (t, camera) => {
    poseConcert(t, stage)
    const { flute, melody } = stage
    const mark = flute.localToWorld(v(0, -0.012, -0.01))
    const drift = 0.1 * Math.sin(t * 0.41)
    const at = mark.clone().add(v(0.09 + drift, 0.19, -0.82))
    frame(camera, { at, look: mark, fov: 32 })
    if (t >= melodyEnds) {
      const eyes = melody.head.getWorldPosition(v()).add(v(0.02, -0.06, 0))
      frame(camera, { at: eyes.clone().add(v(-0.4, 0.02, -0.93)), look: eyes, fov: 37 })
    }
    return stage.banquet.scene
  }
}

export function hallCoverage(): Coverage {
  const stage = concertIntroStage()
  const { scene, nasubi } = stage.banquet
  const tyson = performer({
    id: 'prince-tyson',
    position: [5.48, 0.15, -15.2],
    heading: Math.PI,
    pose: 'seated',
  })
  stage.banquet.twins.kacho.root.visible = false
  stage.banquet.twins.fugetsu.root.visible = false
  scene.add(tyson.root)
  return (t, camera) => {
    poseConcert(t, stage)
    tyson.update(t + 7.2)
    const wakes = ease(151, 154, t)
    face(tyson, { t, details: { brow: 0.24, eye: 0.44 + 0.52 * wakes } })
    face(nasubi, { t, details: { eye: 0.51, brow: 0.22 } })
    const actor = t < 25 || t > 140 ? tyson : nasubi
    const look = actor.head.getWorldPosition(v()).add(v(0, -0.055, 0))
    frame(camera, {
      at: look.clone().add(v(0.29 - 0.14 * Math.sin(t * 0.23), 0.06, -1.75)),
      look: look.add(v(0, -0.04, 0)),
      fov: 36,
    })
    return scene
  }
}

function butterflies() {
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x2f2932 }),
  )
  body.scale.z = 3.3
  const textures = document.createElement('canvas')
  textures.width = textures.height = 128
  const ink = textures.getContext('2d')!
  ink.translate(13, 65)
  ink.beginPath()
  ink.moveTo(0, 0)
  ink.bezierCurveTo(33, -57, 94, -61, 101, -35)
  ink.bezierCurveTo(103, -13, 79, -1, 67, 4)
  ink.bezierCurveTo(83, 21, 52, 50, 35, 38)
  ink.quadraticCurveTo(14, 33, 0, 0)
  ink.fillStyle = '#f3af56'
  ink.fill()
  ink.strokeStyle = '#473344'
  ink.lineWidth = 5
  ink.stroke()
  const texture = new THREE.CanvasTexture(textures)
  texture.colorSpace = THREE.SRGBColorSpace
  const wing = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.48,
      side: THREE.DoubleSide,
    }),
  )
  wing.rotation.x = -Math.PI / 2
  wing.position.x = 0.136
  return Array.from({ length: 5 }, () => {
    const root = new THREE.Group()
    const left = new THREE.Group()
    const right = new THREE.Group()
    left.add(wing.clone())
    right.scale.x = -1
    right.add(wing.clone())
    root.add(body.clone(), left, right)
    return { root, left, right }
  })
}

export function visionCoverage(): Coverage {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xe1eddc)
  scene.fog = new THREE.FogExp2(0xe3e9d1, 0.0039)
  const landscape = buildConcertLandscape(THREE, { origin: [0, 0], floor: 0, stageRise: 1.1 })
  const flight = butterflies()
  scene.add(
    landscape,
    new THREE.HemisphereLight(0xfff5df, 0x687567, 1.3),
    ...flight.map(({ root }) => root),
  )
  return (t, camera) => {
    const horizon = ease(108, 118, t)
    const glide = Math.sin(t * 0.2)
    frame(camera, {
      at: [-3 + 1.35 * glide, 1.27 + 2.32 * horizon, -9 + 0.65 * glide],
      look: [2.2 + 0.85 * Math.sin(t * 0.17), 1.22 + 3.8 * horizon, 84],
      fov: 52 - 5 * horizon,
    })
    for (const [index, { root, left, right }] of flight.entries()) {
      const phase = t * (0.95 + 0.13 * index) + index * 2.45
      const height = Math.sin(phase * 1.3)
      root.position.set(
        camera.position.x + (index - 2) * 0.84 + 0.79 * Math.sin(phase),
        camera.position.y + 0.5 * height - 0.24,
        camera.position.z + 3.6 + index * 0.81,
      )
      root.rotation.set(-0.22 - height * 0.26, phase * 0.45, 0.34 * Math.cos(phase))
      root.scale.setScalar(0.61 + 0.1 * index)
      left.rotation.z = right.rotation.z = 0.99 * Math.sin(phase * 12)
    }
    return scene
  }
}
