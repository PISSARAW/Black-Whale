import * as T from 'three'
import { adolescentChrollo, founding, kurtaMemory, meteorPerformance } from '../childhoodMontage'
import { puppetRings } from '../symbolicHisoka'
import { closeChrollo, closeHisoka, closeKurapika } from '../trioCloseups'
import { crownBelow } from './closing'
import { beyondBars } from './revisedRooms'
import type { Stage } from '../stage'
import { ease, framed, oval } from './sets'
import { unmaskedPlateCut } from './archivalPlates'
import { spiderGaze } from './spiderGaze'
import { powerCleanersContext } from '../powerCleanersContext'
import { crownReleaseFrame, surfaceContact, titleStrikeFrame } from './continuity'
import { endFrame } from './titleCard'
import { pictureWidth, pictureHeight } from './pictureSize'

class Trace extends T.Curve<T.Vector3> {
  constructor(private readonly sample: (p: number) => T.Vector3) {
    super()
  }

  getPoint(t: number) {
    return this.sample(t)
  }
}

function strand(scene: T.Scene, path: Trace, ink: { color: number; radius: number }) {
  const geometry = new T.TubeGeometry(path, 120, ink.radius, 6, false)
  const material = new T.MeshBasicMaterial({
    color: ink.color,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  scene.add(new T.Mesh(geometry, material))
  return (extent: number, opacity: number) => {
    geometry.setDrawRange(0, Math.round(120 * extent) * 36)
    material.opacity = opacity
  }
}

function knotRing() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x121019)
  const meeting = new T.Vector3(0, -0.63, 0)
  const paths = [
    new Trace(
      (p) => new T.Vector3(-3.9 * (1 - p), -0.63 + 0.16 * Math.sin(Math.PI * p), 0.12 * (1 - p)),
    ),
    new Trace(
      (p) =>
        new T.Vector3(3.9 * (1 - p), -0.63 + 0.22 * Math.sin(p * 13) * (1 - p), 0.26 * (1 - p)),
    ),
    new Trace(
      (p) =>
        new T.Vector3(
          -3.9 * (1 - p),
          -0.63 + 0.13 * Math.sin(Math.PI * p) - 0.18 * (1 - ease(p, 0.54, 1)),
          -0.16 * (1 - p),
        ),
    ),
  ]
  const silk = strand(scene, paths[2], { color: 0xbca7c5, radius: 0.009 })
  const pink = strand(scene, paths[1], { color: 0xea91c8, radius: 0.017 })
  const ringPath = new Trace((p) => {
    const a = 2 * Math.PI * p
    return new T.Vector3(
      1.46 * Math.sin(a),
      meeting.y + 0.63 * (1 - Math.cos(a)),
      0.08 * Math.sin(a),
    )
  })
  const ring = strand(scene, ringPath, { color: 0xe7b565, radius: 0.022 })
  const spark = new T.Mesh(
    new T.SphereGeometry(0.048, 12, 8),
    new T.MeshBasicMaterial({ color: 0xffe6b5, transparent: true, depthWrite: false }),
  )
  spark.position.copy(meeting)
  scene.add(spark)
  const linkMaterial = new T.MeshBasicMaterial({
    color: 0xa2aabe,
    transparent: true,
    depthWrite: false,
  })
  const links = Array.from({ length: 28 }, (_, i) => {
    const link = new T.Mesh(new T.TorusGeometry(0.074, 0.008, 6, 24), linkMaterial)
    link.rotation.x = i % 2 ? 0.84 : 0.08
    link.scale.y = 0.46
    scene.add(link)
    return link
  })
  return framed(
    scene,
    {
      marks: [
        [-0.16, 0.29, 4.09],
        [0.19, 0.16, 3.78],
        [0.11, 0.05, 3.55],
      ],
      aims: [
        [0, -0.19, 0],
        [0, -0.15, 0],
        [0, 0, 0],
      ],
      lens: 33,
    },
    (t) => {
      const join = ease(t, 0.06, 1.16)
      const dissolve = 1 - ease(t, 1.28, 2.28)
      const heat = ease(t, 1.03, 1.19) * (1 - ease(t, 1.35, 1.69))
      spark.material.opacity = 0.85 * heat
      spark.scale.setScalar(0.37 + 1.1 * heat)
      pink(ease(t, 0, 1.03), dissolve)
      silk(0.58 + 0.42 * join, dissolve)
      links.forEach((link, index) => {
        const along = join - index / links.length
        link.visible = along >= 0 && dissolve > 0.01
        link.position.copy(paths[0].getPoint(Math.max(0, along)))
      })
      linkMaterial.opacity = dissolve
      ring(ease(t, 1.18, 2.71), ease(t, 1.17, 1.35))
    },
  )
}

function sinkingCrown() {
  const scale = 0.6
  const settle = 0.69
  const crown = crownBelow({
    sinking: true,
    releaseAt: settle + ((crownReleaseFrame - crownCut) / 24) * scale,
    separateRisingLink: true,
  })
  const bubbles = new T.Group()
  const geometry = new T.SphereGeometry(1, 12, 8)
  const palette = new T.MeshStandardMaterial({
    color: 0x7dbad1,
    metalness: 0.3,
    roughness: 0.24,
    transparent: true,
    opacity: 0.52,
  })
  const hull = oval(
    [4.4, -0.11, -9.1],
    [6.8, 0.26, 3.08],
    new T.MeshBasicMaterial({
      color: 0x09131f,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    }),
  )
  hull.rotation.y = -0.3
  crown.scene.add(hull)
  const beats = [0, 1.12]
  const metal = new T.MeshStandardMaterial({
    color: 0xbbc5c6,
    metalness: 0.63,
    roughness: 0.27,
    emissive: 0x9f907b,
    emissiveIntensity: 0.33,
    transparent: true,
  })
  const finalLink = new T.Mesh(new T.TorusGeometry(0.055, 0.009, 12, 32), metal)
  crown.scene.add(finalLink)
  const beads = Array.from({ length: beats.length * 4 }, () => new T.Mesh(geometry, palette))
  bubbles.add(...beads)
  crown.scene.add(bubbles)
  // The hero link lands at the same image coordinate as the surface ripple.
  const strike = (titleStrikeFrame - crownCut) / 24
  const landing = new T.Vector3()
  const origin = new T.Vector3()
  const shot = framed(
    crown.scene,
    {
      marks: [
        [0.63, -0.37, 3.33],
        [0.43, -0.59, 2.89],
        [-0.13, -0.82, 2.17],
        [0.01, -0.93, 2.62],
      ],
      aims: [
        [0.02, -1.18, -0.23],
        [0.04, -1.4, -0.2],
        [0.02, -1.62, -0.18],
        [0.02, -1.27, -0.16],
      ],
      lens: 40,
    },
    (t) => {
      crown.update(settle + t * scale)
      const close = ease(t, 3.24, 7.84)
      hull.position.x = 5.5 - 5.7 * close
      hull.position.z = -9.1 - 0.7 * close
      const loop = ease(t, 14.33, 17.12)
      hull.scale.z = 3.08 + 1.08 * loop
      hull.rotation.y = -0.3 - 0.14 * loop
      const surface = ease(t, 2.95, strike)
      origin.copy(crown.crown.position).add(new T.Vector3(0.4, 0.02, 0.27))
      finalLink.position.copy(origin).lerp(landing, surface)
      finalLink.position.x += 0.15 * Math.sin(Math.PI * surface)
      finalLink.rotation.set(0.56 + 0.16 * surface, 0.38 + 2.2 * surface, -0.22)
      finalLink.visible = t >= 2.95 && t <= strike + 3 / 24
      metal.opacity = ease(t, 2.95, 3.18) * (1 - ease(t, strike, strike + 3 / 24))
      metal.emissiveIntensity = 0.31 + 0.47 * ease(t, strike - 0.55, strike)
      beads.forEach((bead, index) => {
        const lane = index % 4
        const rise = (t - beats[Math.floor(index / 4)] - lane * 0.073) / 1.8
        bead.visible = rise >= 0 && rise < 1
        if (!bead.visible) return
        const radius = (0.008 + 0.0058 * lane) * (1 + 0.6 * rise)
        const drift = Math.sin(4.5 * rise + lane) * 0.089
        bead.position.set(0.13 + 0.12 * lane + drift, -1.88 + 1.27 * rise, 0.16 + 0.13 * lane)
        bead.scale.set(radius, radius * (1.1 + rise * 0.34), radius)
      })
    },
  )
  const track = shot.track!
  shot.track = (p) => {
    const move = p <= 0.38 ? 0.84 * ease(p, 0, 0.38) : 0.84 + 0.16 * ease(p, 0.38, 0.86)
    const mark = track(move)
    const returnToSurface = ease(p, 0.77, 1)
    mark.aim.y += 0.43 * returnToSurface
    mark.at.y += 0.26 * returnToSurface
    return mark
  }
  const contactMark = shot.track((titleStrikeFrame - crownCut) / (endFrame - crownCut - 1))
  const contactCamera = new T.PerspectiveCamera(shot.lens, pictureWidth / pictureHeight)
  contactCamera.position.copy(contactMark.at)
  contactCamera.lookAt(contactMark.aim)
  contactCamera.updateMatrixWorld(true)
  landing
    .set(surfaceContact.x * 2 - 1, 1 - surfaceContact.y * 2, 0)
    .unproject(contactCamera)
    .sub(contactCamera.position)
    .setLength(2.62)
    .add(contactCamera.position)
  return shot
}

function sepiaFounding() {
  const shot = founding()
  const tone = new T.Color(0xc9a582)
  shot.scene.traverse((node) => {
    if (node instanceof T.Light) node.color.lerp(tone, 0.56)
  })
  return shot
}

function accelerate(build: () => Stage, rate: number) {
  return () => {
    const shot = build()
    return { ...shot, update: (t: number) => shot.update(t * rate) }
  }
}

export const climaxCut = 2374
export const crownCut = 2461
export const endingCuts = [
  [1978, closeKurapika],
  [2011, () => closeHisoka(true)],
  [2043, closeChrollo],
  [2064, accelerate(kurtaMemory, 1.03)],
  [2107, powerCleanersContext],
  [2132, accelerate(meteorPerformance, 1.5)],
  [2150, adolescentChrollo],
  [2167, sepiaFounding],
  [2194, spiderGaze],
  [2215, () => closeKurapika(true)],
  [2239, accelerate(puppetRings, 1.83)],
  [unmaskedPlateCut, null],
  [2328, () => closeChrollo(true)],
  [climaxCut, accelerate(knotRing, 1.38)],
  [2423, beyondBars],
  [crownCut, sinkingCrown],
] as const
