import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '$lib/fighting/gumProsthesisAppearance'
import { GUM_CAST_FRAMES } from '$lib/fighting/bungeeTypes'
import { FIGHT_FPS } from '$lib/fighting/fightClock'
import { flat, block } from '../set'
import { contactShadow } from '../lighting'
import { act357, type Cast357 } from './cast'
import { HISOKA_RIGHT } from './hisokaBlocking'
import { ribbon } from './ribbon'
import { makeShalnarkHandset, makeTroupeFigure } from './troupeModels'
import { armToward } from './v6Motion'
import { makeVapour } from './v6Sets'
import type { Shot357 } from './types'

const v = (x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const e = T.MathUtils.smoothstep
const headAtRest = v(-1.47,.14,-.03)
const phoneAtRest = v(-.91,.036,.25)
type Frame = (actors:Cast357[],t:number)=>void

function hand(actor:Cast357,side:number) {
  return actor.built.joints.hands[side].getWorldPosition(v(0,0,0))
}

function limbCoil(a:T.Vector3,b:T.Vector3,r:number) {
  const middle = a.clone().lerp(b,.5)
  const across = b.clone().sub(a).normalize()
  const normal = v(0,0,1).cross(across).normalize()
  const high = across.clone().cross(normal).normalize()
  const marks = Array.from({length:50},(_,i)=>{
    const u=i/49, theta=Math.PI*5*u
    return middle.clone().addScaledVector(across,(u-.5)*.20+Math.cos(theta)*a.distanceTo(b)*.7)
      .addScaledVector(normal,Math.sin(theta)*r).addScaledVector(high,Math.cos(theta)*r)
  })
  return new T.CatmullRomCurve3(marks)
}

function bind(root:T.Group, shot:Shot357):Frame {
  const upper=ribbon(45,GUM_PROSTHESIS_COLOUR,.92), lower=ribbon(45,GUM_PROSTHESIS_COLOUR,.97)
  const cast=ribbon(25,GUM_PROSTHESIS_COLOUR,.94)
  root.add(upper.model,lower.model,cast.model)
  return (actors,t)=>{
    const machi=actors.find(actor=>actor.cue.role==='machi')!
    const hisoka=actors.find(actor=>actor.cue.role==='hisoka')
    const revised=shot.revision===7
    const castTime=24*GUM_CAST_FRAMES/(FIGHT_FPS*(shot.frames-1))
    const take=shot.beat==='capture' ? e(t,.63,revised ? .63+castTime : .84) : 1
    const {rig,joints}=machi.built
    const a=hand(machi,0), b=hand(machi,1)
    if (revised && hisoka) {
      const start=hand(hisoka,HISOKA_RIGHT)
      const arrival=a.clone().lerp(b,.5)
      const tip=start.clone().lerp(arrival,take)
      const middle=start.clone().lerp(tip,.5).add(v(0,.045,.02))
      cast.place(new T.QuadraticBezierCurve3(start,middle,tip),take>0 && take<1 ? .91 : 0)
    }
    upper.place(limbCoil(a,b,.142),.96*take)
    const soles=joints.feet.map(joint=>joint.getWorldPosition(v(0,0,0)))
    lower.place(limbCoil(soles[0].add(v(0,.20,0)),soles[1].add(v(0,.20,0)),.076),.92*take)
    if(hisoka && (shot.beat==='capture' || shot.beat==='bindLimbs'))
      applyContact(hisoka,{rig,take,revised})
  }
}

function applyContact(hisoka:Cast357, mark:{rig:Cast357['built']['rig'];take:number;revised:boolean}) {
  if(mark.take<.05) return
  const body=hisoka.built.rig
  mark.rig.torso.updateWorldMatrix(true,false)
  const depth=mark.revised ? -.225 : -.12
  const shoulders=[v(-.21,.23,depth),v(.22,.26,depth)].map(p=>mark.rig.torso.localToWorld(p))
  shoulders.forEach((goal,i)=>armToward(body,i,hand(hisoka,i).lerp(goal,mark.take)))
  body.figure.updateWorldMatrix(true,true)
}

function afterglow(root:T.Group):Frame {
  const haze=makeVapour(8,0xb377b6)
  root.add(haze.root)
  return (_actors,t)=>haze.cloud.forEach((cloud,i)=>{
    const u=(t*.81+i*.13)%1
    const amount=e(t,.09,.31)*(1-.4*e(t,.72,1))
    cloud.position.set(.35*Math.sin(i*2.91)+u*.10,1.31+.39*u,-.66+.31*Math.cos(i*2.91))
    cloud.scale.setScalar(.30+.77*u)
    cloud.material.opacity=.62*(1-u)*amount
  })
}

function handHead(root:T.Group, shot:Shot357):Frame {
  const profile=makeTroupeFigure('kortopi')
  const head=profile.rig.head.clone(true)
  head.position.set(0,0,0);head.rotation.set(0,0,0);head.scale.multiplyScalar(.84)
  const shadow=contactShadow()
  const mark=new T.Group()
  mark.name='kortopi-flight'
  mark.add(head)
  root.add(mark,shadow)
  const revised=shot.revision===7
  let release:T.Vector3|undefined
  let dropped:T.Vector3|undefined
  return (actors,t)=>{
    const hisoka=actors.find(actor=>actor.cue.role==='hisoka')
    const shalnark=actors.find(actor=>actor.cue.role==='shalnark')
    const offset=revised ? v(-.164,-.145,.062) : v(-.076,-.11,.01)
    let hold=hisoka ? hand(hisoka,HISOKA_RIGHT).add(offset) : headAtRest
    if (revised && shot.beat==='launch' && hisoka && t>=.29) {
      release ??= sampleHand(hisoka,shot,{side:HISOKA_RIGHT,release:.29,t}).add(offset)
      hold=release
    }
    let catchAt=shalnark ? cradle(shalnark,revised) : headAtRest
    if (revised && shot.beat==='strike' && shalnark && t>=.43) {
      if (!dropped) {
        act357(shalnark,{t:.43,seconds:.43*(shot.frames-1)/24},shot)
        dropped=cradle(shalnark,true)
        act357(shalnark,{t,seconds:t*(shot.frames-1)/24},shot)
      }
      catchAt=dropped
    }
    const position = headPath(shot.beat!,t,{hold,catchAt,revised})
    const cutaway=shot.coverage?.kind==='headFlight'
    const flight=e(t,.29,.98)
    if (cutaway) keepFlightClear(position,actors,flight)
    mark.position.copy(position)
    const shown = shot.beat==='headReveal'
    const receiving = ['catchHead','strike'].includes(shot.beat!)
    const falling = shot.beat==='strike' ? e(t,.43,.99) : 0
    const pitch = shown ? .23+.18*t : receiving ? .15+falling*.98 : Math.PI*.45+Math.sin(t*3)*.38
    const yaw = shot.beat==='launch' ? t*5.8 : shown ? -.45 : receiving ? 2.13 : 1.12
    if (revised && !shown && !receiving && !['aftermathWide','swingReveal'].includes(shot.beat!)) {
      const tumble=shot.beat==='launch' ? flight : 0
      const receive=cutaway ? e(flight,.66,.998) : 0
      mark.rotation.set(T.MathUtils.lerp(.15+.40*tumble,.15,receive),
        T.MathUtils.lerp(-.58+2.60*tumble,2.13,receive),T.MathUtils.lerp(-.13-.23*tumble,-.18,receive))
    } else mark.rotation.set(pitch,yaw,receiving ? -.18-.56*falling : shown ? -.26 : Math.PI*.28)
    shadow.position.set(position.x,.016,position.z)
    shadow.scale.set(.42,.30,1)
    shadow.material.opacity=.61/(1+4.7*position.y)
  }
}

function keepFlightClear(position:T.Vector3,actors:Cast357[],progress:number) {
  const arc=Math.sin(Math.PI*progress)
  position.y+=.28*arc
  position.z+=.27*arc
  const protection=e(progress,0,.19)*(1-e(progress,.81,1))
  for (const {built} of actors) {
    const centres=[built.rig.head.getWorldPosition(v(0,0,0)),
      built.rig.torso.localToWorld(v(0,.22,.11))]
    for (const centre of centres) {
      const room=.33**2-(position.x-centre.x)**2-(position.y-centre.y)**2
      if (room>0) position.z+=Math.max(0,centre.z+Math.sqrt(room)+.036-position.z)*protection
    }
  }
}

function cradle(actor:Cast357,revised:boolean) {
  return hand(actor,0).lerp(hand(actor,1),.5).add(revised ? v(.027,.121,.060) : v(.068,.13,-.01))
}

function sampleHand(actor:Cast357,shot:Shot357,marks:{side:number;release:number;t:number}) {
  const {side,release,t}=marks
  act357(actor,{t:release,seconds:release*(shot.frames-1)/24},shot)
  const at=hand(actor,side)
  act357(actor,{t,seconds:t*(shot.frames-1)/24},shot)
  return at
}

function connectStrike(actors:Cast357[],t:number,revised:boolean) {
  const hisoka=actors.find(actor=>actor.cue.role==='hisoka')!
  const shalnark=actors.find(actor=>actor.cue.role==='shalnark')!
  const certainty=revised ? e(t,.27,.40)*(1-e(t,.46,.54)) : e(t,.22,.40)*(1-e(t,.47,.73))
  const target=shalnark.built.rig.torso.localToWorld(v(.02,.18,.10))
  if (revised) {
    const attacker=hisoka.built.rig.torso.getWorldPosition(v(0,0,0))
    const normal=attacker.sub(target)
    normal.y=0
    target.addScaledVector(normal.normalize(),.20)
  }
  armToward(hisoka.built.rig,HISOKA_RIGHT,hand(hisoka,HISOKA_RIGHT).lerp(target,certainty))
}

function chargeFoot(root:T.Group):Frame {
  const rubber=ribbon(36,GUM_PROSTHESIS_COLOUR,.85)
  root.add(rubber.model)
  return (actors,t)=>{
    const hisoka=actors.find(actor=>actor.cue.role==='hisoka')!
    const foot=hisoka.built.joints.feet[HISOKA_RIGHT].getWorldPosition(v(0,0,0))
    const load=e(t,.12,.85)
    const marks=Array.from({length:33},(_,i)=>{
      const theta=i/32*Math.PI*2
      return v(foot.x+Math.cos(theta)*(.08+.10*load),.018+.022*Math.sin(theta)**2,
        foot.z+Math.sin(theta)*(.12+.13*load))
    })
    rubber.place(new T.CatmullRomCurve3(marks),.54*load)
  }
}

function headPath(beat:string,t:number,marks:{hold:T.Vector3;catchAt:T.Vector3;revised:boolean}) {
  if(beat==='launch') {
    const u = e(t,.29,.98)
    if (marks.revised && u>0) {
      const first=marks.hold.clone().add(v(-.14,.13,.68))
      const last=marks.catchAt.clone().add(v(.21,.17,.56))
      return new T.CubicBezierCurve3(marks.hold,first,last,marks.catchAt).getPoint(u)
    }
    const arc=Math.sin(Math.PI*u)
    return marks.hold.clone().lerp(marks.catchAt,u).add(v(0,.26*arc,0))
  }
  if(beat==='catchHead') return marks.catchAt
  if(beat==='strike') {
    const u=e(t,.43,.99)
    if (!marks.revised) return marks.catchAt.clone().lerp(headAtRest,u)
    const first=marks.catchAt.clone().add(v(-.33,-.37,.79))
    const last=headAtRest.clone().add(v(.22,.015,.48))
    return new T.CubicBezierCurve3(marks.catchAt,first,last,headAtRest).getPoint(u)
  }
  if(beat==='aftermathWide' || beat==='swingReveal') return headAtRest
  return marks.hold
}

function droppedPhone(root:T.Group,shot:Shot357):Frame {
  const device=makeShalnarkHandset()
  const shadow=contactShadow()
  root.add(device,shadow)
  let release:T.Vector3|undefined
  return (actors,t)=>{
    const shalnark=actors.find(actor=>actor.cue.role==='shalnark')
    const throwing=shalnark?.cue.pose==='runDrop'
    const u=throwing ? T.MathUtils.clamp((t-.39)/.43,0,1) : 1
    let seed=throwing ? hand(shalnark,1) : phoneAtRest
    if (shot.revision===7 && throwing && t>=.39) {
      release ??= sampleHand(shalnark,shot,{side:1,release:.39,t})
      seed=release.clone().add(v(-.045,0,-.045))
    }
    device.visible=!throwing || t>=.39
    device.position.copy(seed.clone().lerp(phoneAtRest,u*u))
    if (shot.revision===7 && throwing) device.position.add(v(-.32,0,.22).multiplyScalar(Math.sin(Math.PI*u)))
    device.rotation.set(-Math.PI/2*u,.21+3.15*u,.41)
    shadow.visible = device.visible
    shadow.scale.set(.21,.18,1)
    shadow.position.set(device.position.x,.02,device.position.z)
  }
}

export function crow() {
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(.11,.08);shape.lineTo(.42,.065);shape.lineTo(.56,-.052)
  shape.lineTo(.42,-.046);shape.lineTo(.47,-.079);shape.lineTo(.31,-.072)
  shape.lineTo(.35,-.11);shape.lineTo(.22,-.09);shape.lineTo(.04,-.055);shape.closePath()
  const ink=flat(0x1b1922)
  ink.side=T.DoubleSide
  const body=new T.Group()
  const hull=new T.Mesh(new T.SphereGeometry(1,12,8),ink)
  hull.scale.set(.089,.09,.192)
  const skull=new T.Mesh(new T.SphereGeometry(.058,12,8),ink)
  skull.position.set(0,.055,.166)
  body.add(hull,skull,block([.048,.042,.138],[0,.043,.25],0x32303a))
  const wings=[1,-1].map(side=>{
    const wing=new T.Mesh(new T.ShapeGeometry(shape),ink)
    wing.scale.x=side
    wing.rotation.x=-.73
    body.add(wing)
    return wing
  })
  return {body,wings}
}

function aftermath(root:T.Group,shot:Shot357):Frame {
  const murder=Array.from({length:4},()=>crow())
  root.add(...murder.map(bird=>bird.body))
  return (actors,t)=>{
    const shalnark=actors.find(actor=>actor.cue.pose==='hanging')
    if(shalnark) {
      const scale=shalnark.built.rig.head
      if(!scale.getObjectByName('park-face-detail')) {
        const spot=new T.Mesh(new T.SphereGeometry(.024,9,7),flat(0x693745))
        spot.name='park-face-detail';spot.position.set(.081,-.073,.112);spot.scale.set(.73,1.28,.25)
        scale.add(spot)
      }
    }
    murder.forEach(({body,wings},i)=>{
      const flight=i>1 ? e(t,.06+i*.038,.78) : 0
      body.position.set(-1.83+i*.41+2.2*flight,.12+(i===1?.09:0)+flight*(1.8+i*.18),-.12+i%3*.60-1.12*flight)
      body.rotation.set(.13*flight,.65+i*.49+flight*.7,0)
      wings.forEach((wing,s)=>{wing.rotation.z=(s? -1:1)*(flight>0 ? Math.sin(t*43+i)*.62 : .70) })
      body.visible=shot.beat==='swingReveal' || i!==3
    })
  }
}

export function makeV6Effects(root:T.Group,shot:Shot357) {
  const beat=shot.beat
  const frames:Frame[]=[]
  if(!beat) return (_actors:Cast357[],_t:number)=>{}
  if(['firstAura','machiRecoil'].includes(beat)) frames.push(afterglow(root))
  if(['capture','bindLimbs','machiThreat','depart'].includes(beat)) frames.push(bind(root,shot))
  if(['headReveal','runDrop','gumFoot','launch','catchHead','strike','aftermathWide','swingReveal'].includes(beat)) frames.push(handHead(root,shot))
  if(beat==='gumFoot') frames.push(chargeFoot(root))
  if(beat==='strike') frames.push((actors,t)=>connectStrike(actors,t,shot.revision===7))
  if(['runDrop','gumFoot','launch','catchHead','strike','aftermathWide','swingReveal'].includes(beat)) frames.push(droppedPhone(root,shot))
  if(['aftermathWide','swingReveal'].includes(beat) && shot.coverage?.kind!=='ravenWipe') frames.push(aftermath(root,shot))
  return (actors:Cast357[],t:number)=>frames.forEach(frame=>frame(actors,t))
}
