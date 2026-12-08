import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { makeShalnarkHandset, makeTroupeFigure } from './chapter357/troupeModels'
import { flat } from './set'
import { box, interior, sign, type Build } from './tourArchitecture'
import { panel, streetBroadcast } from './tourBroadcast'
import { visitor } from './tourGallery'
import { bothHands, contactShadow, hand, seated, upperBody, wrist } from './tourWitnessPose'
import { coverJoints } from './tourJointFinishes'
import type { Point } from './types'

export function portrait(set:Build, placement:{id:string;at:Point;turn:number;look?:Partial<HumanProfile>}) {
  const {id,at,turn}=placement
  const seen:HumanLook={id, kind:'combatant', spaceId:'heavens-arena', tierId:'gallery', at:[0,0], y:0, size:1,
    colour:0x817681, stage:0, hidden:false, human:{identity:id,role:'witness',pose:'idle',aura:'none'},
  }
  const actor=buildHumanFigure({THREE:T,glow:flat,seen,profile:{...humanProfile(seen), ...placement.look}})
  actor.root.position.set(...at); actor.root.rotation.y=turn
  set.root.add(actor.root)
  return humanAnimationRig(actor.turns)!
}

export function dogmanStreet(set:Build, texture:T.Texture) {
  streetBroadcast(set,texture,false)
  const crowd = [
    { at:[-1.49,0,.81] as Point, turn:2.08, variant:1, woman:true },
    { at:[-2.71,0,.49] as Point, turn:1.85, variant:2 },
    { at:[1.55,0,-.67] as Point, turn:2.08, variant:3 },
  ]
  for (const [i, spot] of crowd.entries()) {
    const viewer = visitor(set, spot)
    set.move.push(t => { viewer.rig.head.rotation.set(-.12-.06*t, .062*Math.sin(i+t*2.7), 0) })
  }
  const dogman=portrait(set,{id:'dogman',at:[.38,0,.18],turn:2.22})
  contactShadow(set,dogman)
  set.move.push(t=>{
    dogman.head.rotation.set(-.08+.06*t,-.19+.078*Math.sin(t*2.7),.018)
    dogman.torso.rotation.y=-.065*Math.sin(t*Math.PI)
    bothHands(dogman,[-.315,.96,.095],[.315,.96,.095])
  })
}

export function troupeMonitor(set:Build, texture:T.Texture) {
  interior(set,8)
  box(set,[3.5,2.97,.16],[1.62,1.48,-3.73],0x505054)
  box(set,[2.52,.83,.44],[.81,.415,-3.46],0x38383c)
  panel(set,texture,{at:[.81,1.54,-3.24],width:2.30,frame:true})
  const placements=[{id:'machi',at:[-.98,0,.14],turn:2.69},
    {id:'shalnark',at:[-.71,0,-.91],turn:2.52},{id:'kortopi',at:[-.37,0,-1.84],turn:2.50}] as const
  for(const [i,{id,at,turn}] of placements.entries()) {
    const actor=makeTroupeFigure(id)
    actor.root.position.set(...at); actor.root.rotation.y=turn
    set.root.add(actor.root)
    if(id==='machi') {
      seated(set,actor.rig,{seat:0x544953,legs:0x3e373e,size:.56})
      coverJoints(actor.rig,{knee:{colour:0xf0dfc9,radius:.074},elbow:{colour:0xf0dfc9,radius:.053}})
    }
    if(id==='shalnark') {
      const phone=makeShalnarkHandset()
      phone.scale.multiplyScalar(.47)
      phone.position.set(.007,-.021,.038)
      phone.rotation.x=-.58
      hand(actor.rig,1).add(phone)
      coverJoints(actor.rig,{elbow:{colour:0xf0c59f,radius:.052}})
    }
    contactShadow(set,actor.rig)
    const lean=upperBody(actor.rig)
    set.move.push(t=>{
      actor.rig.head.rotation.set(-.065+.055*Math.sin(t*3+i),-.20+.09*t,.018*Math.sin(i+t))
      actor.rig.torso.rotation.x = -.019 + .039*T.MathUtils.smoothstep(t,.19+i*.07,.76+i*.07)
      if(id==='machi') bothHands(actor.rig,[-.14,.94,.33],[.14,.963,.32])
      if(id==='shalnark') wrist(actor.rig,1,[.19,1.18+.16*t,.268])
      if(id==='kortopi') {
        lean(.10)
        bothHands(actor.rig,[-.07,1.10,.22],[.06,1.14,.22])
      }
    })
  }
}

export function wangArchive(set:Build, texture:T.Texture) {
  box(set,[8,.11,7.2],[0,-.06,-.56],0x4f4d50)
  box(set,[8,3.54,.15],[0,1.77,-3.28],0x525058)
  box(set,[.14,3.54,7.2],[-3.45,1.77,-.56],0x403e42)
  box(set,[.14,3.54,7.2],[3.49,1.77,-.56],0x454246)
  box(set,[3.40,.13,1.06],[.72,.84,-1.98],0x5b4f4e)
  box(set,[.17,.77,.94],[-.81,.39,-1.98],0x3e3739)
  box(set,[.17,.77,.94],[2.25,.39,-1.98],0x3e3739)
  box(set,[.52,.065,.30],[.92,.94,-2.18],0x313135)
  const hatch=new T.Mesh(new T.RingGeometry(.29,.352,32),flat(0x74707b))
  hatch.position.set(-1.88,1.97,-3.17); set.root.add(hatch)
  const port=new T.Mesh(new T.CircleGeometry(.282,32),flat(0x35384b))
  port.position.set(-1.88,1.97,-3.175); set.root.add(port)
  sign(set,[-1.88,2.38,-3.154],{text:'BLACK WHALE',width:1.05})
  for(const x of [-2.26,-1.48,2.47]) box(set,[.024,2.87,.053],[x,1.43,-3.17],0x696167)
  panel(set,texture,{at:[.92,1.52,-2.07],width:1.75,frame:true})
  const wang=portrait(set,{id:'keni-wang',at:[-.63,0,-.40],turn:2.34})
  seated(set,wang,{seat:0x514950,legs:0x343038,size:.59,back:true})
  contactShadow(set,wang)
  const remote=new T.Mesh(new T.BoxGeometry(.046,.145,.026),flat(0x34323a))
  remote.position.set(.016,-.053,.035)
  hand(wang,1).add(remote)
  set.move.push(t=>{
    const scan=T.MathUtils.smoothstep(t,.25,.67)
    wang.head.rotation.set(.08-.16*scan,.07+.21*scan,-.035)
    bothHands(wang,[-.145,.97,.30],[.13,1.08+.093*scan,.30+.073*scan])
  })
}
