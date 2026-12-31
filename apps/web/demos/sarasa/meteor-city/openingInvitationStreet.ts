import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  buildFounder,
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { namedSupporting } from './cast/namedSupporting'
import { buildNeighborhood } from '../../../src/lib/scenery/meteor-city/neighborhood'
import { accent, pacePaku, streetRun } from './openingInvitationMotion'
import { softenInvitationNeck } from './openingInvitationNeck'
import { landSalassa, salassaHop } from './openingInvitationJump'

const { smoothstep, lerp } = THREE.MathUtils
type Voice = readonly (number | undefined)[]

export function addInvitationActor(scene: THREE.Scene, cast: CastModel) {
  const { model, rig } = cast
  model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  scene.add(model.root)
  const face = createExpressionFace({
    THREE,
    head: rig.head,
    skin: cast.profile.skin,
    mouth: rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  return { cast, face }
}

export function prepareInvitationStreet() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xc3b9a2)
  scene.fog = new THREE.FogExp2(0xc7bba1, 0.044)
  const neighborhood = buildNeighborhood()
  neighborhood.traverse((part) => {
    if (part instanceof THREE.Mesh) part.receiveShadow = true
  })
  const sunlight = new THREE.DirectionalLight(0xffddb5, 2.5)
  sunlight.position.set(-5.3, 7.2, 1.65)
  sunlight.castShadow = true
  sunlight.shadow.mapSize.set(1536, 1536)
  sunlight.shadow.camera.left = -8
  sunlight.shadow.camera.right = 8
  sunlight.shadow.camera.top = 9
  sunlight.shadow.camera.bottom = -9
  sunlight.shadow.camera.far = 27
  sunlight.shadow.normalBias = 0.029
  scene.add(neighborhood, sunlight, new THREE.HemisphereLight(0xe4e7ed, 0x857055, 2.27))
  const paku = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find((it) => it.id === 'pakunoda')!,
      'child',
    ),
  )
  const sheera = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sheila')!),
  )
  const salassa = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sarasa')!),
  )
  return { scene, paku, sheera, salassa }
}
type InvitationStreet = ReturnType<typeof prepareInvitationStreet>
type Actor = InvitationStreet['paku']

function face(actor: Actor, t: number, expression: Partial<typeof EXPRESSION_REST>) {
  const blink = Math.max(0, 1 - Math.abs((t % 3.32) - 1.24) / 0.116)
  drawExpressionFace(
    actor.face,
    {
      ...EXPRESSION_REST,
      ...expression,
      eye: (expression.eye ?? 0.91) * (1 - 0.9 * blink),
    },
    180 + t,
  )
}

function lowerVoiceGesture(cast: CastModel, strength: number) {
  const { model, rig } = cast
  const shoulder = rig.arms[1]
  const hand = model.joints.hands[1]
  const cheek = rig.head.localToWorld(new THREE.Vector3(0.073, -0.06, 0.151))
  reachHumanLimb({ root: shoulder, hinge: model.joints.elbows[1], end: hand }, cheek, {
    weight: strength,
    reference: shoulder.quaternion.clone(),
  })
  humanHandRig(hand)?.pose('point', strength)
}

function streetPaku(actor: Actor, t: number, jaw: number) {
  const ready = smoothstep(t, 9.71, 10.36)
  const breath = accent(t, [9.18, 9.64, 10.02, 10.59])
  const plan = Math.max(
    accent(t, [9.58, 9.82, 10.77, 11.2]),
    accent(t, [14.85, 15.32, 17.65, 18.18]),
  )
  const lean = accent(t, [17.82, 18.26, 19.48, 19.96])
  const happy = smoothstep(t, 11.04, 13.09)
  const { cast } = actor
  pacePaku(cast, t, { route: streetRun, glance: 0 })
  const { model, rig } = cast
  rig.torso.rotation.x += 0.1 * breath + 0.16 * lean
  rig.torso.rotation.z -= 0.07 * plan
  rig.torso.rotation.y += 0.17 * plan + 0.22 * lean + 0.13 * happy
  rig.head.rotation.x += 0.19 * breath - 0.18 * plan
  rig.head.rotation.y += 0.29 * plan - 0.31 * lean - 0.24 * happy
  rig.head.rotation.z += 0.06 * ready - 0.1 * happy
  rig.arms[0].rotation.x -= 0.6 * plan + 0.36 * lean
  rig.arms[0].rotation.y += 0.21 * plan
  rig.arms[0].rotation.z -= 0.22 * plan
  rig.arms[1].rotation.x -= 0.46 * breath + 0.32 * lean
  model.joints.elbows[0].rotation.x -= 0.89 * lean + 0.53 * plan
  model.joints.elbows[1].rotation.x -= 0.5 * breath + 0.72 * lean
  humanHandRig(model.joints.hands[0])?.pose('guard', 0.3 * plan + 0.28 * lean)
  softenInvitationNeck(cast)
  lowerVoiceGesture(cast, 0.83 * lean)
  face(actor, t, {
    jaw: Math.max(jaw, 0.16 * breath),
    eye: 0.86 + 0.2 * plan - 0.21 * lean,
    brow: 0.2 * breath + 0.36 * lean,
    gaze: 0.25 * plan - 0.29 * happy,
    smile: 0.23 + 0.2 * plan + 0.43 * happy,
    cheekRaise: 0.24 + 0.19 * happy,
    mouthPress: 0.26 * lean * (1 - Math.min(1, jaw * 4)),
  })
}

function streetSheera(actor: Actor, t: number, jaw: number) {
  const { model } = actor.cast
  const lift = smoothstep(t, 7.77, 9.25)
  const look = accent(t, [11.15, 11.9, 13.55, 14.72])
  const agree = smoothstep(t, 12.65, 14.45)
  const nod = accent(t, [13.38, 13.72, 13.94, 14.55])
  const book = accent(t, [6.8, 7.3, 8.19, 9.37])
  model.root.position.set(0.84, 0, -2.3)
  model.root.rotation.y = lerp(0.35, -0.68, lift) + 0.27 * look
  model.animate(180 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.14 * book + 0.055 * lift
      rig.torso.rotation.z -= 0.1 * agree
      rig.head.rotation.x += 0.26 * book - 0.062 * lift + 0.15 * nod
      rig.head.rotation.y += 0.4 * look - 0.1 * agree
      rig.head.rotation.z -= 0.12 * lift + 0.095 * agree
      rig.arms[0].rotation.set(-0.38 - 0.52 * book - 0.19 * agree, 0.17, -0.22 - 0.16 * lift)
      model.joints.elbows[0].rotation.x = -0.87 - 0.35 * book - 0.16 * agree
      rig.arms[1].rotation.set(-0.23 - 0.28 * lift, -0.1, 0.19)
      model.joints.elbows[1].rotation.x = -0.32 - 0.57 * book - 0.44 * look
    },
  })
  settleOn(model.root, model.joints.feet)
  softenInvitationNeck(actor.cast)
  humanHandRig(model.joints.hands[0])?.pose('book', 0.84)
  face(actor, t, {
    jaw,
    eye: 0.78 + 0.19 * lift - 0.17 * book,
    brow: 0.3 * lift + 0.17 * look,
    browAsymmetry: 0.19 * look,
    gaze: -0.15 * lift + 0.24 * look,
    gazeY: -0.41 * book,
    smile: 0.04 + 0.45 * agree,
    cheekRaise: 0.28 * agree,
    mouthSkew: 0.17 * agree,
  })
}

function streetSalassa(actor: Actor, t: number, jaw: number) {
  const { model, rig } = actor.cast
  const call = accent(t, [7.95, 8.55, 9.04, 9.77])
  const hush = accent(t, [18.03, 18.55, 19.48, 19.93])
  const hopTime = t + 3.85
  const hop = salassaHop(hopTime)
  const { anticipation, absorb, reach, height } = hop
  const joy = accent(t, [10.86, 11.39, 12.72, 13.38])
  const look = accent(t, [12.69, 13.32, 14.19, 15.27])
  model.root.rotation.y = lerp(-0.36, -0.57, smoothstep(t, 8, 9.48)) - 0.56 * look
  model.animate(t + 180, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.12 * hush + 0.21 * anticipation + 0.19 * absorb - 0.07 * reach
      rig.figure.rotation.z -= 0.065 * joy
      rig.torso.rotation.y -= 0.25 * call - 0.35 * look
      rig.head.rotation.x += 0.115 * hush - 0.085 * reach
      rig.head.rotation.z += 0.095 * call - 0.096 * reach + 0.072 * look
      rig.arms[0].rotation.set(
        -0.26 - 0.62 * call + 0.39 * anticipation - 0.88 * reach - 0.29 * joy,
        0.11,
        -0.23 - 0.28 * reach,
      )
      rig.arms[1].rotation.set(
        -0.22 - 0.22 * hush + 0.31 * anticipation - 0.74 * reach - 0.35 * joy,
        -0.18,
        0.16 + 0.24 * reach,
      )
      model.joints.elbows[0].rotation.x = -0.37 - 0.55 * call - 0.73 * joy
      model.joints.elbows[1].rotation.x = -0.33 - 0.68 * joy
    },
  })
  landSalassa(actor.cast, hopTime, hop)
  softenInvitationNeck(actor.cast)
  for (const [index, sign] of [-1, 1].entries()) {
    const tail = rig.head.getObjectByName(`salassa-pigtail-${sign}`)
    if (tail)
      tail.rotation.x =
        0.88 * height -
        0.08 * anticipation +
        0.1 * absorb +
        0.075 * Math.sin(t * 18 + index * 0.65) * joy
  }
  face(actor, t, {
    jaw: Math.max(jaw, 0.14 * joy),
    eye: 0.92 + 0.16 * call + 0.21 * joy - 0.14 * hush,
    brow: 0.32 * call + 0.57 * joy,
    smile: 0.18 + 0.71 * joy + 0.2 * look,
    cheekRaise: 0.46 * joy,
    gaze: -0.32 * look,
    mouthWidth: 0.44 * joy,
  })
}

export function playInvitationStreet(stage: InvitationStreet, t: number, voices: Voice) {
  streetPaku(stage.paku, t, voices[6] ?? 0)
  streetSheera(stage.sheera, t, voices[8] ?? 0)
  streetSalassa(stage.salassa, t, voices[9] ?? 0)
}

export function invitationStreetCamera(
  camera: THREE.PerspectiveCamera,
  stage: InvitationStreet,
  s: number,
) {
  if (s < 7.78) {
    const glide = smoothstep(s, 5.95, 7.78)
    const at = stage.paku.cast.model.root.position
    camera.position.set(0.06 + 0.47 * glide, 1.09 - 0.08 * glide, at.z - 1.79 + 0.09 * glide)
    camera.lookAt(at.x + 0.13, 0.73, at.z - 0.07)
    return lerp(27, 24, glide)
  }
  if (s < 9.97) {
    const draw = smoothstep(s, 7.78, 9.97)
    camera.position.set(0.08 + 0.04 * draw, 1.53 - 0.07 * draw, -4.67 + 0.38 * draw)
    camera.lookAt(0.37 - 0.09 * draw, 0.95, 0.66 - 0.85 * draw)
    return lerp(28, 33, draw)
  }
  if (s < 11.18) {
    camera.position.set(1.43, 1.37, -2.0)
    camera.lookAt(0.13, 1.15, -1.26)
    return 46
  }
  if (s < 15.04) {
    const glide = smoothstep(s, 11.18, 15.04)
    camera.position.set(0.23 + 0.13 * glide, 1.32, -0.43 - 0.11 * glide)
    camera.lookAt(1.23 - 0.14 * glide, 0.93 + 0.12 * glide, -2.6)
    return lerp(36, 39, glide)
  }
  if (s < 17.58) {
    const overhead = smoothstep(s, 15.04, 17.58)
    camera.position.set(2.12 - 0.22 * overhead, 3.46 - 0.24 * overhead, 0.18)
    camera.lookAt(0.74, 0.61, -1.98)
    return 35
  }
  const linger = smoothstep(s, 19.1, 20)
  camera.position.set(2.42 - 0.12 * linger, 1.49, -0.22 + 0.09 * linger)
  camera.lookAt(0.75, 1.02, -1.92)
  return 29
}
