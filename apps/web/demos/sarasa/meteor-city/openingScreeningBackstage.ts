import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { namedSupporting } from './cast/namedSupporting'
import { addInvitationActor } from './openingInvitationStreet'
import { express } from './openingScreeningDay'

export function prepareBackstage(scene: THREE.Scene, includeKuroro: boolean) {
  const paku = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find((it) => it.id === 'pakunoda')!,
      'child',
    ),
  )
  const salassa = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sarasa')!),
  )
  const sheera = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sheila')!),
  )
  const kuroro = includeKuroro
    ? addInvitationActor(
        scene,
        buildFounder(
          foundersKuroro.find((it) => it.id === 'chrollo-lucilfer')!,
          'child',
        ),
      )
    : null
  return { paku, sheera, salassa, kuroro }
}

type Backstage = ReturnType<typeof prepareBackstage>

export function playBackstage(
  group: Backstage,
  t: number,
  marks: {
    booth: boolean
    visible: boolean
    soundCut?: number
    voice: readonly (number | undefined)[]
  },
) {
  const { booth, visible, voice, soundCut } = marks
  const { paku, sheera, kuroro, salassa } = group
  const actors = [
    { actor: paku, x: -0.75, z: booth ? -0.34 : 0.22, yaw: 0.77, jaw: voice[6] },
    { actor: salassa, x: -0.08, z: booth ? 0.24 : 0.49, yaw: -0.25, jaw: voice[9] },
    { actor: sheera, x: 0.65, z: 0.09, yaw: -0.88, jaw: voice[8] },
    { actor: kuroro, x: -0.2, z: -0.34, yaw: 0.12, jaw: voice[2] },
  ]
  for (const [index, { actor, x, z, yaw, jaw }] of actors.entries()) {
    if (!actor) continue
    const { cast } = actor
    const { model } = cast
    model.root.visible = visible
    if (!visible) continue
    const cut = soundCut ?? 10.83
    const delay = [0.09, 0.01, 0.19, 0.075][index]
    const glow = THREE.MathUtils.smoothstep(t, cut - 3.0, cut - 1.4)
    const hush = THREE.MathUtils.smoothstep(t, cut + delay, cut + delay + 0.26)
    const check = hush * THREE.MathUtils.smoothstep(t, cut + 1.12 + delay, cut + 2.13 + delay)
    const spread = soundCut !== undefined && !booth
    const besideProjector = booth && actor === sheera
    model.root.position.set(
      besideProjector
        ? 0.71
        : x + (booth ? -0.79 : -4.94) + (spread ? [-0.29, -0.19, 0.32, 0.4][index] : 0),
      booth ? 3.024 : 1.06,
      besideProjector ? 12.94 : z + (booth ? 13.72 : -10.73) + (spread && index === 3 ? 0.33 : 0),
    )
    model.root.rotation.y = besideProjector ? -0.9 : booth ? (index === 0 ? 1.69 : 2.2) : yaw
    model.animate(320 + t, 'idle', {
      motion(rig) {
        rig.head.rotation.y += booth
          ? -0.37 - 0.12 * index
          : (0.3 * glow - 0.67 * hush) * (1 - 0.6 * check) +
            [0.64, -0.55, 0.5, -0.71][index] * check
        rig.head.rotation.x += booth ? 0.1 : -0.14 * glow - 0.18 * hush + 0.13 * check
        rig.torso.rotation.x += booth ? 0.04 : 0.13 * glow - 0.15 * hush
        rig.arms[1].rotation.x -= booth
          ? 0.13
          : 0.55 * glow * (1 - hush) + (index === 3 ? 0.27 : 0.09) * hush * (1 - check)
        model.joints.elbows[1].rotation.x -= booth ? 0.26 : 0.67 * glow * (1 - hush)
      },
    })
    settleOn(model.root, model.joints.feet, booth ? 3.024 : 1.06)
    express(actor, 60 + t, {
      jaw: booth ? 0 : (jaw ?? 0) + hush * (0.4 - 0.2 * check),
      eye: 0.89 + 0.39 * hush,
      brow: 0.62 * hush,
      smile: booth ? 0.05 : 0.2 + 0.46 * glow - 0.54 * hush,
    })
  }
}
