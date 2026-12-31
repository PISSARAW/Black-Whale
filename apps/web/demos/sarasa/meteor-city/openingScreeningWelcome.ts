import * as THREE from 'three'
import {
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { addInvitationActor } from './openingInvitationStreet'
import { accent, pacePaku } from './openingInvitationMotion'
import { box } from './openingSet'

const { smoothstep } = THREE.MathUtils
const audienceProfiles = [
  'young-auditorium-spectator',
  'older-auditorium-spectator',
  'first-auditorium-volunteer',
]
const coats = [0x776b77, 0xa68059, 0x647b71, 0x856155, 0x797951, 0x56697d, 0xb58a76]
const places = [
  [-2.57, 0.5],
  [-1.56, 1.26],
  [-2.2, 1.67],
  [-2.92, 1.26],
  [-2.96, 2.17],
  [-0.91, 1.48],
  [-0.41, 1.61],
  [0.24, 1.46],
  [0.82, 2.12],
  [1.32, 1.74],
  [1.62, 2.7],
  [-1.31, 2.4],
  [-0.63, 2.54],
  [0.23, 2.76],
] as const

export function prepareScreeningCrowd(scene: THREE.Scene) {
  return places.map(([endX, endZ], index) => {
    const source = ensembleSupporting.find(
      (entry) => entry.id === audienceProfiles[index % audienceProfiles.length],
    )!
    const { cast } = addInvitationActor(
      scene,
      buildSupporting({
        ...source,
        id: `projection-child-${index}`,
        profile: {
          ...source.profile,
          height: 0.68 + (index % 5) * 0.04,
          jacket: coats[index % coats.length],
          signatures: [],
        },
      }),
    )
    const lane = [-1.36, -0.83, -0.19, 0.24, 1.41][index % 5]
    const start = 3.67 + Math.floor(index / 5) * 0.37 + (index % 3) * 0.16
    const throughGate = 5.85 + Math.floor(index / 5) * 0.49 + (index % 3) * 0.1
    const end = 8.27 + (index % 5) * 0.31 + Math.floor(index / 5) * 0.19
    const route = {
      keys: [
        [start, lane, 8.5 + (throughGate - 5.85) * 1.9, 0, -1.85],
        [throughGate, lane, 4.65, 0, -1.95],
        [end - 0.34, endX, endZ + 0.31, 0, -0.54],
        [end, endX, endZ, 0, 0],
      ],
      contacts: Array.from(
        { length: 28 },
        (_, step) => start + (0.25 + (index % 4) * 0.012) * step,
      ),
      rush: [start, start + 0.22, throughGate + 0.34, end - 0.3],
      heading: [Math.PI, Math.atan2(-1.5 - endX, -0.31 - endZ)],
    } as const
    return { cast, route, end }
  })
}

export function playScreeningCrowd(crowd: ReturnType<typeof prepareScreeningCrowd>, t: number) {
  crowd.forEach(({ cast, route, end }, index) => {
    cast.model.root.visible = t >= 4.7 && t < 20
    if (!cast.model.root.visible) return
    pacePaku(cast, t, { route, glance: 0.24 * smoothstep(t, end - 0.36, end + 0.54) })
    const interest = accent(t, [end - 0.14, end + 0.42, 11.6 + index * 0.07, 13.55])
    const hand = (index + 1) % 2
    cast.rig.head.rotation.x -= 0.19 * interest
    cast.rig.arms[hand].rotation.x -= (0.51 + (index % 3) * 0.14) * interest
    cast.model.joints.elbows[hand].rotation.x -= 0.56 * interest
    const notice = smoothstep(t - index * 0.055, 14.55, 15.4)
    cast.rig.head.rotation.y += ((index % 3) - 1) * 0.26 * notice
  })
}

export function prepareCookieRush(crowd: ReturnType<typeof prepareScreeningCrowd>) {
  const marks = [
    [-1.22, 1.71],
    [-0.69, 2.26],
    [-0.06, 1.52],
    [0.48, 2.01],
    [1.01, 1.52],
    [1.57, 2.01],
    [2.09, 1.37],
    [2.67, 1.93],
  ] as const
  return marks.map(([x, z], index) => {
    const start = 11.43 + (index % 4) * 0.093 + Math.floor(index / 4) * 0.15
    const end = 12.78 + (index % 3) * 0.17 + Math.floor(index / 4) * 0.08
    const side = x - 0.78
    const yaw = Math.atan2(-side, -z)
    const route = {
      keys: [
        [start, x + 0.26 * side, z + 2.74, -0.17 * side, -1.85],
        [end - 0.34, x + 0.12 * side, z + 0.39, -0.2 * side, -1.16],
        [end, x, z, 0, 0],
      ],
      contacts: Array.from(
        { length: 10 },
        (_, step) => start + (0.24 + (index % 3) * 0.014) * step,
      ),
      rush: [start, start + 0.23, end - 0.19, end + 0.11],
      heading: [yaw, yaw],
    } as const
    const gathering =
      index < 3
        ? {
            ...route,
            keys: [
              [13.66, x, z, 0, 0],
              [15.79 + index * 0.21, -2.72 + index * 0.32, 0.62 + index * 0.3, 0, 0],
            ] as const,
            contacts: Array.from({ length: 10 }, (_, step) => 13.66 + step * 0.34),
            heading: [yaw, 1.89] as const,
          }
        : route
    return { cast: crowd[index].cast, route, gathering, start, end }
  })
}

export function playCookieRush(crowd: ReturnType<typeof prepareCookieRush>, t: number) {
  crowd.forEach(({ cast, route, gathering, start, end }, index) => {
    if (t < 10.97) return
    cast.model.root.visible = true
    pacePaku(cast, t, { route: t < 13.66 ? route : gathering, glance: 0 })
    const wave =
      0.76 * smoothstep(t, start - 0.07, start + 0.25) + 0.24 * smoothstep(t, end - 0.55, end)
    const reach = wave * (1 - 0.9 * smoothstep(t, 13.4 + index * 0.06, 14.72 + index * 0.06))
    const cheer = Math.sin(t * 15 + index * 1.95)
    for (const [side, signed] of [-1, 1].entries()) {
      const shoulder = cast.rig.arms[side]
      shoulder.rotation.x = THREE.MathUtils.lerp(
        shoulder.rotation.x,
        -2.4 + 0.16 * cheer * signed,
        reach,
      )
      shoulder.rotation.z += signed * (0.14 + 0.08 * cheer) * reach
      cast.model.joints.elbows[side].rotation.x *= 1 - 0.65 * reach
    }
    cast.rig.head.rotation.x -= 0.19 * reach
  })
}

export function dressScreeningRizole({ rig }: CastModel) {
  function fabric(shape: Array<[number, number]>, tint: number) {
    return new THREE.Mesh(
      new THREE.LatheGeometry(
        shape.map(([radius, y]) => new THREE.Vector2(radius, y)),
        40,
      ),
      new THREE.MeshStandardMaterial({ color: tint, side: THREE.DoubleSide, roughness: 0.92 }),
    )
  }
  const cap = fabric(
    [
      [0, 0.15],
      [0.236, 0.15],
      [0.264, 0.185],
      [0.247, 0.243],
      [0.169, 0.292],
      [0, 0.308],
    ],
    0x564350,
  )
  cap.scale.z = 0.91
  cap.rotation.z = -0.055
  rig.head.add(cap)
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.221, 0.015, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xc3a574 }),
  )
  band.rotation.x = Math.PI / 2
  band.position.y = 0.171
  band.scale.y = 0.9
  rig.head.add(band)
  const mantle = fabric(
    [
      [0.27, 0.21],
      [0.29, 0.24],
      [0.196, 0.3],
      [0.15, 0.328],
    ],
    0xbba389,
  )
  mantle.scale.z = 0.66
  rig.torso.add(mantle)
  const robe = fabric(
    [
      [0.32, -0.71],
      [0.29, -0.51],
      [0.255, -0.2],
      [0.235, 0.1],
    ],
    0x635265,
  )
  robe.scale.z = 0.74
  rig.pelvis.add(robe)
  const stole = new THREE.MeshStandardMaterial({ color: 0xc4a36f, roughness: 0.87 })
  for (const sign of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.039, 0.58, 0.019), stole)
    strip.position.set(sign * 0.139, -0.27, 0.185)
    strip.rotation.z = sign * 0.065
    rig.pelvis.add(strip)
  }
}

export function cookieTray(round = false) {
  const tray = new THREE.Group()
  if (round) {
    tray.name = 'panier-rond-de-biscuits'
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.253, 0.205, 0.093, 40),
      new THREE.MeshStandardMaterial({ color: 0x785132, roughness: 0.94 }),
    )
    basket.position.y = -0.027
    tray.add(basket)
    const wicker = [0xbb8b57, 0x93643d].map(
      (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.93 }),
    )
    for (let band = 0; band < 7; band++) {
      const weave = new THREE.Mesh(
        new THREE.TorusGeometry(0.207 + 0.0075 * band, band === 6 ? 0.012 : 0.0045, 6, 40),
        wicker[band % 2],
      )
      weave.rotation.x = Math.PI / 2
      weave.position.y = -0.067 + 0.015 * band
      tray.add(weave)
    }
    for (let stitch = 0; stitch < 30; stitch++) {
      const turn = (stitch * Math.PI) / 15
      const points = [0, 1, 2, 3, 4, 5].map((row) => {
        const angle = turn + 0.022 * (row % 2 ? 1 : -1)
        const radius = 0.213 + 0.0078 * row
        return new THREE.Vector3(
          Math.cos(angle) * radius,
          -0.064 + 0.016 * row,
          Math.sin(angle) * radius,
        )
      })
      const strand = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 9, 0.0041, 4, false),
        wicker[(stitch + 1) % 2],
      )
      tray.add(strand)
    }
  } else {
    tray.add(box([0.49, 0.036, 0.32], [0, -0.02, 0], 0x805034))
    for (const x of [-0.24, 0.24]) tray.add(box([0.023, 0.069, 0.32], [x, 0.009, 0], 0x94613a))
    for (const z of [-0.154, 0.154]) tray.add(box([0.49, 0.052, 0.023], [0, 0.006, z], 0x94613a))
  }
  const dough = new THREE.CylinderGeometry(0.044, 0.046, 0.013, 13)
  const baked = [0xc98d53, 0xdeab66, 0xac6f3a].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.87 }),
  )
  const chips = new THREE.SphereGeometry(0.005, 5, 4)
  const chocolate = new THREE.MeshStandardMaterial({ color: 0x54352e })
  for (let i = 0; i < 12; i++) {
    const cookie = new THREE.Mesh(dough, baked[i % baked.length])
    if (round) {
      const theta = i < 8 ? (i * Math.PI) / 4 : ((i - 8) * Math.PI) / 2 + 0.39
      const radius = i < 8 ? 0.165 : 0.07
      cookie.position.set(
        Math.cos(theta) * radius,
        0.029 + (i % 3) * 0.009,
        Math.sin(theta) * radius,
      )
      cookie.rotation.x = 0.13 * Math.sin(i * 2.7)
    } else cookie.position.set(((i % 4) - 1.5) * 0.101, 0.012, (Math.floor(i / 4) - 1) * 0.09)
    cookie.rotation.y = i * 0.83
    for (let chip = 0; chip < 4; chip++) {
      const crumb = new THREE.Mesh(chips, chocolate)
      crumb.position.set(0.021 * Math.cos(chip * 1.7), 0.008, 0.024 * Math.sin(chip * 1.7))
      cookie.add(crumb)
    }
    if (i === 5) cookie.name = 'cookie-offered-by-phinks'
    if (i === (round ? 1 : 11)) cookie.name = 'cookie-to-share'
    tray.add(cookie)
  }
  return tray
}
