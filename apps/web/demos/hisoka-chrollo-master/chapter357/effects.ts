import * as T from 'three'
import { contactShadow } from '../lighting'
import type { Cast357 } from './cast'
import { HISOKA_RIGHT, MATTRESS, PILLOW } from './hisokaBlocking'
import { makeMachiStitches } from './machiStitches'
import { ribbon } from './ribbon'
import { bungeeCastProgress } from './powerTiming'
import { makeShalnarkHandset, makeTroupeFigure } from './troupeModels'
import type { Shot357 } from './types'
import { makeV6Effects } from './v6Effects'

const V = (x: number,y: number,z: number) => new T.Vector3(x,y,z)
function handOf(actor: Cast357, side: number) {
  return actor.built.joints.hands[side].getWorldPosition(new T.Vector3())
}

function restraint(torso: T.Object3D) {
  const points = Array.from({length:41},(_,i)=>{
    const u = i/40
    const angle = u*Math.PI*4 + .35
    return torso.localToWorld(V(Math.cos(angle)*.282,.064-.158*u,Math.sin(angle)*.169))
  })
  return new T.CatmullRomCurve3(points, false)
}

function ties(root: T.Group) {
  const line = ribbon(25)
  const held = ribbon(42)
  root.add(line.model,held.model)
  return (actors: Cast357[], shot: Shot357, t: number) => {
    const start = handOf(actors[0],HISOKA_RIGHT)
    const torso = actors[1].built.rig.torso
    const wrap = restraint(torso)
    const travel = shot.id === '357.14' ? bungeeCastProgress(t,shot.frames) : 1
    const tip = start.clone().lerp(wrap.getPoint(0),travel)
    const sag = .074 / Math.max(1,start.distanceTo(tip))
    const mid = start.clone().lerp(tip,.54).add(V(0,-sag,.027))
    line.place(new T.QuadraticBezierCurve3(start,mid,tip),Math.min(1,travel*3)*.91)
    held.place(wrap,travel===1 ? .92 : 0)
  }
}

function handset(root: T.Group) {
  const device = new T.Group()
  const prop = makeShalnarkHandset()
  prop.position.y = -.046
  const screen = prop.getObjectByName('shalnark-handset-screen') as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>
  const lit = screen.material.clone()
  screen.material = lit
  device.add(prop)
  const shadow = contactShadow()
  root.add(shadow,device)
  return (shot: Shot357,t: number, actors: Cast357[]) => {
    const falling = shot.id === '357.19'
    const u = falling ? T.MathUtils.clamp((t-.28)/.50,0,1) : 1
    const ground = V(-.89,.033,.28)
    device.visible = !falling || t >= .28
    const bounce = t > .78 && falling ? .07*Math.sin((t-.78)*49)*Math.exp(-(t-.78)*26) : 0
    const release = falling ? handOf(actors[0],1) : ground
    device.position.copy(release.lerp(ground,u*u))
    device.position.y += Math.max(0,bounce)
    device.rotation.set(-Math.PI/2+6.24*u+Math.max(0,bounce),.12,.55+6.32*u)
    shadow.position.set(device.position.x,.032,device.position.z)
    shadow.scale.set(.21,.15,1)
    shadow.material.opacity = device.visible ? .46/(1+device.position.y*3) : 0
    lit.color.setHex(!falling && t > .62 ? 0x30353d : 0x9ca79d)
  }
}

function kortopiSilhouette(root: T.Group) {
  const figure = makeTroupeFigure('kortopi')
  const profile = figure.rig.head.clone(true)
  profile.name = 'kortopi-aftermath-silhouette'
  profile.position.set(0,0,0)
  profile.rotation.set(1.49,.21,.53)
  profile.scale.multiplyScalar(.74)
  const mark = new T.Group()
  const shadow = contactShadow()
  mark.add(profile)
  root.add(shadow,mark)
  return (shot: Shot357,t: number) => {
    const inAir = shot.id === '357.19'
    const u = inAir ? T.MathUtils.clamp((t-.15)/.59,0,1) : 1
    mark.visible = !inAir || t >= .15
    const floor = .155
    const height = inAir ? T.MathUtils.lerp(1.05,floor,u*u)+.26*Math.sin(Math.PI*u) : floor
    mark.position.set(T.MathUtils.lerp(.19,-1.43,u),height,T.MathUtils.lerp(-.39,.23,u))
    mark.rotation.set(Math.PI*(1-u),.27+5.8*(1-u),.19*(1-u))
    shadow.position.set(mark.position.x,.033,mark.position.z)
    shadow.scale.set(.51,.30,1)
    shadow.material.opacity = mark.visible ? .52/(1+height*4) : 0
  }
}

function cotShadows(root:T.Group) {
  const shadows = Array.from({length:4},()=>contactShadow())
  const joints = ['head','torso','pelvis'] as const
  root.add(...shadows)
  return (actor:Cast357)=>{
    const {rig} = actor.built
    const sizes = [[.48,.51],[.62,.96],[.55,.52],[.32,.95]]
    const points = [...joints.map(joint=>rig[joint].getWorldPosition(new T.Vector3())),
      rig.legs[1].localToWorld(V(0,-.45,0))]
    const surface = [PILLOW.top,MATTRESS.top,MATTRESS.top,MATTRESS.top]
    const strength = [.69,.43,.65,.43]
    shadows.forEach((shadow,i)=>{
      const {x,y,z} = points[i]
      shadow.position.set(x,surface[i]+.0008,z)
      if (i === 0) shadow.position.y = Math.abs(z-PILLOW.centre)<.19 ? PILLOW.top+.0008 : MATTRESS.top+.0008
      shadow.scale.set(...sizes[i] as [number,number],1)
      shadow.material.opacity = strength[i] * (1-T.MathUtils.smoothstep(y-surface[i],.12,.48))
    })
  }
}

export function makeEffects(shot: Shot357) {
  const root = new T.Group()
  const tether = !shot.beat && ['357.14','357.15'].includes(shot.id) ? ties(root) : undefined
  const detailPhone = !shot.beat && ['357.19','357.20'].includes(shot.id) ? handset(root) : undefined
  const hairSilhouette = detailPhone ? kortopiSilhouette(root) : undefined
  const thread = (shot.beat ? shot.beat==='stitches' : shot.id==='357.06')
    ? makeMachiStitches(root,shot.coverage?.kind==='needle') : undefined
  const extension = makeV6Effects(root,shot)
  const cot = shot.actors?.some(actor=>actor.role === 'hisoka' &&
    ['body','pulse','wake','recover','rise'].includes(actor.pose)) ? cotShadows(root) : undefined
  return {root, frame(actors: Cast357[],t: number) {
    tether?.(actors,shot,t)
    detailPhone?.(shot,t,actors)
    hairSilhouette?.(shot,t)
    thread?.({hisoka:actors[0],machi:actors[1]},t)
    cot?.(actors[0])
    extension(actors,t)
  }}
}
