import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import type { Build } from './tourArchitecture'
import { plush } from './tourWitnessLocations'
import { bothHands, contactShadow, hand, knees, onFloor, seated, upperBody, wrist } from './tourWitnessPose'
import { flat } from './set'
import { coverJoints } from './tourJointFinishes'
import type { Point } from './types'

const ease=T.MathUtils.smoothstep
const seat={seat:0x555057,legs:0x39353c,size:.60}

function held(rig:AnimatedHuman,index:number,geometry:T.BufferGeometry,at:Point,colour:number) {
  const object=new T.Mesh(geometry,flat(colour))
  object.position.set(...at)
  hand(rig,index).add(object)
  return object
}

function read(rig:AnimatedHuman,x:number,y:number,z=0) {
  rig.head.rotation.set(x,y,z)
}

function seatedHands(rig:AnimatedHuman, height=.945, z=.29) {
  bothHands(rig,[-.14,height,z],[.14,height,z+.037])
}

export function acting(set:Build,rig:AnimatedHuman,id:string) {
  const root=rig.figure.parent!
  const turn=root.rotation.y
  const calm = (t:number) => (1-Math.cos(t*Math.PI))*.016
  let motion:(t:number)=>void
  switch(id) {
    case 'kurapika': {
      seated(set,rig,{seat:0x826b70,legs:0x54454e,size:.53,back:true})
      const lean=upperBody(rig)
      motion=t=>{
        const recognition=ease(t,.27,.68)
        read(rig,.10+.16*recognition,-.23+.46*recognition,-.028)
        lean(.043+.062*recognition)
        bothHands(rig,[-.137,.94,.29],[.108,.96+.06*recognition,.30])
      }
      break
    }
    case 'queen-oito': {
      seated(set,rig,{seat:0xb39c9f,legs:0x6d5e66,size:.56,back:true})
      const file=held(rig,0,new T.BoxGeometry(.265,.327,.019),[.055,-.099,.028],0xcbb7ad)
      motion=t=>{
        const reads=ease(t,.17,.69)
        read(rig,.25+.12*reads,.10-.08*reads)
        bothHands(rig,[-.113,1.083,.31],[.118,1.031,.355])
        file.rotation.set(-.31,-.058,.09)
      }
      break
    }
    case 'nobunaga-hazama': {
      seated(set,rig,{...seat,size:.67})
      coverJoints(rig,{knee:{colour:0xd3a17c,radius:.075}})
      const sword=rig.figure.getObjectByName('katana')
      if(sword) sword.visible=false
      const blade=new T.Mesh(new T.CylinderGeometry(.019,.019,.88,10),flat(0x28252c))
      blade.rotation.z=Math.PI/2-.055
      blade.position.set(0,.965,.35)
      rig.figure.add(blade)
      motion=t=>{read(rig,.08-.15*ease(t,.25,.7),.12,-.033); seatedHands(rig,1.005,.35)}
      break
    }
    case 'kalluto-zoldyck': {
      motion=t=>{
        const draw=ease(t,.18,.69)
        read(rig,.115+.13*draw,-.12+.25*draw,.04)
        bothHands(rig,[-.08,1.05,.29],[.08,1.06+.10*draw,.32])
      }
      break
    }
    case 'illumi': {
      const needle=held(rig,1,new T.CylinderGeometry(.008,.002,.21,10),[0,-.074,.039],0x77707f)
      const top=new T.Mesh(new T.SphereGeometry(.023,12,8),flat(0x98758a))
      top.position.y=.107; needle.add(top)
      motion=t=>{
        const interest=ease(t,.47,.74)
        read(rig,.06-.13*interest,.17+.11*interest,0)
        wrist(rig,1,[.184,1.11+.10*interest,.36])
        needle.rotation.z=.25+t*.68
      }
      break
    }
    case 'biscuit-krueger': {
      const lean=upperBody(rig)
      motion=t=>{
        const show=ease(t,.27,.65)
        read(rig,.05-.23*show,-.11+.29*show,-.085)
        lean(0,.044+.022*show)
        bothHands(rig,[-.05,1.07,.23],[.22+.04*show,1.14+.27*show,.22+.17*show])
      }
      break
    }
    case 'goreinu': {
      seated(set,rig,{...seat,size:.72})
      const lean=upperBody(rig)
      motion=t=>{
        const surge=ease(t,.12,.43)
        lean(.12+.18*surge)
        read(rig,-.12-.13*surge,-.15+.36*surge,.025)
        seatedHands(rig,.958,.36)
      }
      break
    }
    case 'killua': {
      onFloor(set,rig,'killua')
      motion=t=>{
        const tracks=ease(t,.16,.53), check=ease(t,.53,.86)
        read(rig,-.10-.25*tracks+.35*check,.20-.50*check,-.022*check)
        rig.torso.rotation.z=-.048*check
        bothHands(rig,[-.22,.93,.22],[.20,1.11-.08*check,.32])
      }
      break
    }
    case 'alluka': {
      onFloor(set,rig,'alluka')
      const toy=plush(set,[0,0,0],.36)
      motion=t=>{
        const surprise=ease(t,.14,.53), glances=ease(t,.64,.92)
        read(rig,-.07-.25*surprise+.10*glances,-.19+.23*surprise+.56*glances,-.08*glances)
        const y=1.044+.053*surprise
        toy.position.copy(rig.figure.localToWorld(new T.Vector3(0,y-.205,.329)))
        toy.rotation.y=turn-.24
        bothHands(rig,[-.126,y,.387],[.121,y-.016,.392])
      }
      break
    }
    case 'leorio-paradinight': {
      const lean=upperBody(rig)
      const clipboard=held(rig,0,new T.BoxGeometry(.235,.31,.023),[.033,-.156,.027],0x99978c)
      const page=new T.Mesh(new T.PlaneGeometry(.204,.261),flat(0xcac0b4))
      page.position.z=.013; clipboard.add(page)
      motion=t=>{
        const alarm=ease(t,.15,.57)
        lean(.04+.15*alarm)
        read(rig,-.045-.12*alarm,.06+.27*alarm,.035)
        wrist(rig,0,[-.12,1.15-.175*alarm,.31])
        wrist(rig,1,[.29,1.08,.20+.15*alarm])
        clipboard.rotation.set(.16,.18,-.21)
      }
      break
    }
    case 'franklin-bordeau': {
      seated(set,rig,{seat:0x454451,legs:0x2d2b32,size:.85,back:true})
      motion=t=>{read(rig,-.02-.11*ease(t,.24,.70),.08,-.012); seatedHands(rig,.99,.34)}
      break
    }
    case 'phinks-magcub': {
      const teal=0x075044
      coverJoints(rig,{shoulder:{colour:teal,radius:.071},elbow:{colour:teal,radius:.055},shoulderInset:.02})
      knees(rig,[[.12,.10],[-.12,.34]],.108)
      const lean=upperBody(rig)
      motion=t=>{
        const leans=ease(t,.23,.68)
        lean(.06+.13*leans,.04)
        read(rig,-.09,.28+.15*leans,.016)
        wrist(rig,1,[.201,.981,.16])
      }
      break
    }
    case 'feitan-portor': {
      const lean=upperBody(rig)
      motion=t=>{
        lean(.02,-.07)
        read(rig,.18-.26*ease(t,.45,.82),.25,-.035)
        bothHands(rig,[-.08,1.095,.24],[.055,1.07,.269])
      }
      break
    }
    case 'shizuku-murasaki': {
      seated(set,rig,{...seat,size:.56,back:true})
      motion=t=>{
        const adjust=ease(t,.15,.39)*(1-ease(t,.63,.94))
        read(rig,.06-.10*adjust,.16,.06*adjust)
        const rest=new T.Vector3(.16,.95,.27)
        const temple=rig.figure.worldToLocal(rig.head.localToWorld(new T.Vector3(.144,.022,.123)))
        const grip=rest.lerp(temple,adjust)
        wrist(rig,1,[grip.x,grip.y,grip.z])
        wrist(rig,0,[-.15,.958,.35])
      }
      break
    }
    case 'bonolenov-ndongo': {
      const bandage=0xa7bbc8
      coverJoints(rig,{
        shoulder:{colour:bandage,radius:.073},elbow:{colour:bandage,radius:.055},knee:{colour:bandage,radius:.068},
        shoulderInset:.014,
      })
      knees(rig,[[.09,.10],[-.09,.28]],.085)
      motion=t=>{
        const brace=ease(t,.45,.81)
        read(rig,-.04-.08*brace,.17+.17*brace)
        wrist(rig,0,[-.218,1.12-.12*brace,.077])
        wrist(rig,1,[.11,1.01+.12*brace,.175])
      }
      break
    }
    case 'melody': {
      seated(set,rig,{...seat,size:.49})
      const flute=rig.figure.getObjectByName('signature-flute')!
      hand(rig,1).add(flute)
      flute.position.set(0,-.065,.033)
      motion=t=>{
        const listens=ease(t,.23,.73)
        read(rig,.105-.18*listens,-.02+.35*listens,-.15*listens)
        wrist(rig,1,[.14,1.10-.13*listens,.29])
        wrist(rig,0,[-.15,1.05,.31])
        flute.rotation.z=Math.PI*.48
      }
      break
    }
    case 'abengane': {
      seated(set,rig,{...seat,size:.57,back:true})
      const writing=held(rig,1,new T.CylinderGeometry(.008,.01,.17,10),[0,-.074,.031],0x44343c)
      const lean=upperBody(rig)
      motion=t=>{
        const takesNote=ease(t,.46,.74)
        read(rig,-.03+.29*takesNote,.19-.34*takesNote,-.035)
        lean(.092+.063*takesNote)
        wrist(rig,1,[.14,.984+takesNote*.05,.37])
        wrist(rig,0,[-.14,1.00,.31])
        writing.rotation.z=.35+Math.sin(t*21)*.12*takesNote
      }
      break
    }
    default:
      motion=t=>{read(rig,.055-calm(t),.13); rig.torso.rotation.x=calm(t)}
  }
  contactShadow(set,rig,id==='killua'||id==='alluka')
  set.move.push(motion)
}
