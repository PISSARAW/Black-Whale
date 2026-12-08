import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import { balanceBeforeStep, HISOKA_LEFT, HISOKA_RIGHT, lying, reachFor, sitUp } from './hisokaBlocking'
import type { Actor357, Pose357 } from './types'

const v = (x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const e = T.MathUtils.smoothstep
type Motion = (rig:AnimatedHuman,t:number)=>void

function arm(rig:AnimatedHuman, side:number, target:T.Vector3) {
  reachFor(rig,side,{target,bend:v(side ? .75 : -.75,-.38,.32)})
}

export function armToward(rig:AnimatedHuman, side:number, world:T.Vector3) {
  arm(rig,side,rig.figure.worldToLocal(world.clone()))
}

export const walk357 = new Set<Pose357>(['walk','leave','approach','machiLeave','grapple','caught','phoneWalk','carry','runDrop'])
export const handset357 = new Set<Pose357>(['phone','turn','flinch','report','phoneWalk','checkPhone','runDrop'])
export const hasCot357 = new Set<Pose357>(['body','pulse','wake','recover','rise','riseToStand'])

function forehead(rig:AnimatedHuman, t:number) {
  const down = e(t,.14,.69)
  rig.figure.position.y -= .28*down
  rig.figure.rotation.x = .30+.12*down
  rig.legs[0].rotation.x = -.72*down
  rig.knees[0].rotation.x = 1.47*down
  rig.legs[1].rotation.x = -.14*down
  rig.knees[1].rotation.x = .57*down
  rig.head.rotation.set(.36+.23*down,-.15,0)
  armToward(rig,0,v(.086,1.38,-.74))
  armToward(rig,1,v(.48,1.12,-.54))
}

function ringBrace(rig:AnimatedHuman,t:number) {
  lying(rig)
  const reach = e(t,.12,.43)*(1-e(t,.51,.95))
  arm(rig,HISOKA_RIGHT,v(-.22-.40*reach,1.21+.22*reach,.13+.11*reach))
  rig.head.rotation.x += .18*e(t,.42,.92)
  rig.knees[HISOKA_LEFT].rotation.x = .08+.48*e(t,.44,.94)
}

function riseToStand(rig:AnimatedHuman,t:number) {
  sitUp(rig,T.MathUtils.clamp(t/.48,0,1))
  const swivel = e(t,.35,.68)
  const plant = e(t,.56,.77)
  const rise = e(t,.78,1)
  rig.figure.rotation.x = T.MathUtils.lerp(rig.figure.rotation.x,-.075,swivel)+.11*rise
  rig.figure.rotation.y = -1.46*swivel-2.85*rise
  rig.figure.rotation.z = .038*rise
  rig.legs[HISOKA_LEFT].rotation.x = T.MathUtils.lerp(rig.legs[HISOKA_LEFT].rotation.x,-.84,swivel)+.91*rise
  rig.knees[HISOKA_LEFT].rotation.x = .07+.95*plant*(1-rise)
  rig.legs[HISOKA_RIGHT].rotation.x = T.MathUtils.lerp(rig.legs[HISOKA_RIGHT].rotation.x,-.39,swivel)
  rig.knees[HISOKA_RIGHT].rotation.x = .065+.52*swivel
  rig.arms[HISOKA_RIGHT].rotation.x += .32*rise
}

function healFace(rig:AnimatedHuman,t:number) {
  balanceBeforeStep(rig,0)
  const inspect = e(t,.12,.37)*(1-.18*e(t,.76,1))
  const target = v(-.18,.99,.11).lerp(rig.head.position.clone().add(v(-.03,-.195,.235)),inspect)
  arm(rig,HISOKA_RIGHT,target)
  rig.head.rotation.set(.22*(1-inspect),-.16,.06)
}

function showHand(rig:AnimatedHuman,t:number) {
  balanceBeforeStep(rig,0)
  const curl = e(t,.17,.43)
  arm(rig,HISOKA_LEFT,v(.24,1.38+.15*curl,.47))
  rig.joints!.hands[HISOKA_LEFT].rotation.set(-.26+.38*e(t,.70,.94),.17,.08)
  rig.head.rotation.set(.22,.29,.05)
}

function gumLoad(rig:AnimatedHuman,t:number) {
  const down = e(t,.07,.82)
  rig.figure.rotation.x = .08+.24*down
  rig.legs[HISOKA_RIGHT].rotation.x = -.04-.32*down
  rig.knees[HISOKA_RIGHT].rotation.x = .09+.62*down
  rig.legs[HISOKA_LEFT].rotation.x = .18+.19*down
  rig.knees[HISOKA_LEFT].rotation.x = .09+.26*down
  rig.joints!.feet[HISOKA_RIGHT].rotation.x = -.13-.39*down
  rig.joints!.feet[HISOKA_RIGHT].scale.set(1+.20*down,1-.30*down,1+.21*down)
}

export function airborne(rig:AnimatedHuman,t:number,revised=false) {
  const hold = 1-e(t,.06,.34)
  gumLoad(rig,hold)
  rig.figure.rotation.x = revised ? .25 : .32
  rig.legs[0].rotation.x = .30-.56*e(t,.15,.59)
  rig.legs[1].rotation.x = -.45+.56*e(t,.54,.93)
  rig.knees[0].rotation.x = .46
  rig.knees[1].rotation.x = .51
  const tone=e(t,.20,.54)
  arm(rig,HISOKA_RIGHT,revised ? v(-.30,1.08+.13*e(t,0,.34),.29+.17*tone)
    : v(-.21,1.08+.26*e(t,0,.34),.34+.34*tone))
}

function defensiveHands(rig:AnimatedHuman,t:number) {
  const brace = e(t,.05,.48)
  rig.figure.rotation.x = .05+.15*brace
  for (const side of [0,1]) arm(rig,side,v((side ? 1 : -1)*.21,1.13+.13*brace,.28+.19*brace))
}

function armRestraint(rig:AnimatedHuman,t:number) {
  const attempt = Math.sin(t*Math.PI*2.2)*.075
  rig.arms[0].rotation.set(.29,-.10,.24+attempt)
  rig.arms[1].rotation.set(.26,.10,-.24-attempt)
  rig.joints!.elbows[0].rotation.x = -.26+attempt
  rig.joints!.elbows[1].rotation.x = -.23-attempt
  rig.head.rotation.set(-.17,.19-.23*t,.10)
}

export const filmMotion: Partial<Record<Pose357,Motion>> = {
  report(rig,t) { arm(rig,1,v(.13,1.48,.27));rig.head.rotation.y=.07*Math.sin(t*2.1) },
  examine:forehead,
  notice(rig,t) { rig.head.rotation.set(.15*(1-e(t,.17,.58)),-.12, .055);rig.figure.rotation.x=-.06*e(t,.18,.57) },
  ringDown:lying, ringBrace, riseToStand,
  injuredStand(rig) { balanceBeforeStep(rig,0) },
  laugh(rig,t) { balanceBeforeStep(rig,0);rig.torso.rotation.x=.075*Math.sin(t*52)*e(t,.70,.83);rig.head.rotation.x=-.14*e(t,.73,.86) },
  healFace, showHand,
  showFoot(rig,t) { balanceBeforeStep(rig,e(t,.68,.85));rig.head.rotation.x=.21*(1-e(t,.65,.95)) },
  machiLeave(rig,t) { rig.head.rotation.y=.98*e(t,.21,.38)*(1-e(t,.68,.85)) },
  grapple(rig,t) {
    const grab=e(t,.64,.93)
    arm(rig,0,v(-.24,1.03+.28*grab,.09+.33*grab))
    arm(rig,1,v(.24,1.03+.28*grab,.09+.33*grab))
    rig.figure.rotation.x=.14*grab
  },
  caught:armRestraint,struggle:armRestraint,
  phoneWalk(rig,t) { arm(rig,1,rig.head.position.clone().add(v(.16,-.085,.055)));rig.head.rotation.y=.06*Math.sin(t*9) },
  checkPhone(rig,t) { arm(rig,1,v(.17,1.25,.34));rig.head.rotation.x=.29-.29*e(t,.55,.77) },
  carry(rig) { arm(rig,HISOKA_RIGHT,v(-.20,.97,.29)) },
  runDrop(rig,t) { rig.figure.rotation.x=.10+.23*e(t,.12,.45);arm(rig,1,v(.21,1.14-.32*e(t,.24,.50),.33)) },
  catch:defensiveHands,
  recognize(rig,t) { defensiveHands(rig,1);rig.head.rotation.x=.33-.18*e(t,.40,.83) },
  gumCrouch(rig,t) { gumLoad(rig,t);arm(rig,HISOKA_RIGHT,v(-.24,1.09,.18)) },
  launch(rig,t) { airborne(rig,t) },
  strike(rig,t) {
    const extend=e(t,.21,.43)*(1-.78*e(t,.54,.94))
    arm(rig,HISOKA_RIGHT,v(-.18,1.01+.29*extend,.14+.56*extend))
    rig.figure.rotation.x=.31*extend
    rig.figure.rotation.y=-.34*extend
  },
  impact(rig,t) { defensiveHands(rig,1-e(t,.42,.74));rig.figure.rotation.set(-.61*e(t,.41,.99),0,.32*e(t,.43,1));rig.head.rotation.x=-.6*e(t,.4,.68) },
  hanging(rig) {
    rig.figure.position.y -= .59
    rig.figure.rotation.x = .21
    rig.head.rotation.set(.66,0,-.18)
    rig.legs[0].rotation.x = -.56
    rig.legs[1].rotation.x = -.49
    rig.knees[0].rotation.x = .65
    rig.knees[1].rotation.x = .64
  },
}

export function trackPath(cue:Actor357, fraction:number) {
  const start = new T.Vector3(...cue.at)
  const end = new T.Vector3(...(cue.end ?? cue.at))
  const line = new T.CurvePath<T.Vector3>()
  const stops = [start,...(cue.via ?? []).map(p=>new T.Vector3(...p)),end]
  for(let i=1;i<stops.length;i++) line.add(new T.LineCurve3(stops[i-1],stops[i]))
  const total = line.getLength()
  if(!total) return {point:start,total,heading:cue.turn}
  const point = line.getPoint(fraction)!
  const towards = line.getPoint(Math.min(1,fraction+.013))!.sub(line.getPoint(Math.max(0,fraction-.013))!)
  return {point,total,heading:Math.atan2(towards.x,towards.z)}
}

export function walkingProgress(cue:Actor357, t:number) {
  if(cue.pose==='machiLeave') return .61*e(t,.08,.31) + .39*e(t,.76,.98)
  const [start,end]=cue.moveBetween ?? [0,1]
  return e(t,start,end)
}
