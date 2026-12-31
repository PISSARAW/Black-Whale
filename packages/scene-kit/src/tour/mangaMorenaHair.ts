import type { MangaHairKit } from './mangaHair'
import type { HairLock } from './kurapikaGeometry'

const CROWN_CENTRE = 0.033
const CROWN_HEIGHT = 0.21
const CROWN_SEGMENTS = 96
const CROWN_ROWS = 24

function smoothEdge(angle: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (angle - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

function hairline(angle: number) {
  const temple = smoothEdge(angle, 0.18, 1.45) * 0.117
  const nape = smoothEdge(angle, 1.43, 2.47) * 0.084
  const part = Math.exp(-((angle / 0.115) ** 2)) * 0.011
  return 0.164 + part - temple - nape
}

/** Draw the edge itself so the centre part stays smooth between the forehead and temples. */
function fittedCrown({ THREE }: MangaHairKit) {
  const positions: number[] = []
  const uv: number[] = []
  const triangles: number[] = []
  const stride = CROWN_SEGMENTS + 1
  for (let row = 0; row <= CROWN_ROWS; row++) {
    const proportion = row / CROWN_ROWS
    for (let column = 0; column <= CROWN_SEGMENTS; column++) {
      const angle = (column / CROWN_SEGMENTS) * Math.PI * 2
      const front = Math.cos(angle)
      const edge = hairline(Math.abs(Math.atan2(Math.sin(angle), front)))
      const latitude = Math.acos((edge - CROWN_CENTRE) / CROWN_HEIGHT) * proportion
      const radial = Math.sin(latitude)
      const radiusZ = 0.177 + Math.max(0, front) * 0.044
      positions.push(
        Math.sin(angle) * radial * 0.178,
        CROWN_CENTRE + Math.cos(latitude) * CROWN_HEIGHT,
        front * radial * radiusZ - 0.003,
      )
      uv.push(column / CROWN_SEGMENTS, proportion)
      if (row === CROWN_ROWS || column === CROWN_SEGMENTS) continue
      const start = row * stride + column
      if (row > 0) triangles.push(start, start + stride, start + 1)
      triangles.push(start + 1, start + stride, start + stride + 1)
    }
  }
  const crown = new THREE.BufferGeometry()
  crown.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  crown.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  crown.setIndex(triangles)
  crown.computeVertexNormals()
  return crown
}

export function morenaFrontLocks(): HairLock[] {
  return [-1, 1].flatMap((side) => {
    const offset = side < 0 ? 0 : 0.025
    const shorter: HairLock = {
      width: 0.028,
      depth: 0.011,
      segments: 36,
      sides: 12,
      points: [
        [side * 0.034, 0.208, 0.133],
        [side * 0.104, 0.163, 0.161],
        [side * 0.151, 0.071, 0.157],
        [side * 0.163, -0.119, 0.139],
        [side * 0.164, -0.271 - offset, 0.167],
        [side * 0.145, -0.341 - offset, 0.205],
        [side * 0.113, -0.322 - offset, 0.229],
        [side * 0.099, -0.281 - offset, 0.236],
      ],
    }
    const longer: HairLock = {
      width: 0.036,
      depth: 0.015,
      segments: 42,
      sides: 12,
      points: [
        [side * 0.071, 0.184, 0.09],
        [side * 0.138, 0.126, 0.111],
        [side * 0.177, 0.03, 0.103],
        [side * 0.189, -0.178, 0.102],
        [side * 0.209, -0.374 - offset, 0.125],
        [side * 0.202, -0.457 - offset, 0.164],
        [side * 0.169, -0.477 - offset, 0.201],
        [side * 0.138, -0.423 - offset, 0.224],
      ],
    }
    return [longer, shorter]
  })
}

function backFall(kit: MangaHairKit) {
  const { THREE } = kit
  const profile = [
    [0.004, -1.131],
    [0.134, -1.12],
    [0.184, -1.079],
    [0.208, -0.983],
    [0.208, -0.748],
    [0.196, -0.428],
    [0.177, -0.147],
    [0.164, 0.082],
    [0.143, 0.174],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  kit.parts.push(new THREE.LatheGeometry(profile, 64, 1.24, Math.PI * 2 - 2.48).scale(1, 1, 0.87))
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const depth = 0.085 - i * 0.033
      kit.lock({
        width: 0.031,
        depth: 0.012,
        segments: 24,
        sides: 8,
        points: [
          [side * 0.11, 0.145, depth * 0.7],
          [side * 0.176, 0.005, depth - 0.009],
          [side * (0.203 - i * 0.003), -0.63, depth - 0.023],
          [side * (0.148 + i * 0.006), -1.13 + (i % 3) * 0.024, depth - 0.047],
        ],
      })
    }
  }
}

/** Long central part, continuous back fall and rounded, upturned collarbone locks. */
export function mangaMorenaHair(kit: MangaHairKit) {
  kit.parts.push(fittedCrown(kit))
  backFall(kit)
  for (const lock of morenaFrontLocks()) kit.lock(lock)
}
