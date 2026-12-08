import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '$filmTour/tour/humanWalk'
import { makeFilmFigure } from '../filmCast'
import { block, flat } from '../set'
import { balanceBeforeStep, HISOKA_LEFT, HISOKA_RIGHT, lying, reachFor, sitUp, supportHisoka, travelOnFoot } from './hisokaBlocking'
import { makeHisokaInjuries } from './hisokaModels'
import { firstBreath, pumpAt } from './powerTiming'
import { makeShalnarkHandset, makeTroupeFigure } from './troupeModels'
import type { Actor357, Pose357, Role357, Shot357 } from './types'
import { airborne, armToward, filmMotion, handset357, hasCot357, trackPath, walk357, walkingProgress } from './v6Motion'
import { carryAwayFromBody, clearExamination, clearGrapple, clearSewing, guideGesture, keepSuspended,
  phoneBesideEar, receiveHead, recoilFromStrike, restrainedMachi, separateRestingArms, strikePose } from './v7Blocking'
import { makeFilmLips } from './filmLips'
import { attachArticulations } from './articulations'

function buildPerformance(role: Role357) {
  if (role === 'hisoka') {
    const built = makeFilmFigure(role,0)
    return {built,injuries:makeHisokaInjuries(built)}
  }
  if (role === 'chrollo') return {built:makeFilmFigure(role,0)}
  if (role === 'reporter' || role === 'guide') {
    const built=makeFilmFigure('civil',role==='reporter' ? 11 : 4)
    if (role==='guide') built.rig.torso.add(
      block([.086,.053,.019],[.108,.225,.147],0xe8c777),
      block([.069,.012,.020],[.108,.222,.150],0x293044),
    )
    return {built}
  }
  return {built:makeTroupeFigure(role)}
}

function phone() {
  const group = new T.Group()
  group.add(block([.068,.118,.013],[0,.036,.015],0x1d262d),
    block([.054,.084,.004],[0,.045,.023],0x8a9a91))
  return group
}

function microphone() {
  const mic = new T.Group()
  mic.add(block([.035,.106,.034],[0,.042,.004],0x292931),
    block([.067,.049,.047],[0,.098,.006],0xccbda7))
  const head = new T.Mesh(new T.SphereGeometry(.039,14,9),flat(0x302e37))
  head.position.set(0,.145,.006)
  mic.add(head)
  return mic
}

function closeHands(rig: AnimatedHuman, t: number) {
  const pull = ease(t,.14,.67) * (1 - .27 * ease(t,.79,1))
  rig.figure.rotation.x += .136
  rig.head.rotation.x += .29
  rig.head.rotation.y -= .05 + .14 * pull
  reachFor(rig,0,{target:new T.Vector3(-.18,1.13,.44),bend:new T.Vector3(-.80,.12,.45)})
  reachFor(rig,1,{
    target:new T.Vector3(.18+.093*pull,1.16+.056*pull,.40-.14*pull),
    bend:new T.Vector3(.79,.16,.46),
  })
}

function inhale(rig: AnimatedHuman, strength: number) {
  lying(rig)
  rig.torso.rotation.x = -.055 * strength
  rig.head.rotation.x += .057 * strength
}

function holdPhone(rig: AnimatedHuman) {
  reachFor(rig,1,{
    target:rig.head.position.clone().add(new T.Vector3(.175,-.058,.035)),
    bend:new T.Vector3(.65,.12,.91),
  })
}

const ease = (n: number, start: number, end: number) => T.MathUtils.smoothstep(n, start, end)
function presentTexture(rig:AnimatedHuman, t:number) {
  const showHand = ease(t,.43,.61)*(1-.42*ease(t,.79,.96))
  const touch = ease(t,.58,.73)*(1-ease(t,.87,.99))
  const marks = [
    {side:HISOKA_LEFT,weight:showHand,at:new T.Vector3(.21,1.63,.295),bend:new T.Vector3(.84,-.19,.34)},
    {side:HISOKA_RIGHT,weight:touch,at:rig.head.position.clone().add(new T.Vector3(-.060,-.211,.171)),
      bend:new T.Vector3(-.88,-.17,.40)},
  ]
  for(const {side,weight,at,bend} of marks) {
    if (weight < .001) continue
    const grip = rig.figure.worldToLocal(rig.joints!.hands[side].getWorldPosition(new T.Vector3()))
    reachFor(rig,side,{target:grip.lerp(at,weight),bend})
  }
  rig.head.rotation.x += .18*showHand-.12*touch
  rig.head.rotation.y = .32*showHand-.39*touch
}

type Move = (rig: AnimatedHuman, t: number, shot: Shot357) => void
const movement: Partial<Record<Pose357, Move>> = {
  ...filmMotion,
  body: lying,
  pulse(rig,t,shot) {
    lying(rig)
    const pose = pumpAt(Math.round(t*(shot.frames-1)))
    if (pose) {
      rig.torso.rotation.x = pose.chest
      rig.head.rotation.x = pose.head
    }
  },
  wake(rig,t) { inhale(rig, ease(t,firstBreath,firstBreath+.10)*(1-.6*ease(t,.44,.94))) },
  recover(rig,t) { inhale(rig,.18+.12*Math.sin(t*Math.PI*2)) },
  talk(rig,t) {
    const decision = ease(t,.15,.40)
    rig.head.rotation.y -= .31 * (1 - decision)
    rig.head.rotation.x += .11 * decision
    rig.figure.rotation.y -= .12 * (1 - decision)
  },
  still(rig,t) { rig.head.rotation.x += .17 + .11*ease(t,.30,.76) },
  sew(rig,t) {
    const lean = ease(t,.23,.50)
    const alert = ease(t,.85,.98)
    rig.figure.rotation.x = .13+.11*lean-.16*alert
    rig.head.rotation.x = .36+.16*lean-.40*alert
    rig.head.rotation.y = .22-.24*lean+.26*alert
  },
  recoil(rig,t) {
    closeHands(rig,.84)
    const recoil = ease(t,.02,.23)*(1-ease(t,.32,.71))
    const steady = ease(t,.29,.65)
    rig.figure.rotation.x -= .25*recoil
    rig.head.rotation.x -= .26*recoil
    rig.arms[1].rotation.z -= .31*recoil
    rig.head.rotation.y += .19*steady
    rig.arms[0].rotation.x += .40*steady
    rig.arms[1].rotation.x += .48*steady
  },
  rise: sitUp,
  repairHand(rig,t) {
    balanceBeforeStep(rig,0)
    const lift = ease(t,.09,.45)
    const regard = ease(t,.64,.94)
    rig.arms[HISOKA_LEFT].rotation.set(-.94-.29*lift,.18*regard,.38)
    rig.joints!.elbows[HISOKA_LEFT].rotation.x = -.78+.18*regard
    rig.head.rotation.set(.27-.17*regard,.28+.11*lift,.12*lift)
    const press = ease(t,.055,.14)*(1-ease(t,.28,.38))
    if (press > .005) {
      const wrist = rig.joints!.hands[HISOKA_RIGHT].getWorldPosition(new T.Vector3())
      const rest = rig.figure.worldToLocal(wrist)
      const neck = rig.head.position.clone().add(new T.Vector3(-.035,-.212,.156))
      reachFor(rig,HISOKA_RIGHT,{target:rest.lerp(neck,press),bend:new T.Vector3(-.84,-.13,.44)})
    }
  },
  repairLeg(rig,t) {
    balanceBeforeStep(rig,ease(t,.15,.40))
    presentTexture(rig,t)
  },
  cast(rig,t) {
    rig.arms[HISOKA_RIGHT].rotation.x = -.35 - .91*ease(t,.06,.19)*(1-.71*ease(t,.5,.94))
    rig.joints!.elbows[HISOKA_RIGHT].rotation.x = -.40
    rig.head.rotation.y = -.10
  },
  bound(rig,t) {
    const pull = ease(t,.32,.47)*(1-.72*ease(t,.62,.88))
    rig.figure.rotation.x = .10+.14*pull
    rig.figure.rotation.y = -.15*pull
    rig.arms[0].rotation.z = .11
    rig.arms[1].rotation.z = -.11
    rig.head.rotation.y += .20+.19*pull
  },
  held(rig,t) {
    rig.arms[0].rotation.z = .11
    rig.arms[1].rotation.z = -.11
    rig.head.rotation.y -= .19*ease(t,.28,.80)
  },
  leave(rig,t) {
    const lookBack = ease(t,.07,.23)*(1-ease(t,.46,.69))
    rig.head.rotation.y += .77*lookBack
    rig.head.rotation.x += .05*lookBack
    rig.figure.rotation.y += .28*lookBack
  },
  phone(rig,t) {
    holdPhone(rig)
    rig.head.rotation.set(.064,.06 + Math.sin(t*4)*.065,-.12)
  },
  turn(rig,t) {
    const move = ease(t,.30,.83)
    holdPhone(rig)
    rig.arms[1].rotation.x += .63*move
    rig.head.rotation.y = .72*move
    rig.figure.rotation.y = .30*move
  },
  flinch(rig,t) {
    rig.figure.rotation.y -= .65*ease(t,.17,.63)
    rig.figure.rotation.x += .19*ease(t,.42,.80)
    rig.head.rotation.y += .25
    holdPhone(rig)
    rig.arms[1].rotation.x += 1.03*ease(t,.12,.53)
    rig.joints!.elbows[1].rotation.x += .42*ease(t,.25,.60)
  },
  slumped(rig) {
    rig.figure.position.y -= .63
    rig.figure.rotation.x = .55
    rig.figure.rotation.z = -.085
    rig.head.rotation.x = .59
    rig.head.rotation.z = -.24
    rig.legs[0].rotation.x = -1.42
    rig.legs[1].rotation.x = -1.33
    rig.knees[0].rotation.x = 1.52
    rig.knees[1].rotation.x = 1.49
    rig.arms[0].rotation.x = -.31
    rig.arms[1].rotation.x = -.34
  },
}

const eyeKeys = ['face-eye-left','face-eye-right']

export type Cast357 = ReturnType<typeof makeActor357>
export function makeActor357(cue: Actor357) {
  const {built,injuries} = buildPerformance(cue.role)
  const eyeMeshes = eyeKeys.map(name => built.rig.head.getObjectByName(name)).filter(Boolean) as T.Object3D[]
  const receiver = handset357.has(cue.pose) ? (cue.role === 'shalnark' ? makeShalnarkHandset() :
    cue.role === 'reporter' ? microphone() : phone()) : undefined
  if (receiver) built.joints.hands[1].add(receiver)
  return {cue,built,torsoRest:built.rig.torso.position.y,eyeMeshes,eyeScale:eyeMeshes.map(node=>node.scale.y),
    injuries,receiver,lips:makeFilmLips(built.rig.head),articulate:attachArticulations(built.rig,cue.role)}
}

function animateEyes(actor: Cast357, time: {t:number;seconds:number}) {
  const {cue,eyeMeshes,eyeScale} = actor
  const {t,seconds} = time
  const shut = ['body','pulse','slumped','hanging'].includes(cue.pose)
  const blinkAt = cue.role === 'machi' ? 2.08 : 1.24
  const blink = .9 * Math.exp(-Math.pow((seconds-blinkAt)/.067,2))
  const open = cue.pose === 'wake' ? .045 + .955*ease(t,firstBreath+.03,firstBreath+.14) : shut ? .045 : 1-blink
  eyeMeshes.forEach((eye,i) => { eye.scale.y = eyeScale[i] * open })
}

function moving(actor: Cast357, t: number, shot:Shot357) {
  const {cue,built} = actor
  const progressive = walkingProgress(cue,t)
  const {point,total,heading} = trackPath(cue,progressive)
  built.root.position.copy(point)
  const trajectory = Boolean(shot.beat) && (cue.via || cue.pose==='machiLeave') && progressive>.005 && progressive<.98
  const turn = cue.turn-heading
  const settle = shot.revision===7 && cue.pose==='grapple' ? ease(progressive,.79,.98) : 0
  const direction = heading + settle*Math.atan2(Math.sin(turn),Math.cos(turn))
  built.root.rotation.y = trajectory ? direction : cue.turn
  built.lod.near.visible = true
  built.lod.far.visible = false
  return {distance:total*progressive,remaining:total*(1-progressive),progressive}
}

function alignSwing(actor: Cast357, t: number, revision?:7) {
  const {built} = actor
  const hanging=actor.cue.pose==='hanging'
  const angle = -Math.sin((hanging ? t+1 : t)*7.6)*.075*(1-t*.60)
  const seat = new T.Vector3(-1.09,2.30-1.77*Math.cos(angle)+.155,-.64-1.77*Math.sin(angle))
  const hips = built.rig.pelvis.getWorldPosition(new T.Vector3())
  built.root.position.add(seat.sub(hips))
  if (hanging) {
    if (revision===7) keepSuspended(actor)
    const y=2.30-1.02*Math.cos(angle)
    const z=-.64-1.02*Math.sin(angle)
    armToward(built.rig,0,new T.Vector3(-1.32,y,z))
    armToward(built.rig,1,new T.Vector3(-.86,y,z))
  }
}

function receiverOn(cue:Actor357,t:number) {
  if (cue.pose==='runDrop') return t<.39
  return cue.pose!=='flinch' || t<.28
}

const revisedMovement:Partial<Record<Pose357,Move>> = {
  examine:clearExamination, sew:clearSewing, phoneWalk:phoneBesideEar, grapple:clearGrapple,
  caught:restrainedMachi, struggle:restrainedMachi, carry:carryAwayFromBody,
  catch:receiveHead, recognize(rig,t) { receiveHead(rig,.95);rig.head.rotation.x=.30-.14*t },
  launch(rig,t) { airborne(rig,t,true) }, strike:strikePose, impact:recoilFromStrike, presentShip:guideGesture,
}

export function act357(actor: Cast357, time: { t: number; seconds: number; dialogueSeconds?: number }, shot: Shot357) {
  const {cue,built,lips,injuries,receiver} = actor
  const {t,seconds} = time
  const {distance,remaining,progressive} = moving(actor,t,shot)
  const hisoka = cue.role === 'hisoka'
  const isWalking = walk357.has(cue.pose) && progressive>.007 && progressive<.994
  const stride = distance/WALK_STRIDE_METRES*WALK_STRIDE_SECONDS / built.rig.figure.scale.y
  built.animate(seconds, isWalking && !hisoka ? 'walk' : 'idle', {
    transitionSeconds: 0,
    strideClock: stride,
    motion: rig => {
      if (hisoka && walk357.has(cue.pose)) travelOnFoot(rig,{clock:stride,distance,remaining})
      if (hasCot357.has(cue.pose)) rig.torso.position.y = actor.torsoRest
      const jointed=Object.assign(rig,{joints:built.joints})
      const direction=shot.revision===7 ? revisedMovement[cue.pose] ?? movement[cue.pose] : movement[cue.pose]
      direction?.(jointed,t,shot)
      if (hisoka && shot.revision===7) separateRestingArms(jointed,cue.pose,t)
    },
  })
  injuries?.frame(cue,t,shot.revision!==7 || cue.repair!=='preBlast' ||
    (shot.beat==='memoryBlast' && t>.74))
  animateEyes(actor,time)
  lips?.(cue,shot,{time:time.dialogueSeconds ?? seconds,t})
  if (receiver) receiver.visible = receiverOn(cue,t)
  if (['slumped','hanging'].includes(cue.pose)) alignSwing(actor,t,shot.revision)
  const support = hisoka ? supportHisoka(built,cue,{place:shot.place,t}) : undefined
  built.root.updateMatrixWorld(true)
  return support
}
