import * as T from 'three'
import type { Cast357 } from './cast'
import { reachFor } from './hisokaBlocking'
import { ribbon } from './ribbon'

const pink = 0xf69ccd
const ease = T.MathUtils.smoothstep
const up = new T.Vector3(0,1,0)
const down = new T.Vector3(0,-1,0)
const ray = new T.Raycaster()
const point = (x:number,y:number,z:number) => new T.Vector3(x,y,z)
const finger = .053

function woundPoint(torso:T.Object3D, x:number) {
  const wound = torso.getObjectByName('open-collar-injury')!
  const origin = torso.localToWorld(point(x,.382,.42))
  const direction = point(0,0,-1).transformDirection(torso.matrixWorld)
  ray.set(origin,direction)
  const hit = ray.intersectObject(wound,false)[0]?.point
  return (hit ?? torso.localToWorld(point(x,.382,.096))).addScaledVector(direction,-.003)
}

function handAt(actor:Cast357, side:number, mark:{grip:T.Vector3; axis:T.Vector3}) {
  const {rig,joints} = actor.built
  const wrist = joints.hands[side]
  const end = mark.grip.clone().addScaledVector(mark.axis,-finger)
  reachFor(rig,side,{
    target:rig.figure.worldToLocal(end),
    bend:point(side === 0 ? -.84 : .86,-.32,.41),
  })
  const turn = wrist.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  wrist.quaternion.copy(turn.multiply(new T.Quaternion().setFromUnitVectors(down,mark.axis)))
  return wrist.localToWorld(point(0,-finger,0))
}

function makeNeedle(root:T.Group) {
  const needle = new T.Group()
  needle.name = 'machi-suture-needle'
  const shaft = new T.CatmullRomCurve3([
    point(0,-.016,0),point(0,.014,0),point(0,.050,0),point(0,.081,0),
  ])
  const steel = new T.MeshBasicMaterial({color:0xe9ebed})
  const curve = new T.Mesh(new T.TubeGeometry(shaft,12,.00175,6,false),steel)
  const tip = new T.Mesh(new T.ConeGeometry(.0018,.012,8),steel)
  tip.position.y = .085
  const eye = new T.Mesh(new T.TorusGeometry(.0042,.0011,6,12),steel)
  eye.position.y = -.016
  eye.name = 'machi-needle-eye'
  needle.add(curve,tip,eye)
  root.add(needle)
  return needle
}

function curve(a:T.Vector3, b:T.Vector3, lift:number) {
  const centre = a.clone().lerp(b,.50).addScaledVector(up,lift)
  return new T.QuadraticBezierCurve3(a,centre,b)
}

function needlePose(a:T.Vector3, b:T.Vector3, t:number) {
  const lower = ease(t,.24,.46)
  const pass = ease(t,.44,.58)
  const draw = ease(t,.59,.78)
  const recoil = ease(t,.85,.98)
  const end = a.clone().lerp(b,pass)
  const arc = .012*Math.sin(pass*Math.PI)
  const tip = point(.29,1.59,-.66).lerp(end,lower)
  tip.add(point(.125*draw+.07*recoil,.109*draw+.098*recoil+arc,.043*draw))
  const axis = point(-.65,-.28,-.24)
    .lerp(point(-.76,-.62,-.14),lower*(1-draw))
    .lerp(point(-.56,-.32,-.21),draw).normalize()
  return {axis,grip:tip.addScaledVector(axis,-.091),draw,recoil}
}

export function makeMachiStitches(root:T.Group, sideView=false) {
  const needle = makeNeedle(root)
  const feed = ribbon(30,pink,sideView ? .49 : .73)
  const lead = ribbon(22,pink,sideView ? .46 : .62)
  const seam = ribbon(20,pink,.65)
  root.add(feed.model,lead.model,seam.model)

  return (actors:{hisoka:Cast357;machi:Cast357}, t:number)=>{
    const {hisoka,machi} = actors
    const torso = hisoka.built.rig.torso
    const a = woundPoint(torso,.028)
    const b = woundPoint(torso,.075)
    const pose = needlePose(a,b,t)
    const right = handAt(machi,0,pose)
    const otherGrip = point(.39,1.44,-.245)
      .add(point(.055*pose.draw,.07*pose.draw+.07*pose.recoil,.085*pose.draw))
    if (sideView) otherGrip.add(point(.088,.035,.086).multiplyScalar(ease(t,.654,.74)))
    const otherAxis = right.clone().sub(otherGrip).normalize()
    const left = handAt(machi,1,{grip:otherGrip,axis:otherAxis})

    needle.position.copy(right)
    needle.quaternion.setFromUnitVectors(up,pose.axis)
    const eye = needle.localToWorld(point(0,-.016,0))
    const visible = ease(t,.08,.25)*(1-ease(t,.86,.99))
    const engaged = ease(t,.45,.61)*(1-ease(t,.81,.96))
    const drawThrough=sideView
      ? new T.CatmullRomCurve3([left,left.clone().lerp(eye,.46).add(point(.07,.024,.094)),eye])
      : curve(left,eye,-.043+.035*pose.draw)
    feed.place(drawThrough,visible)
    lead.place(curve(eye,b,.033*(1-pose.draw)),engaged)
    const loop = .027-.014*pose.draw
    seam.place(curve(a,b,loop),engaged)
  }
}
