import * as T from 'three'
import { box, sign, type Build } from './tourArchitecture'
import { panel } from './tourBroadcast'
import { portrait } from './tourRemoteCast'
import { dressWitness, guestLooks } from './tourWitnessWardrobe'
import { acting } from './tourWitnessActing'
import { electronicsShop, hotelRoom, zoldyckRoom } from './tourWitnessLocations'
import type { Point } from './types'

type StandardInterior = 'hideout' | 'clinic' | 'apartment' | 'club'
type Interior = StandardInterior | 'meeting' | 'travel' | 'guest' | 'lounge' | 'zoldyck' | 'television'
type Camera = [from:Point, look:Point, lens:number, travel:Point]
type Viewer = { id:string; at:Point; turn:number }
type Room = { interior:Interior; camera:Camera; cast:Viewer[]; centre?:Point; screen?:number }

const solo = (id:string, at:Point=[-.78,0,-.55], turn=2.37):Viewer => ({ id, at, turn })
const shopCast=[
  solo('phinks-magcub',[-1.16,0,.03],2.20),
  solo('feitan-portor',[-.88,0,-1.23],2.34),
  solo('shizuku-murasaki',[-.27,0,-.73],2.31),
  solo('bonolenov-ndongo',[-.20,0,-1.92],2.25),
]

export const spectatorRooms: Record<number, Room> = {
  136: { interior:'meeting', camera:[[2.66,1.38,-.53],[.00,1.14,-1.54],47,[-.25,.04,-.07]],
    cast:[solo('kurapika',[-.80,0,-.40],2.34),solo('queen-oito',[-1.53,0,-1.91],.89)] },
  137: { interior:'hideout', camera:[[2.62,1.32,-.22],[.06,1.22,-1.61],51,[-.19,.02,-.05]],
    cast:[solo('nobunaga-hazama',[-.99,0,.04],2.26),solo('franklin-bordeau',[-.68,0,-1.34],2.26)],
    screen:2.05 },
  138: { interior:'zoldyck', camera:[[2.50,1.49,-.50],[.06,1.35,-1.54],48,[-.13,-.04,-.08]],
    cast:[solo('illumi',[-.95,0,-.18],2.30),solo('kalluto-zoldyck',[-.55,0,-1.20],2.45)] },
  139: { interior:'lounge', camera:[[2.04,1.29,-.61],[.16,1.19,-1.50],46,[-.20,-.025,-.03]],
    cast:[solo('biscuit-krueger',[-.51,0,-.50],2.44)] },
  140: { interior:'club', camera:[[2.39,1.39,-.59],[.07,1.20,-1.49],46,[-.19,.03,-.07]],
    cast:[solo('goreinu',[-.67,0,-.47],2.43)], centre:[.89,1.55,-2.52] },
  141: { interior:'travel', camera:[[2.39,1.24,-.26],[.08,.90,-1.32],51,[-.22,-.035,-.16]],
    cast:[solo('killua',[-.81,0,.04],2.23),solo('alluka',[-.69,0,-.91],2.33)] },
  142: { interior:'clinic', camera:[[2.41,1.64,-.56],[.19,1.47,-1.45],47,[-.15,.03,-.07]],
    cast:[solo('leorio-paradinight',[-.63,0,-.38],2.37)], centre:[.94,1.55,-2.64] },
  143: { interior:'television', camera:[[3.33,1.55,-.77],[.00,1.25,-1.48],54,[-.23,.035,-.05]], cast:shopCast },
  144: { interior:'television', camera:[[2.89,1.39,-1.13],[.05,1.20,-1.67],51,[-.15,.028,-.08]], cast:shopCast },
  145: { interior:'guest', camera:[[2.23,1.32,-.53],[.09,1.17,-1.47],46,[-.18,.025,-.07]],
    cast:[solo('melody',[-.77,0,-.40],2.35)] },
  146: { interior:'apartment', camera:[[2.26,1.40,-.38],[.11,1.25,-1.40],44,[-.15,.015,-.10]],
    cast:[solo('abengane',[-.73,0,-.52],2.41)], centre:[.86,1.54,-2.53] },
}

const finishes = {
  hideout:{ wall:0x49474d, stage:0x454349, cabinet:0x38373b, accent:0x636168 },
  clinic: { wall:0x696e70, stage:0x5b5e60, cabinet:0x4d5358, accent:0x8a908b },
  apartment:{ wall:0x685e67, stage:0x564f55, cabinet:0x4c424b, accent:0x8b7b82 },
  club:   { wall:0x62616a,stage:0x4c4a4b,cabinet:0x4e454b,accent:0x746e75 },
} as const

function windowWall(set:Build, type:StandardInterior) {
  const { wall, stage, accent } = finishes[type]
  box(set,[7.8,.11,7.6],[0,-.062,-.80],stage)
  box(set,[7.8,3.8,.14],[0,1.86,-3.67],wall)
  box(set,[.14,3.8,7.65],[-3.63,1.86,-.8],wall)
  box(set,[.14,3.8,7.65],[3.59,1.86,-.8],wall)
  box(set,[7.8,.12,7.6],[0,3.64,-.8],stage)
  box(set,[7.15,.11,.041],[0,.057,-3.58],accent)
  if (type === 'hideout') {
    for (const x of [-2.48,-1.10,.28,1.66,3.04]) box(set,[.027,3.17,.057],[x,1.62,-3.58],0x38373b)
    box(set,[1.36,.083,.30],[-1.74,2.50,-3.40],0x7b767a)
    box(set,[1.12,.029,.22],[-1.74,2.46,-3.40],0xbfbbba)
    return
  }
  const windowColour=type==='apartment'?0x797581:0x74767e
  box(set,[1.68,1.47,.07],[-1.60,1.93,-3.56],0x383842)
  box(set,[1.54,1.32,.08],[-1.60,1.94,-3.52],windowColour)
  for (const x of [-2.25,-1.59,-.95]) box(set,[.033,1.32,.027],[x,1.94,-3.466],0x47474e)
  box(set,[1.64,.045,.080],[-1.60,1.76,-3.45],0x52505a)
  box(set,[1.80,.062,.28],[-1.60,1.24,-3.42],accent)
}

function roomDetails(set:Build, type:StandardInterior) {
  switch(type) {
    case 'club': {
      box(set,[1.57,.087,.43],[-1.38,.55,-2.54],0x65585d)
      for (const x of [-.78,-1.99]) box(set,[.082,.55,.31],[x,.276,-2.54],0x4a424a)
      const ball=new T.Mesh(new T.SphereGeometry(.127,18,12),new T.MeshBasicMaterial({color:0xb39c84}))
      ball.position.set(-1.22,.72,-2.54)
      set.root.add(ball)
      break
    }
    case 'clinic':
      sign(set,[-1.18,2.66,-3.35],{text:'MEDICAL FACULTY',width:1.35})
      box(set,[1.80,.70,.47],[-1.25,.35,-2.45],0x7d7e82)
      box(set,[.30,.04,.43],[-.65,.73,-2.45],0xaaa7a2)
      break
    case 'apartment': {
      box(set,[1.54,.094,.36],[-1.47,.80,-2.54],0x756774)
      box(set,[.92,.057,.22],[-1.47,.871,-2.54],0x38303a)
      box(set,[.080,.77,.24],[-1.89,.38,-2.54],0x5b525c)
      box(set,[.080,.77,.24],[-1.04,.38,-2.54],0x5b525c)
      const ledge=box(set,[.46,.28,.05],[-1.43,1.42,-2.67],0x524952)
      ledge.rotation.x=-.19
      break
    }
    default:
      break
  }
}

export function remoteWitness(set:Build, texture:T.Texture, id:number) {
  const { interior, cast, centre=[.84,1.50,-2.83], screen=1.94 }=spectatorRooms[id]
  if(interior==='travel'||interior==='meeting'||interior==='guest'||interior==='lounge') hotelRoom(set,texture,interior)
  else if(interior==='television') electronicsShop(set,texture)
  else if(interior==='zoldyck') zoldyckRoom(set,texture)
  else {
    windowWall(set,interior)
    roomDetails(set,interior)
    const [x,y,z]=centre
    const tvBase=y-screen*9/32-.071
    const { cabinet, accent }=finishes[interior]
    box(set,[screen+.30,tvBase,.49],[x,tvBase/2,z-.18],cabinet)
    box(set,[screen+.36,.060,.56],[x,tvBase+.028,z-.18],accent)
    panel(set,texture,{ at:centre, width:screen, frame:true })
  }
  for (const viewer of cast) {
    const actor=portrait(set,{...viewer,look:guestLooks[viewer.id]})
    dressWitness(actor,viewer.id)
    acting(set,actor,viewer.id)
    if(viewer.id==='abengane') {
      const at=actor.figure.localToWorld(new T.Vector3(.08,.95,.52))
      const table=box(set,[.76,.062,.46],[at.x,at.y-.04,at.z],0x5f5053)
      table.rotation.y=viewer.turn
      const page=box(set,[.29,.013,.21],[at.x,at.y-.003,at.z],0xb3a7a4)
      page.rotation.y=viewer.turn
      box(set,[.13,at.y-.09,.13],[at.x,at.y*.50-.04,at.z],0x40393e)
    }
  }
}
