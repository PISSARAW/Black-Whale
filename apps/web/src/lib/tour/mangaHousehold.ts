import type { Group, BufferGeometry } from 'three'
import type { MangaHairKit } from './mangaHair'
import type { HumanHeadBuild } from './humanHead'
import { mangaScalpGeometry } from './mangaScalp'
import { mergeHumanDetails } from './humanDetailGeometry'

type Hair = (kit: MangaHairKit) => void

// Sideswept fringes: part, height above the crown, and drop over the temple.
function parted(part: number, lift: number, drop: number): Hair {
  return (kit) => {
    kit.parts.push(mangaScalpGeometry(kit))
    for (const sign of [-1, 1])
      for (let i = 0; i < 10; i++) {
        const t = i / 9,
          x = sign * (0.149 + 0.017 * Math.sin(t * Math.PI))
        kit.lock({
          width: 0.033,
          depth: 0.019,
          points: [
            [part, 0.213, 0.082 - t * 0.13],
            [
              part * 0.55 + x * 0.53,
              0.215 + lift * (1 - sign * part * 6) - t * 0.045,
              0.155 - t * 0.18,
            ],
            [x, 0.144 + lift * 0.35 - t * 0.048, 0.109 - t * 0.2],
            [x * (1.02 + t * 0.1), 0.124 - drop - t * 0.079, 0.05 - t * 0.17],
          ],
        })
      }
  }
}

function tails(kit: MangaHairKit, curls: boolean) {
  parted(curls ? 0.044 : 0, 0.012, 0.07)(kit)
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const t = i / 7
      if (curls)
        kit.parts.push(
          new kit.THREE.SphereGeometry(0.044, 12, 8).translate(
            s * (0.126 + 0.048 * Math.sin(i * 2.4)),
            -0.061 - 0.092 * t,
            -0.076 + 0.037 * Math.cos(i),
          ),
        )
      else
        kit.lock({
          width: 0.026,
          depth: 0.021,
          points: [
            [s * 0.099, -0.059, -0.11],
            [s * (0.138 + t * 0.026), -0.117, -0.114],
            [s * (0.17 + 0.034 * t), -0.166, -0.093],
            [s * (0.14 + 0.052 * t), -0.24 - t * 0.03, -0.05],
          ],
        })
    }
}

function crop(kit: MangaHairKit, broad: boolean) {
  const { THREE, parts } = kit
  const w = broad ? 0.17 : 0.053
  parts.push(new THREE.SphereGeometry(1, 28, 12).scale(w, 0.041, 0.163).translate(0, 0.209, -0.007))
  for (let i = -6; i <= 6; i++) {
    const x = (i * w) / 7
    kit.lock({
      width: w / 6,
      depth: 0.022,
      points: [
        [x, 0.147, 0.122],
        [x * 1.1, 0.238, 0.115],
        [x * 1.13, 0.24, -0.016],
        [x, 0.139, -0.132],
      ],
    })
  }
}

export const householdHair: Record<string, Hair> = {
  mizuri: ({ THREE, parts }) => {
    parts.push(
      new THREE.CylinderGeometry(0.206, 0.217, 0.015, 32).scale(1, 1, 1.12).translate(0, 0.068, 0),
    )
  },
  giuliano: (kit) => {
    parted(0, 0.032, 0.17)(kit)
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++)
        kit.lock({
          width: 0.034,
          depth: 0.014,
          points: [
            [side * 0.024, 0.215, 0.1],
            [side * (0.04 + i * 0.025), 0.196, 0.164],
            [side * (0.053 + i * 0.03), 0.124, 0.193],
            [side * (0.024 + i * 0.04), 0.025 + i * 0.009, 0.187],
          ],
        })
  },
  sandra: parted(0.012, 0.008, 0.088),
  roccoli: (kit) => {
    parted(0, 0.018, 0.215)(kit)
    kit.parts.push(
      new kit.THREE.SphereGeometry(1, 20, 16).scale(0.161, 0.174, 0.11).translate(0, 0.003, -0.102),
    )
  },
  naipei: (kit) => {
    parted(0, 0.002, 0.088)(kit)
    for (let i = -5; i <= 5; i++)
      kit.lock({
        width: 0.018,
        depth: 0.011,
        points: [
          [i * 0.02, 0.196, 0.05],
          [i * 0.022, 0.149, 0.143],
          [i * 0.022, 0.111, 0.169],
          [i * 0.023, 0.085 + 0.008 * (i % 2), 0.178],
        ],
      })
  },
  ridge: (kit) => crop(kit, false),
  nipaper: (kit) => crop(kit, true),
  bharate: (kit) => crop(kit, true),
  heisen: ({ THREE, parts }) => {
    for (const side of [-1, 1])
      parts.push(
        new THREE.SphereGeometry(1, 16, 10)
          .scale(0.034, 0.091, 0.11)
          .translate(0.153 * side, 0.066, -0.03),
      )
  },
  komiya: (kit) => tails(kit, false),
  toneaster: (kit) => tails(kit, true),
  pitakusu: parted(0.062, 0.048, 0.15),
  scairt: parted(0.053, 0.074, 0.042),
  lizlura: parted(-0.047, 0.015, 0.076),
  nugui: parted(0.098, 0.03, 0.063),
  mandam: parted(0.094, 0.082, 0.046),
  ryubihhi: parted(0.056, 0.026, 0.186),
  bachaem: parted(0, 0.021, 0.093),
  hyuga: parted(0.094, 0.042, 0.126),
  guerimori: parted(-0.046, 0.028, 0.063),
  rice: parted(0.062, 0.014, 0.056),
  tagenpaku: parted(-0.067, 0.01, 0.04),
  javietti: parted(0.089, 0.008, 0.062),
  odessa: parted(0.091, 0.001, 0.038),
  cavic: parted(0.062, 0.031, 0.064),
  'unma-room-woman-01': (kit) => {
    parted(0, 0.009, 0.071)(kit)
    kit.parts.push(
      new kit.THREE.SphereGeometry(1, 24, 16)
        .scale(0.161, 0.183, 0.125)
        .translate(0, 0.044, -0.074),
    )
    kit.parts.push(new kit.THREE.SphereGeometry(0.086, 20, 12).translate(0, 0.054, -0.168))
  },
}

const marks: Record<string, string> = {
  wolfe: 'lines',
  ridge: 'lines',
  bladge: 'freckles',
  kako: 'freckles',
  pitakusu: 'folds',
  fukataki: 'folds',
  mandam: 'folds',
  nugui: 'folds',
  chiyamasi: 'folds',
  deruboro: 'folds',
  vantine: 'folds',
  bharate: 'folds',
  mizuri: 'helmet',
  anzel: 'fringe',
}

function details(kit: HumanHeadBuild['THREE'], kind: string) {
  const parts: BufferGeometry[] = []
  if (kind === 'helmet')
    return new kit.SphereGeometry(0.205, 36, 16, 0, Math.PI * 2, 0, 1.52)
      .scale(1, 0.99, 1.1)
      .translate(0, 0.065, 0)
  if (kind === 'fringe')
    return new kit.SphereGeometry(1, 24, 16)
      .scale(0.119, 0.202, 0.045)
      .rotateZ(-0.62)
      .translate(-0.077, 0.09, 0.181)
  for (const s of [-1, 1]) {
    if (kind === 'freckles')
      for (const [x, y] of [
        [0.043, -0.043],
        [0.062, -0.031],
        [0.078, -0.051],
        [0.089, -0.035],
        [0.058, -0.06],
      ] as const)
        parts.push(new kit.SphereGeometry(0.0048, 8, 6).translate(s * x, y, 0.174))
    if (kind === 'lines')
      parts.push(
        new kit.CylinderGeometry(0.007, 0.003, 0.119, 8).translate(s * 0.071, -0.081, 0.172),
      )
    if (kind === 'folds')
      for (const [x, y, length, angle] of [
        [0.056, -0.092, 0.06, 0.36],
        [0.071, -0.025, 0.032, -0.18],
        [0.088, -0.03, 0.024, -0.36],
      ] as const)
        parts.push(
          new kit.CylinderGeometry(0.0019, 0.0007, length, 6)
            .rotateZ(s * angle)
            .translate(s * x, y, 0.173),
        )
  }
  return mergeHumanDetails(parts)
}

// Keep the panel-style nose and lip strokes local to the newly documented cast.
const household = new Set([
  'giuliano',
  'ridge',
  'scairt',
  'erikkusu',
  'gidal',
  'lisamsetta',
  'meshush',
  'mozbe',
  'muhahahasare',
  'zomeesa',
  'nugui',
  'mandam',
  'sandra',
  'anesuto',
  'anzel',
  'bachaem',
  'beeta',
  'bharate',
  'bladge',
  'bucket',
  'burvena',
  'butch',
  'cavic',
  'chiyamasi',
  'deruboro',
  'famule',
  'fukataki',
  'furichosefu',
  'gadeau',
  'gihoruto',
  'guerimori',
  'heisen',
  'hignori',
  'himonce',
  'hyuga',
  'javietti',
  'kako',
  'kitokattamu',
  'kobihi',
  'komiya',
  'konattsu',
  'kontasutin',
  'koroabde',
  'laroc',
  'lizlura',
  'macne',
  'madwig',
  'mizaurouno',
  'momiita',
  'moswana',
  'nadaasu',
  'nagmum',
  'naikeru',
  'naipei',
  'nikoraurusu',
  'vict',
  'nipaper',
  'nukuocon',
  'odessa',
  'orzny',
  'pitakusu',
  'reuen',
  'rice',
  'roccoli',
  'ryoji',
  'ryubihhi',
  'sumidori',
  'tagenpaku',
  'taler',
  'toneaster',
  'tuffdy',
  'umanma',
  'vantine',
  'wolfe',
  'yushohi',
  'mizuri',
])

function portraitInk(build: HumanHeadBuild, head: Group) {
  const { THREE, geometry, profile, materials } = build
  const size = profile.faceFeatures?.nose ?? 1
  const mouth = head.getObjectByName('face-mouth')
  if (mouth) mouth.scale.y = 2.2
  const nose = new THREE.Mesh(
    geometry(THREE, 'household-nose:' + size, () => {
      const line = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.011 * size, -0.025, 0.173),
        new THREE.Vector3(-0.015 * size, -0.047, 0.18),
        new THREE.Vector3(0.001, -0.059, 0.19),
        new THREE.Vector3(0.012 * size, -0.055, 0.18),
      ])
      return new THREE.TubeGeometry(line, 12, 0.0027, 5, false)
    }),
    materials.ink,
  )
  nose.name = 'household-nose'
  head.add(nose)
}

export function addHouseholdDetails(build: HumanHeadBuild, head: Group) {
  if (household.has(build.profile.likeness ?? '')) portraitInk(build, head)
  const kind = marks[build.profile.likeness ?? '']
  if (!kind) return
  const { THREE, geometry, materials } = build
  const mesh = new THREE.Mesh(
    geometry(THREE, 'household:' + kind, () => details(THREE, kind)),
    materials.ink,
  )
  mesh.name = 'household-' + kind
  head.add(mesh)
}
