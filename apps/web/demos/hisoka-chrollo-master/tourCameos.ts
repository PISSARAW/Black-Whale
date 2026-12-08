import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { humanAnimationRig, type AnimatedHuman } from '$film/tour/humanAnimation'
import { stride, WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '$film/tour/humanWalk'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { besideArenaStair, flat, makeSet } from './set'
import { box, interior, sign, type Build } from './tourArchitecture'
import { hallBroadcast, panel } from './tourBroadcast'
import { dressCameoHead, type Cameo } from './tourCameoHeads'
import { dressCameo } from './tourCameoClothes'
import { reactSpeech } from './tourPerformance'
import type { Point } from './types'

const looks = {
  wing: {
    skin: 0xd7b59d, build: 'slim', face: 'narrow', height: 1.06, hair: 0x23252a,
    hairStyle: 'swept', jacket: 0xd5cfca, shirt: 0xe9e3dd, trousers: 0x373944,
    signatures: [], expression: 'neutral',
  },
  zushi: {
    skin: 0xc99776, frame: 'child', build: 'average', face: 'round', height: .81,
    hair: 0x52372e, hairStyle: 'military', jacket: 0xd2cfc9, shirt: 0x333139,
    trousers: 0xdfdad1, signatures: [], expression: 'anxious',
  },
  gon: {
    skin: 0xd0a47d, frame: 'child', build: 'slim', face: 'round', height: .92, hair: 0x252f25,
    hairStyle: 'short', jacket: 0x496a48, shirt: 0xd4ccbf, accent: 0x896250,
    trousers: 0x555a4c, signatures: [], expression: 'neutral',
  },
  mito: {
    skin: 0xd7aa92, build: 'slim', face: 'narrow', height: .94, hair: 0xa26448,
    hairStyle: 'bob', jacket: 0x965c57, shirt: 0xc3b3a5, trousers: 0x51474a,
    accent: 0x5c7768, signatures: [], expression: 'neutral',
  },
} as const satisfies Record<string, Partial<HumanProfile>>

function spectator(set: Build, spot: { who: Cameo; at: Point; turn: number }) {
  const { who, at, turn } = spot
  const seen: HumanLook = {
    id: `tower-spectator-${who}`, kind: 'combatant', spaceId: 'heavens-arena', tierId: 'gallery',
    at: [0, 0], y: 0, size: 1, colour: 0x827972, stage: 0, hidden: false,
    human: { identity: who, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = { ...humanProfile(seen), ...looks[who] }
  const actor = buildHumanFigure({ THREE: T, glow: flat, seen, profile })
  const rig = humanAnimationRig(actor.turns)!
  dressCameoHead(rig.head,who)
  dressCameo(rig,who)
  actor.root.position.set(...at)
  actor.root.rotation.y = turn
  set.root.add(actor.root)
  return rig
}

function speaking(set: Build, actor: AnimatedHuman, speaker: Cameo) {
  set.move.push(t => {
    const level = reactSpeech(actor.head,speaker,t)
    actor.head.rotation.x -= level*.032
  })
}

export function arenaCameos(set: Build) {
  const deck = makeSet(351, position => besideArenaStair(position) ||
    ((position.tier === 4 || position.tier === 5) && Math.abs(position.x) < 1.44 && position.z < 0))
  set.root.add(deck.root)
  const wing = spectator(set,{who:'wing',at:[-.55,3.728,-12.67],turn:.10})
  const zushi = spectator(set,{who:'zushi',at:[.53,3.728,-12.62],turn:-.09})
  set.move.push(t => {
    wing.head.rotation.set(.105 + .034*Math.sin(t*2.9), -.08 * t, 0)
    const glance = T.MathUtils.smoothstep(t,.22,.52)*(1-T.MathUtils.smoothstep(t,.65,.95))
    zushi.head.rotation.set(.055-.13*glance,-.25*glance,.04*glance)
  })
  speaking(set,zushi,'zushi')
}

export function zushiGyo(set: Build) {
  interior(set, 6)
  for (const x of [-1.34, 1.34]) box(set, [.18, 2.92, .23], [x, 1.48, -.10], 0x53545a)
  box(set, [2.83, .11, .26], [0, .86, -.10], 0x696970)
  box(set, [2.85, .09, .24], [0, 2.74, -.10], 0x696970)
  box(set, [.18, 2.96, .24], [-1.33, 1.48, -2.40], 0x55555b)
  const zushi = spectator(set, {who:'zushi', at:[.12,0,-1.80], turn:.01})
  const wing = spectator(set, {who:'wing', at:[-.69,0,-2.36], turn:.19})
  const eye = new T.MeshBasicMaterial({ color:0xffe6bf, transparent:true, opacity:0, depthWrite:false })
  for (const side of [-1, 1]) {
    const iris = new T.Mesh(new T.RingGeometry(.012, .0165, 32).scale(.84, 1.27, 1), eye)
    iris.position.set(side*.080, .010, .145)
    iris.rotation.y = side*.34
    zushi.head.add(iris)
  }
  set.move.push(t => {
    const eyes = T.MathUtils.smoothstep(t,.19,.38)
    zushi.head.rotation.set(.017 + eyes*.11, -.055*(1-eyes), -.025*(1-eyes))
    wing.head.rotation.set(.111, .10 - eyes*.15, 0)
    eye.opacity = eyes*.71
  })
  speaking(set,zushi,'zushi')
}

function leaveTier(rig: AnimatedHuman, path: { x:number; turn:number; starts:number }) {
  const root = rig.figure.parent!, y=rig.figure.position.y
  const initialHeading=Math.asin(path.x/12.67)
  const metrePerSecond=WALK_STRIDE_METRES/WALK_STRIDE_SECONDS*rig.figure.scale.y
  for (const arm of rig.arms) arm.userData.hang={position:arm.position.clone(),rotation:arm.rotation.clone(),elbow:arm.children[1].rotation.clone()}
  return (t:number) => {
    const seconds=t*99/24
    const travel=Math.max(0,seconds-path.starts)
    const moving=T.MathUtils.smoothstep(travel,0,.24)
    const distance=Math.max(0,travel-.12*moving)*.91
    const heading=initialHeading+distance/12.67
    root.rotation.y=T.MathUtils.lerp(path.turn,Math.PI/2-heading,T.MathUtils.smoothstep(seconds,path.starts-.45,path.starts+.30))
    root.position.x=Math.sin(heading)*12.67; root.position.z=-Math.cos(heading)*12.67
    rig.figure.position.y=y
    if (travel > 0) {
      stride(rig,{ seconds:distance/metrePerSecond, hips:[0,0] })
      rig.figure.position.y=T.MathUtils.lerp(y,rig.figure.position.y,moving)
      for (const [i,leg] of rig.legs.entries()) {
        leg.rotation.x *= moving
        rig.knees[i].rotation.x *= moving
        rig.knees[i].children[1].rotation.x *= moving
      }
    }
  }
}

export function arenaEvacuation(set: Build) {
  const deck=makeSet(353,position=>besideArenaStair(position)||
    (position.tier===4 && position.x>-1.53 && position.x<4.2 && position.z<0))
  set.root.add(deck.root)
  const wing=spectator(set,{who:'wing',at:[-.55,3.728,-12.66],turn:.10})
  const zushi=spectator(set,{who:'zushi',at:[.53,3.728,-12.66],turn:-.09})
  set.move.push(leaveTier(wing,{x:-.55,turn:.10,starts:1.55}),leaveTier(zushi,{x:.53,turn:-.09,starts:1.77}))
  set.move.push(t=>{
    const alarm=T.MathUtils.smoothstep(t,.04,.23)*(1-T.MathUtils.smoothstep(t,.40,.65))
    zushi.head.rotation.set(.08,-.32*alarm,-.07*alarm)
    wing.head.rotation.set(.08,T.MathUtils.lerp(.09,-.23,T.MathUtils.smoothstep(t,.25,.58)),0)
  })
  speaking(set,zushi,'zushi'); speaking(set,wing,'wing')
}

type HallBeat = 'observe' | 'hypothesis' | 'evidence'

export function hallCameos(set: Build, texture: T.Texture, beat: HallBeat = 'observe') {
  hallBroadcast(set,texture,false)
  sign(set,[-.68,2.64,-3.368],{text:'←  CONCOURSE',width:1.11})
  const wing=spectator(set,{who:'wing',at:[-.78,0,-.30],turn:2.61})
  const zushi=spectator(set,{who:'zushi',at:[.03,0,-1.97],turn:2.57})
  set.move.push(t=>{
    const considers=T.MathUtils.smoothstep(t,.22,.52)*(1-T.MathUtils.smoothstep(t,.64,.91))
    wing.head.rotation.set(.025,-.18-.19*considers,0)
    zushi.head.rotation.set(-.12-.06*considers,-.18-.36*considers,0)
    if (beat==='hypothesis') {
      const pointsBack=T.MathUtils.smoothstep(t,.55,.72)
      zushi.head.rotation.y-=.13*considers
      wing.head.rotation.x+=.12*pointsBack
      wing.head.rotation.y+=.16*pointsBack
    }
    if (beat==='evidence') {
      const recoil=T.MathUtils.smoothstep(t,0,.14)*(1-T.MathUtils.smoothstep(t,.23,.49))
      zushi.head.rotation.x-=.17*recoil
      zushi.arms[1].rotation.x=-.38*recoil
      wing.head.rotation.x+=.05*Math.sin(t*7.7)*considers
    }
  })
  speaking(set,zushi,'zushi'); speaking(set,wing,'wing')
}

function islandRoom(set: Build) {
  box(set,[7.8,.14,7.7],[0,-.076,-.58],0x60524e)
  for (let i=-7;i<=7;i++) box(set,[.013,.003,7.52],[i*.49,-.004,-.58],0x493f3c)
  box(set,[7.8,3.12,.14],[0,1.56,-3.65],0x91817a)
  box(set,[.14,3.12,7.70],[-3.83,1.56,-.58],0x70615d)
  box(set,[.14,3.12,7.70],[3.83,1.56,-.58],0x796b65)
  box(set,[7.8,.12,7.68],[0,3.12,-.58],0x665953)
  box(set,[7.8,.55,.13],[0,.275,-3.55],0x675651)
  for (const x of [-2.64,.18,2.88]) box(set,[.082,3.06,.08],[x,1.53,-3.53],0x5f504b)
  window(set)
  box(set,[2.09,.83,.50],[.84,.411,-3.17],0x665551)
  box(set,[2.15,.09,.58],[.84,.863,-3.17],0x776762)
  box(set,[.50,.057,.27],[.84,.929,-3.13],0x37333a)
  box(set,[1.45,.10,.53],[-2.65,.44,1.52],0x7d695b)
  for (const x of [-3.20,-2.10]) box(set,[.10,.44,.42],[x,.22,1.52],0x6a574d)
}

function homework(set:Build) {
  box(set,[.62,.06,.42],[-.34,.83,-3.05],0x6f665e)
  const book=box(set,[.27,.023,.20],[-.40,.875,-3.02],0xb0aaa2)
  book.rotation.y=-.14
  box(set,[.018,.018,.165],[-.22,.872,-3.01],0x875b51).rotation.y=-.46
}

function window(set: Build) {
  box(set,[1.61,1.31,.10],[-1.51,1.89,-3.52],0x5f504c)
  box(set,[1.43,1.12,.065],[-1.51,1.89,-3.456],0x4e5057)
  box(set,[1.40,.33,.01],[-1.51,1.52,-3.417],0x424649)
  for (const x of [-2.22,-1.51,-.80]) box(set,[.04,1.17,.024],[x,1.89,-3.413],0x73706c)
  box(set,[1.48,.036,.027],[-1.51,1.83,-3.405],0x77726c)
  box(set,[1.76,.064,.276],[-1.51,1.26,-3.40],0x75635d)
}

export function islandCameos(set: Build, texture: T.Texture) {
  islandRoom(set)
  homework(set)
  panel(set,texture,{at:[.84,1.48,-2.96],width:1.72,frame:true})
  const gon = spectator(set,{who:'gon',at:[.03,0,-1.33],turn:2.62})
  const mito = spectator(set,{who:'mito',at:[-.36,0,-.46],turn:2.69})
  set.move.push(t => {
    gon.head.rotation.set(-.064-.035*Math.sin(t*2.8),-.22+.032*Math.sin(t*2),0)
    const look = T.MathUtils.smoothstep(t,.41,.76)
    mito.head.rotation.set(.08*look,-.16-.17*look,-.03*look)
  })
  speaking(set,gon,'gon'); speaking(set,mito,'mito')
}
