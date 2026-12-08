import * as THREE from 'three'
import {
  corridorCoverage,
  gateCoverage,
  keeneyCoverage,
  seaCoverage,
  watchCoverage,
} from './escapeActionCoverage'
import { fluteCoverage, hallCoverage, visionCoverage } from './escapeConcertCoverage'
import { concertAudienceVision } from './concertAudienceVision'
import { thetaConcert, thetaPortrait } from './thetaConcert'

const params = new URLSearchParams(location.search)
const width = Number(params.get('width') ?? 1920)
const height = Math.round((width * 9) / 32) * 2
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setPixelRatio(1)
renderer.outputColorSpace = THREE.SRGBColorSpace
const camera = new THREE.PerspectiveCamera(38, width / height, 0.022, 425)
document.body.append(renderer.domElement)
const shots = {
  flute: fluteCoverage,
  hall: hallCoverage,
  vision: visionCoverage,
  grip: () => corridorCoverage('grip'),
  stairs: () => corridorCoverage('stairs'),
  gate: gateCoverage,
  keeney: keeneyCoverage,
  watch: () => watchCoverage(renderer),
  sea: seaCoverage,
  benjamin: () => concertAudienceVision('benjamin'),
  camilla: () => concertAudienceVision('camilla'),
  theta: () => thetaConcert('theta'),
  'theta-laplace': () => thetaConcert('laplace'),
  'theta-tableau': () => thetaConcert('tableau'),
  'theta-portrait': thetaPortrait,
  nasubi: () => concertAudienceVision('nasubi'),
  tyson: () => concertAudienceVision('tyson'),
  guard: () => concertAudienceVision('guard'),
  audience: () => concertAudienceVision('audience'),
}
const angle = params.get('angle') ?? 'flute'
if (!Object.hasOwn(shots, angle)) throw new Error('Unknown escape camera ' + angle)
const shot = shots[angle as keyof typeof shots]()

Object.assign(window, {
  coverage: {
    jpeg(frame: number) {
      const scene = shot(frame / 24, camera)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
  },
})
