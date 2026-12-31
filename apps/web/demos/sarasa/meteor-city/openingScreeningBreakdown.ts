import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { playBackstage, prepareBackstage } from './openingScreeningBackstage'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { addInvitationActor } from './openingInvitationStreet'
import { accent } from './openingInvitationMotion'
import { updateRangerArgument } from './openingRangerBroadcast'
import { hallCamera, playHall, prepareHall } from './openingScreeningStart'
import { express } from './openingScreeningDay'
import { prepareProjectionPassage } from './openingLiveProjectionCamera'

const { smoothstep, lerp } = THREE.MathUtils
const soundCut = 14
const footageStops = 17.5
const imageLost = 17.78
const boothCut = 18.21
type Voice = readonly (number | undefined)[]
type Hall = ReturnType<typeof prepareHall>
type Actor = ReturnType<typeof addInvitationActor>

function boy(hall: Hall, id: string) {
  return addInvitationActor(
    hall.room,
    buildFounder(
      [...foundersKuroro, ...foundersUvo, ...foundersMachi].find((actor) => actor.id === id)!,
      'child',
    ),
  )
}

function prepareAudience(hall: Hall) {
  const sharl = boy(hall, 'shalnark')
  const slot = hall.seats.find((seat) => seat.level < 0.26 && seat.x === 2.3)!
  slot.cast.model.root.removeFromParent()
  slot.cast = sharl.cast
  slot.lead = sharl
  const excited = hall.seats.find((seat) => seat.level < 0.26 && seat.x === 1.6)!
  const late = hall.seats.find((seat) => seat.level > 0.49 && seat.x === 1.07)!
  const recognized = addInvitationActor(hall.room, excited.cast)
  const restless = addInvitationActor(hall.room, late.cast)
  const leads = hall.seats.flatMap(({ lead }) => (lead && lead !== sharl ? [lead] : []))
  const names = [
    ['franklin-bordeau', 3.5],
    ['nobunaga-hazama', 4.9],
    ['phinks-magcub', -5],
    ['feitan-portor', -3.8],
  ] as const
  const cameos = names.map(([id, x]) => {
    const actor = boy(hall, id)
    const seat = hall.seats.find((row) => row.level < 0.26 && row.x === x)!
    seat.cast.model.root.removeFromParent()
    seat.cast = actor.cast
    seat.lead = actor
    return actor
  })
  return { sharl, recognized, restless, leads, cameos, uvo: boy(hall, 'uvogin') }
}
type Audience = ReturnType<typeof prepareAudience>

function audienceWave(hall: Hall, t: number) {
  hall.seats.forEach(({ cast, phase, x }) => {
    const { rig, model } = cast
    const delay = 0.11 * Math.sin(phase * 2.4)
    const cheer = accent(t + delay, [0.07, 0.51, 1.1, 1.96])
    const laugh = accent(t + delay, [10.89, 11.59, 12.21, 12.87])
    const confusion = accent(t - 0.027 * Math.abs(x) + delay, [14.2, 14.77, 15.74, 17.07])
    const signed = Math.sin(phase * 4.5) < 0 ? -1 : 1
    const volume = 0.49 + 0.44 * Math.abs(Math.sin(phase * 1.32))
    rig.torso.rotation.x += 0.12 * cheer + 0.12 * laugh * Math.sin(t * 15 + phase)
    rig.head.rotation.x += -0.15 * cheer - 0.11 * laugh + 0.09 * confusion
    rig.head.rotation.y += signed * (0.14 * laugh + 0.58 * confusion)
    const side = signed > 0 ? 1 : 0
    rig.arms[side].rotation.x -= (2.1 + 0.34 * Math.sin(t * 13 + phase)) * cheer * volume
    rig.arms[side].rotation.z += signed * 0.22 * cheer
    model.joints.elbows[side].rotation.x -= 0.46 * cheer * volume
  })
}

function enthusiasm(audience: Audience, t: number, voice: Voice) {
  const { recognized, sharl, restless, uvo } = audience
  audience.cameos.forEach((actor, index) => {
    const turn = accent(t + 0.12 * index, [6.9, 7.72, 8.55, 9.16])
    const search = smoothstep(t - index * 0.07, 14.42, 15.76)
    actor.cast.rig.head.rotation.y += (index % 2 ? 0.43 : -0.58) * turn + 0.37 * search
    actor.cast.rig.torso.rotation.y += 0.17 * search
    express(actor, 60 + t, {
      jaw: index < 2 ? 0.19 * turn : 0.09 * turn,
      eye: 0.9 + 0.23 * turn,
      smile: 0.1 + 0.32 * turn,
      brow: 0.36 * (turn + search),
    })
  })
  const { model, rig } = uvo.cast
  const glance = smoothstep(t, 7.6, 8.57)
  model.root.visible = t < 10
  if (model.root.visible) {
    model.root.position.set(-6.48, 0.504, -3.9)
    model.root.rotation.y = Math.PI - 0.19
    model.animate(320 + t, 'idle', {
      motion() {
        rig.head.rotation.y -= 0.31 * glance
        rig.arms[0].rotation.set(-0.74, 0, -0.28)
        rig.arms[1].rotation.set(-0.64, 0, 0.31)
        model.joints.elbows[0].rotation.set(-1.07, -0.54, 0.39)
        model.joints.elbows[1].rotation.set(-1.04, 0.59, -0.43)
      },
    })
    settleOn(model.root, model.joints.feet, 0.504)
    express(uvo, 60 + t, { eye: 0.88, brow: 0.4 * glance })
  }
  const spot = accent(t, [0.18, 0.64, 1.38, 1.85])
  const engage = accent(t, [7.03, 7.47, 8.66, 9.22])
  const gesture = accent(t, [7.51, 7.82, 8.19, 8.86])
  const listening = accent(t, [13.96, 14.59, 15.62, 16.75])
  const worry = smoothstep(t, 14.1, 15.34)
  const { cast } = recognized
  cast.rig.torso.rotation.x += 0.15 * spot + 0.075 * listening
  cast.rig.head.rotation.x -= 0.14 * spot
  cast.rig.arms[1].rotation.x -= 1.16 * spot
  cast.model.joints.elbows[1].rotation.x += 0.62 * spot
  cast.rig.head.rotation.y -= 0.34 * listening
  express(recognized, 60 + t, {
    jaw: voice[10] ?? 0,
    smile: 0.16 + 0.71 * spot - 0.1 * worry,
    eye: 0.87 + 0.38 * spot + 0.16 * listening,
    brow: 0.53 * spot + 0.38 * listening,
  })

  sharl.cast.rig.torso.rotation.y += 0.31 * engage
  sharl.cast.rig.head.rotation.y += 0.76 * engage - 0.37 * worry
  sharl.cast.rig.head.rotation.z -= 0.14 * engage
  sharl.cast.rig.arms[0].rotation.x -= 0.39 * gesture
  sharl.cast.model.joints.elbows[0].rotation.x -= 0.71 * gesture
  express(sharl, 60 + t, {
    jaw: voice[1] ?? 0,
    smile: 0.29 + 0.42 * engage - 0.23 * worry,
    eye: 0.88 + 0.25 * engage + 0.12 * listening,
    brow: 0.23 * engage + 0.35 * worry,
  })

  const search = Math.max(
    accent(t, [5.87, 6.32, 7.05, 7.44]),
    accent(t, [15.76, 16.42, 17.51, 17.91]),
  )
  restless.cast.rig.head.rotation.x -= 0.2 * search
  restless.cast.rig.head.rotation.y -= 0.49 * search
  restless.cast.rig.torso.rotation.x += 0.14 * search
  express(restless, 60 + t, {
    jaw: voice[11] ?? 0,
    eye: 0.89 + 0.31 * search,
    brow: 0.51 * search,
    frown: 0.31 * worry,
  })
}

function frontRow(audience: Audience, t: number) {
  for (const [index, actor] of audience.leads.entries()) {
    const { cast } = actor
    const delay = 0.08 * index
    const listen = accent(t - delay, [13.97, 14.37, 15.95, 16.66])
    const stop = smoothstep(t - delay, 14.16, 14.68)
    const aside = accent(t - delay, [14.7, 15.31, 16.41, 17.16])
    const booth = smoothstep(t - delay, 16.52, 18.06)
    const delight = accent(t, [0.22, 1.03, 11.84, 13.99])
    const signed = index % 2 ? 1 : -1
    cast.rig.torso.rotation.y += 0.2 * signed * aside + 0.29 * booth
    cast.rig.torso.rotation.x += 0.053 * listen + 0.097 * booth
    cast.rig.head.rotation.x += 0.17 * listen - 0.12 * stop - 0.09 * booth
    cast.rig.head.rotation.y += signed * (0.47 * aside + 0.66 * booth)
    express(actor, 60 + t + delay, {
      eye: 0.86 + 0.3 * stop + 0.12 * delight,
      brow: 0.15 * delight + 0.38 * listen + 0.46 * stop,
      smile: 0.17 + 0.49 * delight - 0.15 * stop,
      jaw: 0.17 * stop,
      mouthPress: 0.31 * listen,
    })
  }
}

function lostSignal(hall: Hall, t: number) {
  const drop = smoothstep(t, 17.55, imageLost)
  const flutter = accent(t, [17.45, 17.57, 17.69, 17.83])
  hall.image.visible = t < imageLost
  hall.image.scale.y = lerp(1, 0.06, drop)
  hall.halo.visible = flutter > 0.02
  hall.halo.material.opacity = 0.34 * flutter
  hall.beam.material.uniforms.level.value = lerp(0.96, 0.08, drop)
  hall.wash.intensity = lerp(22, 2.9, drop)
  hall.lens.visible = t < imageLost
  hall.fill.intensity += 0.095 * drop
  hall.house.intensity += 5.0 * drop
  hall.booth.intensity += 6.1 * drop
}

function atBooth({ stage, actor }: { stage: Hall; actor: Actor }, t: number, jaw: number) {
  const { cast } = actor
  const { model } = cast
  const ask = accent(t, [18.36, 18.8, 19.48, 19.99])
  const unsettled = smoothstep(t, boothCut, 19.16)
  model.root.position.set(-0.88, 3.024, 12.64)
  model.root.rotation.y = 0.8
  model.animate(320 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.11 * ask
      rig.head.rotation.x -= 0.19 * ask
      rig.head.rotation.y -= 0.35 * unsettled
      rig.arms[1].rotation.set(-0.2 - 0.48 * ask, -0.07, 0.15)
      model.joints.elbows[1].rotation.x = -0.31 - 0.52 * ask
    },
  })
  settleOn(model.root, model.joints.feet, 3.024)
  express(actor, 60 + t, { jaw, eye: 0.89 + 0.17 * ask, brow: 0.37 * unsettled, smile: 0.03 })

  const { cast: host } = stage.rizole
  host.model.root.rotation.y = -1.79
  host.rig.head.rotation.x += 0.2 * unsettled
  host.rig.head.rotation.y += 0.53 * unsettled
  host.rig.torso.rotation.y -= 0.17 * unsettled
  for (const [side, signed] of [-1, 1].entries()) {
    host.rig.arms[side].rotation.set(-0.22 - 0.19 * unsettled, 0, 0.14 * signed)
    host.model.joints.elbows[side].rotation.x = -0.25 - 0.64 * unsettled
  }
  express(stage.rizole, 60 + t, { eye: 0.94, brow: 0.3 * unsettled, gazeY: -0.41 * unsettled })
}

function breakdownCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 0.24) return hallCamera(camera, 20)
  if (t < 1.64) {
    camera.position.set(0.13, 2.43 + 0.24 * t, -8.13)
    camera.lookAt(0, 2.66, 3.6)
    return 57
  }
  if (t < 4.79) {
    const glide = smoothstep(t, 1.64, 4.79)
    camera.position.set(0.47 - 0.18 * glide, 3.2 + 0.22 * glide, -5.21 - 0.51 * glide)
    camera.lookAt(0, 4.1, -13.49)
    return 37
  }
  if (t < 6.13) {
    camera.position.set(2.84, 1.55, -7.65)
    camera.lookAt(1.7, 1.17, -4.98)
    return 36
  }
  if (t < 7.28) {
    camera.position.set(0.25, 1.69, -5.8)
    camera.lookAt(1.08, 1.29, -3.63)
    return 38
  }
  if (t < 8.49) {
    camera.position.set(3.13, 1.49, -7.42)
    camera.lookAt(2.62, 1.11, -5.09)
    return 42
  }
  if (t < 8.96) {
    camera.position.set(-5.16, 1.97, -8.67)
    camera.lookAt(-5.08, 1.42, -4.73)
    return 45
  }
  if (t < 11.57) {
    const slide = smoothstep(t, 8.96, 11.57)
    camera.position.set(-0.64 - 0.37 * slide, 1.99, -3.08)
    camera.lookAt(0.08, 3.61 + 0.18 * slide, -13.49)
    return 35
  }
  if (t < 12.17) {
    camera.position.set(-5.15, 2.58, -11.6)
    camera.lookAt(0.58, 2.21, -1.74)
    return 58
  }
  if (t < 13.84 || (t >= 15.54 && t < 17.25)) {
    const shock = smoothstep(t, 15.54, 17.25)
    camera.position.set(-4.95 - 0.04 * shock, 2.38 - 0.1 * shock, -7.39 - 0.15 * shock)
    camera.lookAt(-4.98, 2.12, -10.53)
    return 46 - 3 * shock
  }
  if (t >= imageLost && t < boothCut) {
    camera.position.set(0, 4.43, 12.81)
    camera.lookAt(0, 3.86, -13.1)
    return 40
  }
  if (t < 14.89 || (t >= 17.25 && t < imageLost)) {
    const creep = smoothstep(t, 13.84, 14.89)
    camera.position.set(1.64 - 0.26 * creep, 2.27 + 0.14 * creep, -3.1)
    camera.lookAt(0.03, 3.63 + 0.12 * creep, -13.49)
    return 37
  }
  if (t < 15.54) {
    camera.position.set(4.23, 2.67, -6.7)
    camera.lookAt(-0.85, 2.26, 0.66)
    return 45
  }
  const creep = smoothstep(t, boothCut, 20)
  camera.position.set(-4.83 + 0.25 * creep, 4.64 + 0.04 * creep, 12.98)
  camera.lookAt(-0.68, 4.28 + 0.04 * creep, 13.32)
  return 34
}

export function prepareScreeningBreakdown() {
  const hall = prepareHall()
  const backstage = prepareBackstage(hall.room, true)
  const passage = prepareProjectionPassage(hall.room)
  const audience = prepareAudience(hall)
  const kuroroInAudience = audience.leads.find(
    (actor) => actor.cast.identity === 'chrollo-lucilfer',
  )!
  const kuroroAtBooth = boy(hall, 'chrollo-lucilfer')
  kuroroAtBooth.cast.model.root.visible = false
  return {
    hall,
    backstage,
    passage,
    boothKuroro: kuroroAtBooth,
    camera: (camera: THREE.PerspectiveCamera, t: number) => breakdownCamera(camera, t - 320),
    scene: () => hall.room,
    play(time: number, voice: Voice) {
      const t = time - 320
      playHall(hall, 20 + t, [])
      lostSignal(hall, t)
      audienceWave(hall, t)
      enthusiasm(audience, t, voice)
      frontRow(audience, t)
      const cutaway = (t >= 12.17 && t < 13.84) || (t >= 15.54 && t < 17.25)
      const atProjector = t >= boothCut
      passage.visible = atProjector
      playBackstage(backstage, t, {
        booth: atProjector,
        visible: cutaway || atProjector,
        voice,
        soundCut,
      })
      if (atProjector && backstage.kuroro) backstage.kuroro.cast.model.root.visible = false
      for (const actor of audience.leads)
        actor.cast.model.root.visible = !cutaway && (actor !== kuroroInAudience || t < boothCut)
      kuroroAtBooth.cast.model.root.visible = t >= boothCut
      if (t >= boothCut) atBooth({ stage: hall, actor: kuroroAtBooth }, t, voice[2] ?? 0)
    },
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 320
      if (t < imageLost) {
        const seconds = Math.min(t, footageStops)
        updateRangerArgument(hall.broadcast, renderer, { seconds, reelTime: seconds })
      }
    },
  }
}
