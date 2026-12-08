import * as THREE from 'three'
import config from './pilot.json'
import film from './film.json'
import type { MangaPanel } from './mangaPanel'

type Look =
  'port' | 'liner' | 'departure' | 'panel' | 'night' | 'rescue' | 'dawn' | 'alert' | 'royal'
type Colors = {
  horizon: string
  sky: string
  distantSea: string
  cloud: string
  water: string
  foam: string
  sun: string
  bounce: string
}
type Vec3 = [number, number, number]

const palettes: Record<Look, Colors> = {
  port: {
    horizon: '#d3b79a',
    distantSea: '#899c90',
    sky: '#7c9eac',
    cloud: '#f4e3c9',
    water: '#3e696a',
    foam: '#e9e9d8',
    sun: '#ffdeb0',
    bounce: '#6f8d91',
  },
  liner: {
    horizon: '#d6be9e',
    distantSea: '#809591',
    sky: '#829eac',
    cloud: '#f4dec6',
    water: '#416366',
    foam: '#ece5d7',
    sun: '#ffddae',
    bounce: '#78959b',
  },
  departure: {
    horizon: '#97aeb9',
    distantSea: '#859fad',
    sky: '#507e9d',
    cloud: '#e6e1d6',
    water: '#24485d',
    foam: '#e6e7dc',
    sun: '#fff1db',
    bounce: '#6d99af',
  },
  panel: {
    horizon: '#b7c8ce',
    distantSea: '#97b1c0',
    sky: '#6b9bbb',
    cloud: '#f6edda',
    water: '#18394d',
    foam: '#f3edda',
    sun: '#fff0d6',
    bounce: '#74aebd',
  },
  night: {
    horizon: '#222e44',
    distantSea: '#182632',
    sky: '#0b1528',
    cloud: '#3b4355',
    water: '#12304c',
    foam: '#8095b1',
    sun: '#b9ceff',
    bounce: '#4e678f',
  },
  rescue: {
    horizon: '#283749',
    distantSea: '#202a39',
    sky: '#111a32',
    cloud: '#41465b',
    water: '#183245',
    foam: '#adc2cc',
    sun: '#bfd6f5',
    bounce: '#769aaf',
  },
  dawn: {
    horizon: '#c3a69e',
    distantSea: '#829098',
    sky: '#536f94',
    cloud: '#d6bab2',
    water: '#2b495e',
    foam: '#d7d2c8',
    sun: '#f1c0ab',
    bounce: '#7290ad',
  },
  alert: {
    horizon: '#9baab0',
    distantSea: '#667e8d',
    sky: '#587481',
    cloud: '#bdc8c8',
    water: '#233d51',
    foam: '#c7d7d9',
    sun: '#dce9e9',
    bounce: '#6e889f',
  },
  royal: {
    horizon: '#222d3e',
    distantSea: '#27384b',
    sky: '#11192c',
    cloud: '#424961',
    water: '#2e4657',
    foam: '#adc6ca',
    sun: '#ffd29a',
    bounce: '#718eaf',
  },
}

const light = new THREE.Color()
const shade = new THREE.Color()
const oceanFloor = new THREE.Color('#101f2a')
const palette = {
  horizon: { value: new THREE.Color() },
  zenith: { value: new THREE.Color() },
  distantSea: { value: new THREE.Color() },
  cloud: { value: new THREE.Color() },
  water: { value: new THREE.Color() },
  foam: { value: new THREE.Color() },
  tint: { value: 0 },
}

export const pilotPalette = palette
export const pilotSeaPalette = { ...palette, horizon: palette.distantSea, air: palette.horizon }
type Shot = { panel: string; seconds: number; look: string }
function cutTiming(shots: Shot[]) {
  let total = 0
  return shots.map((shot) => {
    const start = total
    total += shot.seconds
    return { ...shot, start, end: total }
  })
}
const pilotShots = cutTiming(config.shots)
const filmShots = cutTiming(film.shots)
export const pilotDuration = pilotShots.at(-1)!.end
export const filmDuration = filmShots.at(-1)!.end
export const gangwayShot = filmShots.find((shot) => shot.panel === '419-passerelles')!
export type PilotFrame = {
  panel: MangaPanel
  local: number
  time: number
  seconds: number
  duration: number
  look: Look
  full: boolean
}

export function pilotFrame(
  panels: Map<string, MangaPanel>,
  time: number,
  full = false,
): PilotFrame {
  const shot = (full ? filmShots : pilotShots).find(({ end }) => time < end)
  if (!shot || time < 0) throw new RangeError(`Temps hors du montage : ${time}`)
  const panel = panels.get(shot.panel)
  if (!panel) throw new RangeError(`Plan introuvable : ${shot.panel}`)
  return {
    panel,
    local: time - shot.start,
    time,
    seconds: shot.seconds,
    look: shot.look as Look,
    duration: full ? filmDuration : pilotDuration,
    full,
  }
}

export function paintPilot(
  frame: PilotFrame,
  sun: THREE.DirectionalLight,
  fill: THREE.HemisphereLight,
) {
  const colors = palettes[frame.look]
  palette.horizon.value.set(colors.horizon)
  palette.zenith.value.set(colors.sky)
  palette.distantSea.value.set(colors.distantSea)
  palette.cloud.value.set(colors.cloud)
  palette.water.value.set(colors.water).lerp(oceanFloor, 0.42)
  palette.foam.value.set(colors.foam)
  palette.tint.value = 1
  sun.color.copy(light.set(colors.sun))
  fill.color.copy(shade.set(colors.bounce).lerp(light, 0.36))
  fill.groundColor.set(frame.look === 'royal' ? '#3d4c53' : '#304650')
  const night = { night: 0.93, rescue: 1.15, royal: 1.32, dawn: 2.45, alert: 2.68 }
  const intensity: Partial<Record<Look, number>> = night
  if (frame.look === 'panel') sun.position.set(-28, 121, -35)
  else if (frame.look === 'royal') sun.position.set(-120, 115, 145)
  else sun.position.set(-49, 74, 21)
  sun.intensity = intensity[frame.look] ?? (frame.look === 'port' ? 3.35 : 3.12)
  fill.intensity = frame.look === 'night' || frame.look === 'rescue' ? 1.17 : 1.58
}

type CameraMove = {
  from: Vec3
  to: Vec3
  lookFrom: Vec3
  lookTo: Vec3
  lens: number
  offset: number
}
const movements: Record<'port' | 'liner' | 'departure' | 'panel', CameraMove> = {
  port: {
    from: [-111, 101, 193],
    to: [-102, 99, 174],
    lookFrom: [-7, 4, 30],
    lookTo: [-9, 7, 27],
    lens: 46,
    offset: -0.11,
  },
  liner: {
    from: [-19, 51.7, 15.8],
    to: [-18, 51.1, 14.5],
    lookFrom: [3, 47.1, 0],
    lookTo: [4.5, 47.7, 0],
    lens: 44,
    offset: -0.03,
  },
  departure: {
    from: [-116, 48, 139],
    to: [-112, 31, 149],
    lookFrom: [-1, 16, -1],
    lookTo: [-7, 15, 0],
    lens: 39,
    offset: 0.015,
  },
  panel: {
    from: [-113, 2.2, 15],
    to: [-107, 3.0, 17.5],
    lookFrom: [-15, 21.3, 0],
    lookTo: [-14, 21.5, 0],
    lens: 40,
    offset: -0.185,
  },
}

const eye = new THREE.Vector3()
const aim = new THREE.Vector3()
const end = new THREE.Vector3()

function settle(t: number, duration: number) {
  return THREE.MathUtils.smoothstep(t, 0, duration)
}

function cameraMove(from: Vec3, to: Vec3, view: [Vec3, Vec3, number, number]): CameraMove {
  return { from, to, lookFrom: view[0], lookTo: view[1], lens: view[2], offset: view[3] }
}

const filmMoves: Record<string, CameraMove> = {
  '342-foule': cameraMove(
    [-102.25, 2.48, 91.25],
    [-101.03, 2.55, 92],
    [[-10, 17, 1], [-9, 19, 0], 51, -0.06],
  ),
  '342-ecran': movements.port,
  '342-port': movements.port,
  '359-paquebot': movements.liner,
  '359-elan': movements.departure,
  '378-houle': movements.panel,
  '369-paquebot': cameraMove(
    [-14, 50.5, 23.8],
    [-10, 50.3, 21.3],
    [[3, 47, 0], [4, 47.1, 0], 49, 0],
  ),
  '383-sortie': cameraMove([26, 13, 51], [29, 9.5, 57], [[17, 7, 28], [20, 5.4, 31], 47, -0.045]),
  '383-distance': cameraMove(
    [115, 4.1, 138],
    [124, 3.6, 153],
    [[-5, 14, 0], [-9, 12, 0], 44, 0.06],
  ),
  '412-flanc': cameraMove([9, 2.9, 51], [21, 3.3, 55], [[12, 13, 10], [2, 12, 9], 48, 0]),
  '419-passerelles': cameraMove(
    [93, 140, -114],
    [83, 148, -109],
    [[25, 115, -62], [22, 111.5, -63], 43, 0.025],
  ),
  '417-loin': cameraMove(
    [-252, 13, 298],
    [-379, 17, 434],
    [[-8, 10, 0], [-72, 12, -9], 42, -0.055],
  ),
}

function chooseMotion(frame: PilotFrame): CameraMove {
  if (!frame.full) return movements[frame.look as keyof typeof movements]
  const custom = filmMoves[frame.panel.id]
  if (custom) return custom
  const { eye, aim, lens, offset = 0 } = frame.panel
  const travel = Math.max(2, Math.hypot(eye[0] - aim[0], eye[2] - aim[2]) * 0.075)
  return cameraMove(
    eye,
    [eye[0] + travel * 0.57, eye[1] + 1.15, eye[2] - travel],
    [aim, [aim[0] - travel * 0.3, aim[1] + 0.55, aim[2]], lens, offset],
  )
}

export function pilotMotion(frame: PilotFrame, camera: THREE.PerspectiveCamera) {
  const motion = chooseMotion(frame)
  const t = frame.local
  const progress = settle(t, frame.seconds)
  camera.position.copy(eye.fromArray(motion.from).lerp(end.fromArray(motion.to), progress))
  if (frame.look === 'panel' || frame.look === 'rescue') {
    camera.position.y += 0.26 * Math.sin(t * 1.54)
    camera.position.z += 0.14 * Math.sin(t * 1.03)
  }
  camera.lookAt(aim.fromArray(motion.lookFrom).lerp(end.fromArray(motion.lookTo), progress))
  if (frame.panel.id === '383-distance') camera.rotateZ(0.037 * Math.sin(t * 1.2))
  camera.fov = motion.lens
  const { width, height } = camera.view!
  camera.setViewOffset(width, height, motion.offset * width, 0, width, height)
  camera.updateMatrixWorld()
}

function surfaceGlint(grade: CanvasRenderingContext2D, amount: number) {
  if (amount < 0.02) return
  const { width, height } = grade.canvas
  const x = width * 0.596
  const y = height * 0.302
  const light = grade.createRadialGradient(x, y, 0, x, y, width * 0.127)
  light.addColorStop(0, `rgba(255,251,227,${amount})`)
  light.addColorStop(0.14, `rgba(253,245,219,${amount * 0.62})`)
  light.addColorStop(0.42, `rgba(253,245,219,${amount * 0.13})`)
  light.addColorStop(1, 'transparent')
  grade.fillStyle = light
  grade.fillRect(x - width * 0.13, y - width * 0.13, width * 0.26, width * 0.26)
}

const lensDrops = [
  [0.19, 0.29, 0.013, 0.03],
  [0.72, 0.22, 0.009, 0.12],
  [0.91, 0.46, 0.021, 0],
  [0.52, 0.67, 0.007, 0.22],
  [0.12, 0.75, 0.011, 0.31],
] as const

function drainLens(grade: CanvasRenderingContext2D, source: HTMLCanvasElement, time: number) {
  const { width, height } = grade.canvas
  for (const [left, top, size, delay] of lensDrops) {
    const age = time - delay
    if (age <= 0 || age > 1.55) continue
    const x = width * (left + 0.015 * age)
    const y = height * (top + 0.24 * age * age)
    const radius = width * size
    grade.save()
    grade.globalAlpha =
      THREE.MathUtils.smoothstep(age, 0, 0.08) * (1 - THREE.MathUtils.smoothstep(age, 0.58, 1.55))
    grade.beginPath()
    grade.ellipse(x, y, radius, radius * (1.12 + 0.5 * age), 0.09, 0, Math.PI * 2)
    grade.clip()
    grade.drawImage(
      source,
      x - radius * 2.2,
      y - radius * 1.6,
      radius * 1.2,
      radius * 2.1,
      x - radius,
      y - radius * 2,
      radius * 2,
      radius * 4,
    )
    const edge = grade.createLinearGradient(x, y - radius, x, y + radius)
    edge.addColorStop(0, 'rgba(125,200,215,0.38)')
    edge.addColorStop(0.55, 'transparent')
    edge.addColorStop(1, 'rgba(3,18,31,0.44)')
    grade.fillStyle = edge
    grade.fillRect(x - radius, y - radius * 2, radius * 2, radius * 4)
    grade.restore()
  }
}

export function pilotGrade(
  frame: PilotFrame,
  grade: CanvasRenderingContext2D,
  { source, submerged }: { source: HTMLCanvasElement; submerged: boolean },
) {
  const { width, height } = grade.canvas
  if (frame.full && frame.panel.screen) {
    const margin = 1 - settle(frame.local, frame.seconds)
    const inset = 9 + margin * 101
    grade.fillStyle = '#202f38'
    grade.fillRect(0, 0, width, height)
    grade.drawImage(source, inset, inset * 0.57, width - 2 * inset, height - 1.14 * inset)
  } else grade.drawImage(source, 0, 0)

  if (submerged) {
    const depth = grade.createLinearGradient(0, 0, 0, height)
    depth.addColorStop(0, 'rgba(27, 108, 128, 0.15)')
    depth.addColorStop(1, 'rgba(1, 21, 33, 0.72)')
    grade.fillStyle = depth
    grade.fillRect(0, 0, width, height)
  } else if (frame.full && frame.panel.id === '383-distance') {
    drainLens(grade, source, frame.local - film.cues.resurface)
  }
  if (frame.look === 'panel') surfaceGlint(grade, panelEffects(frame).glint * 0.78)
  const closing = settle(frame.time - (frame.duration - 1.1), 1.1)
  if (closing > 0) {
    grade.fillStyle = `rgba(5, 11, 16, ${closing ** 1.35})`
    grade.fillRect(0, 0, width, height)
  }
}

export function panelEffects(frame: PilotFrame) {
  const cues = frame.full ? film.cues : config.cues
  const glint = Math.exp(-((frame.local - 0.29) ** 2) / 0.064)
  const wave = Math.exp(-((frame.local - cues.bowBreak) ** 2) / 0.38)
  const near = Math.exp(-((frame.local - cues.gullPass) ** 2) / 1.5)
  return { glint, wave, near, breakTime: cues.bowBreak }
}
