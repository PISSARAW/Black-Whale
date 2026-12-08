import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import type { Cast357 } from './cast'
import { cotClearance, HISOKA_LEFT, HISOKA_RIGHT, MATTRESS, PARK_SAND_TOP, reachFor, settleOnLeftShoe } from './hisokaBlocking'
import type { Pose357, Shot357 } from './types'
import { armToward } from './v6Motion'

const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z)
const ease = T.MathUtils.smoothstep
const recumbent = new Set<Pose357>(['body','pulse','wake','recover','ringDown','ringBrace','riseToStand'])

export function separateRestingArms(rig:AnimatedHuman, pose:Pose357,t:number) {
  if (!recumbent.has(pose)) return
  reachFor(rig,HISOKA_LEFT,{target:v(.235,1.07,.102),bend:v(.72,-.37,.52)})
  if (pose==='ringBrace' || (pose==='riseToStand' && t>=.22)) return
  const target=v(-.21,1.17,.23)
  if (pose==='riseToStand') {
    const wrist=rig.joints!.hands[HISOKA_RIGHT].getWorldPosition(v(0,0,0))
    target.lerp(rig.figure.worldToLocal(wrist),ease(t,.09,.22))
  }
  reachFor(rig,HISOKA_RIGHT,{target,bend:v(-.86,-.12,.36)})
}

export function clearExamination(rig:AnimatedHuman,t:number) {
  const lean=ease(t,.17,.8)
  rig.figure.rotation.x=.055+.12*lean
  rig.head.rotation.set(.24+.14*lean,-.28,0)
  armToward(rig,0,v(.34,1.42,-.75))
  armToward(rig,1,v(.68,.95,-.29))
}

export function fingersAtCheek(actors:Cast357[],t:number) {
  const [patient,machi] = actors
  liftClearOfGround(machi,0)
  const cheek=patient.built.rig.head.localToWorld(v(.125,-.019,.10))
  const raise=ease(t,.16,.50)*(1-.24*ease(t,.79,.99))
  const wrist=v(.35,1.42,-.75).lerp(cheek.add(v(.107,.075,.025)),raise)
  armToward(machi.built.rig,0,wrist)
}

export function phoneBesideEar(rig:AnimatedHuman,t:number) {
  const target=rig.head.position.clone().add(v(.225,-.10,.094))
  reachFor(rig,1,{target,bend:v(.79,-.08,.56)})
  rig.head.rotation.y=.095+.055*Math.sin(t*9)
}

export function clearSewing(rig:AnimatedHuman,t:number) {
  const approach = ease(t,.26,.56)*(1-ease(t,.83,.98))
  rig.figure.rotation.x=.055+.035*approach
  rig.head.rotation.set(.30+.17*approach,.05-.23*approach,0)
}

export function clearGrapple(rig:AnimatedHuman,t:number) {
  const lean=ease(t,.61,.8)
  rig.figure.rotation.x=.075*lean
  for (const side of [0,1]) {
    const sign=side ? 1 : -1
    reachFor(rig,side,{target:v(sign*.254,1.02+.14*lean,.13+.10*lean),bend:v(sign*.87,-.25,.25)})
  }
}

export function restrainedMachi(rig:AnimatedHuman,t:number) {
  const tug=.035*Math.sin(t*11)
  for (const side of [0,1]) {
    const sign=side ? 1 : -1
    reachFor(rig,side,{target:v(sign*.219,.88+tug,.157),
      bend:v(sign*.88,-.36,.22)})
  }
  rig.head.rotation.set(-.085,.18-.24*t,.095)
}

export function carryAwayFromBody(rig:AnimatedHuman) {
  reachFor(rig,HISOKA_RIGHT,{target:v(-.37,1.015,.25),bend:v(-.76,-.22,.55)})
}

export function receiveHead(rig:AnimatedHuman,t:number) {
  const ready=ease(t,.074,.80)
  rig.figure.rotation.x=.068+.08*ready
  for (const side of [0,1]) {
    const sign=side ? 1 : -1
    reachFor(rig,side,{target:v(sign*.180,1.045+.08*ready,.26+.14*ready),bend:v(sign*.83,-.47,.28)})
  }
  rig.head.rotation.x=.14+.13*ready
}

export function recoilFromStrike(rig:AnimatedHuman,t:number) {
  const react=ease(t,.41,.88)
  receiveHead(rig,1)
  rig.figure.rotation.set(.146-.72*react,0,.26*react)
  rig.head.rotation.x=.27-.65*react
  for (const side of [0,1]) {
    const sign=side ? 1 : -1
    reachFor(rig,side,{target:v(sign*(.18+.15*react),1.125-.31*react,.400-.32*react),
      bend:v(sign*.80,-.50,.33)})
  }
}

export function strikePose(rig:AnimatedHuman,t:number) {
  const extend=ease(t,.27,.39)*(1-ease(t,.43,.57))
  rig.figure.rotation.x=.19*extend
  rig.figure.rotation.y=-.12*extend
  reachFor(rig,HISOKA_RIGHT,{target:v(-.18,1.01+.28*extend,.19+.27*extend),bend:v(-.8,-.25,.25)})
}

export function guideGesture(rig:AnimatedHuman,t:number) {
  const indicate=ease(t,.014,.08)
  rig.head.rotation.y=-.09-.31*indicate
  reachFor(rig,0,{target:v(-.45,1.13+.16*indicate,.26),bend:v(-.30,-.85,.30)})
}

export function keepSuspended(actor:Cast357) {
  const {rig}=actor.built
  rig.legs.forEach((leg,side)=>{
    leg.rotation.x=-1.05
    rig.knees[side].rotation.x=1.48
  })
  liftClearOfGround(actor,PARK_SAND_TOP+.035)
}

function liftClearOfGround(actor:Cast357,floor:number) {
  const {joints,root}=actor.built
  root.updateMatrixWorld(true)
  const bounds = new T.Box3()
  joints.feet.forEach(foot=>bounds.expandByObject(foot,true))
  root.position.y+=Math.max(0,floor-bounds.min.y)
  root.updateMatrixWorld(true)
}

export function stageV7(actors:Cast357[], marks:{shot:Shot357;t:number}) {
  const {shot,t}=marks
  if (shot.beat==='examine') fingersAtCheek(actors,t)
  switch (shot.coverage?.kind) {
    case 'weightTransfer': {
      const {built}=actors[0]
      settleOnLeftShoe(built,t)
      const pressure=ease(t,.47,.56)*(1-ease(t,.76,.93))
      if (pressure>0) {
        const wrist=built.joints.hands[HISOKA_RIGHT]
        const at=wrist.getWorldPosition(v(0,0,0))
        const low=new T.Box3().setFromObject(wrist,true).min.y
        const support=v(-.472,MATTRESS.top+Math.max(.052,at.y-low)+.021,.24)
        const upper=built.rig.arms[HISOKA_RIGHT]
        const forearm=built.joints.elbows[HISOKA_RIGHT]
        const shoulderRest=upper.quaternion.clone(), elbowRest=forearm.quaternion.clone()
        for (const weight of [1,.75,.50,.25,0]) {
          upper.quaternion.copy(shoulderRest)
          forearm.quaternion.copy(elbowRest)
          if (!weight) break
          armToward(built.rig,HISOKA_RIGHT,at.clone().lerp(support,pressure*weight))
          if (cotClearance(built)>=.001) break
        }
      }
      break
    }
    case 'recoil': {
      const {rig,joints}=actors[1].built
      const retract=ease(t,.40,.65)
      for (const [side,x,y,z] of [[0,-.28,1.08,.21],[1,.26,1.17,.23]]) {
        const wrist=joints.hands[side].getWorldPosition(v(0,0,0))
        armToward(rig,side,wrist.lerp(rig.figure.localToWorld(v(x,y,z)),retract))
      }
      break
    }
    case 'textureOrbit': {
      const {rig,joints}=actors[0].built
      const wrist=joints.hands[HISOKA_RIGHT].getWorldPosition(v(0,0,0))
      const outside=rig.head.localToWorld(v(-.136,-.159,.227))
      armToward(rig,HISOKA_RIGHT,wrist.lerp(outside,ease(t,.40,.52)*(1-ease(t,.80,1))))
      break
    }
    case 'headFlight': {
      const actor=actors.find(a=>a.cue.role==='hisoka')!
      const {rig,joints}=actor.built
      const grip=joints.hands[HISOKA_RIGHT].getWorldPosition(v(0,0,0))
      const relax=rig.figure.localToWorld(v(-.30,.98,.20))
      armToward(rig,HISOKA_RIGHT,grip.lerp(relax,ease(t,.36,.83)))
      break
    }
  }
}
