import {
  HATSU_VISUAL_SIGNATURE_BY_KIND,
  type HatsuInteractionKind,
  type HatsuProfile,
} from '$lib/nen/hatsuRegistry'

export type VoyageSubject = 'ship' | 'boat'
export type VoyagePoint = [x: number, y: number, visible: number]
export type VoyageTrack = { fps: number; frames: VoyagePoint[][] }
export type VoyageReaction =
  'pull' | 'bind' | 'impact' | 'portal' | 'smoke' | 'scan' | 'resonance' | 'mark'

const byKind: Partial<Record<HatsuInteractionKind, VoyageReaction>> = {
  elastic: 'pull',
  'chain-bind': 'bind',
  stitch: 'bind',
  portal: 'portal',
  teleport: 'portal',
  'door-network': 'portal',
  'diffusive-smoke': 'smoke',
  blast: 'impact',
  impact: 'impact',
  barrage: 'impact',
  windup: 'impact',
  'remote-strike': 'impact',
  melody: 'resonance',
  rhythm: 'resonance',
  dowsing: 'scan',
  future: 'scan',
  decipher: 'scan',
  surveillance: 'scan',
  scout: 'scan',
}

export function reactionFor(profile: HatsuProfile): VoyageReaction {
  const reaction = byKind[profile.kind]
  if (reaction) return reaction
  const { motion } = HATSU_VISUAL_SIGNATURE_BY_KIND[profile.kind]
  if (motion === 'scan') return 'scan'
  if (motion === 'strike') return 'impact'
  if (motion === 'coil') return 'bind'
  return 'mark'
}

export function preferredSubject(reaction: VoyageReaction): VoyageSubject {
  return ['pull', 'bind', 'impact'].includes(reaction) ? 'boat' : 'ship'
}

export function voyageTether(points: VoyagePoint[], coverage: number) {
  const limit = Math.max(2, Math.ceil(points.length * coverage))
  let previousVisible = false
  const path: string[] = []
  for (const [x, y, visible] of points.slice(0, limit)) {
    if (visible) path.push(`${previousVisible ? 'L' : 'M'}${x} ${y}`)
    previousVisible = Boolean(visible)
  }
  return path.join(' ')
}

type ReactionPose = {
  age: number
  reaction: VoyageReaction
  target: VoyagePoint
  subject: VoyageSubject
}

export function drawVoyageReaction(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  { age, reaction, target, subject }: ReactionPose,
) {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas
  context.clearRect(0, 0, width, height)
  const [x, y, visible] = target
  if (!visible || video.readyState < 2) return
  const reach = subject === 'boat' ? 1 : 0.62
  const shove = Math.min(1, age * 5) * Math.sin(age * 7) * Math.exp(-1.85 * age)
  const moving = {
    pull: [-20 * Math.min(1, age * 4) + 10 * shove, 7 * shove],
    impact: [45 * shove, -23 * shove],
    bind: [0, -6 * shove],
    portal: [10 * shove, -18 * shove],
    smoke: [0, 0],
    scan: [0, 0],
    resonance: [0, 5 * Math.sin(age * 2.5)],
    mark: [0, 0],
  }[reaction]
  if (!moving.some(Boolean)) return
  const rx = subject === 'boat' ? 245 : 210
  const ry = subject === 'boat' ? 120 : 123
  context.save()
  context.translate(x, y)
  context.scale(1, ry / rx)
  context.drawImage(
    video,
    ((x - rx) * video.videoWidth) / width,
    ((y - ry) * video.videoHeight) / height,
    (2 * rx * video.videoWidth) / width,
    (2 * ry * video.videoHeight) / height,
    -rx + moving[0] * reach,
    -rx + moving[1] * reach,
    2 * rx,
    2 * rx,
  )
  const feather = context.createRadialGradient(0, 0, rx * 0.43, 0, 0, rx)
  feather.addColorStop(0, '#fff')
  feather.addColorStop(1, '#fff0')
  context.globalCompositeOperation = 'destination-in'
  context.fillStyle = feather
  context.fillRect(-2 * rx, -2 * rx, 4 * rx, 4 * rx)
  context.restore()
}
