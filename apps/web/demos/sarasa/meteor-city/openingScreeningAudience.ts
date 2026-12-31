import * as THREE from 'three'
import { prepareLapCloth } from './openingAuditoriumClothes'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { addInvitationActor } from './openingInvitationStreet'
import { crowdTypes } from './openingScreeningStart'

export function child(scene: THREE.Scene, name: string) {
  const founder = [...foundersKuroro, ...foundersUvo].find((item) => item.id === name)
  const model = founder
    ? buildFounder(founder, 'child')
    : buildSupporting(namedSupporting.find((item) => item.id === name)!)
  return addInvitationActor(scene, model)
}

export function auditoriumCrowd(scene: THREE.Scene) {
  const rowWidths: readonly (readonly number[])[] = [
    [-5.0, -3.8, -2.55, -1.75, -1.1, 0.98, 1.6, 2.3, 3.5, 4.9],
    [-5.7, -4.7, -3.45, -2.2, -1.15, 1.07, 2.05, 2.9, 3.9, 5.4],
    [-5.3, -3.9, -2.63, -1.54, -1.04, 1.07, 2.1, 3.18, 4.55],
    [-5.95, -4.8, -3.6, -2.1, -1.15, 1.02, 1.7, 3.05, 4.2],
    [-5.2, -3.8, -2.4, -1.08, 1.04, 2.13, 3.8, 5.14],
    ...Array.from({ length: 7 }, (_, row) =>
      [-5.5, -3.7, -1.48, 1.34, 3.2, 5.65].map((x) => x + ((row % 3) - 1) * 0.23),
    ),
  ]
  const principals = ['chrollo-lucilfer', 'pakunoda', 'sarasa', 'sheila'].map((name) =>
    child(scene, name),
  )
  const coats = [0x91857c, 0x7f875b, 0x917775, 0x61828a, 0x916a4f, 0x8881a2]
  return rowWidths.flatMap((xs, row) =>
    xs.map((x, index) => {
      const guest = crowdTypes[(row * 2 + index) % crowdTypes.length]
      const lead = row === 0 && index >= 2 && index < 6 ? principals[index - 2] : null
      const cast =
        lead?.cast ??
        buildSupporting(
          {
            ...guest,
            id: `audience-${row}-${index}`,
            profile: { ...guest.profile, jacket: coats[(index * 7 + row * 3) % coats.length] },
          },
          'seated',
        )
      if (!lead) scene.add(cast.model.root)
      const z = -5.13 + row * 1.49 + 0.065
      const level = (row + 1) * 0.252
      return {
        x,
        z,
        level,
        cast,
        lead,
        cloth: lead && prepareLapCloth(cast),
        phase: row * 0.52 + index * 0.29,
      }
    }),
  )
}
