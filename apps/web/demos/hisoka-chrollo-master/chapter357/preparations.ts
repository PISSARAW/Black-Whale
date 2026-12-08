import * as T from 'three'
import { block, flat } from '../set'
import { makeFilmFigure } from '../filmCast'
import { performer, type Performer } from '../../without-you-opening/cast'
import { touch } from '../../without-you-opening/wormMotion'
import { lightPool, paintedPlane, paintedTexture } from './setDecor'
import { sectionImage } from './shipScreen'
import { armToward } from './v6Motion'
import type { Preparation357, Shot357 } from './types'

const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const ease=T.MathUtils.smoothstep

function room(back:number,floor:number,royal=false) {
  const root=new T.Group()
  root.add(block([8,.10,7],[0,-.05,-.65],floor),
    block([8,3.8,.14],[0,1.9,-2.36],back),
    block([8,.13,.09],[0,.17,-2.25],royal ? 0x9b7758 : 0x556472),
    block([.14,3.8,6],[-3.4,1.9,-.47],back),
    block([8,.10,.14],[0,2.95,-2.25],royal ? 0xb48a57 : 0x47535d))
  const trim=royal ? 0x945f48 : 0x435361
  for (const x of [-2.9,-1.45,0,1.45,2.9]) {
    root.add(block([.065,2.47,.05],[x,1.52,-2.235],trim))
  }
  for(const z of [-1.9,-.8,.3,1.4,2.5])
    root.add(block([7,.004,.013],[0,.001,z],royal ? 0x59404b : 0x3e4955))
  root.add(lightPool([0,.007,-.08],[4.3,4.0],{colour:royal ? 0xffc984 : 0x9dc6d2,opacity:.26}))
  return root
}

function windowIn(root:T.Group,x:number,width:number,royal=false) {
  const sky=paintedTexture([420,360],c=>{
    const tint=c.createLinearGradient(0,0,0,360)
    tint.addColorStop(0,royal?'#2a3848':'#1a2636')
    tint.addColorStop(1,royal?'#a4887d':'#526c85')
    c.fillStyle=tint;c.fillRect(0,0,420,360)
    c.fillStyle=royal?'#454555':'#263242'
    for(let i=0;i<11;i++){
      const high=46+(i*29)%126
      c.fillRect(i*43,360-high,41,high)
      c.fillStyle='#bba785'
      for(let y=382-high;y<348;y+=22) c.fillRect(15+i*43,y,4,8)
      c.fillStyle=royal?'#454555':'#263242'
    }
  })
  root.add(block([width+.12,1.72,.07],[x,1.94,-2.192],royal ? 0xaf8862 : 0x526576),
    paintedPlane([width,1.58],[x,1.94,-2.138],sky),
    block([.035,1.58,.04],[x,1.94,-2.107],royal ? 0xad885f : 0x637787),
    block([width,.032,.04],[x,1.92,-2.107],royal ? 0xad885f : 0x637787))
}

function counter(root:T.Group,{width,top,at,finish}:{width:number;top:number;at:[number,number];finish:number}) {
  const [x,z]=at
  root.add(block([width,.075,.63],[x,top-.0375,z],finish),
    block([width*.92,.66,.47],[x,.43,z-.04],0x383740),
    block([width*.91,.15,.48],[x,.08,z-.045],0x272d37))
}

function paper(name:string,subheading:string,at:[number,number,number],turn=0) {
  const map=paintedTexture([384,256],c=>{
    c.fillStyle='#e2d4b8';c.fillRect(0,0,384,256)
    c.strokeStyle='#7c6f63';c.lineWidth=2;c.strokeRect(12,12,360,232)
    c.fillStyle='#454a50';c.font='600 25px sans-serif';c.fillText(name,27,64)
    c.font='18px sans-serif';c.fillText(subheading,27,100)
    for(let i=0;i<5;i++)c.fillRect(27,128+i*18,164+i%2*58,2)
  })
  const sheet=paintedPlane([.31,.207],at,map)
  sheet.rotation.set(-Math.PI/2,0,turn)
  return sheet
}

function itemOn(root:T.Group,x:number,y:number,z:number,color=0x5e493d) {
  const item=new T.Group()
  item.position.set(x,y,z)
  item.add(block([.44,.224,.30],[0,.115,0],color),
    block([.445,.019,.306],[0,.154,0],0x272c39),
    block([.22,.025,.033],[0,.221,-.026],0xa48a65),
    block([.045,.055,.013],[-.13,.14,.156],0xb39767),
    block([.045,.055,.013],[.13,.14,.156],0xb39767))
  root.add(item)
  return item
}

function actor(root:T.Group,id:string,x:number,z:number,heading=0) {
  const who=performer({id,position:[x,0,z],heading})
  root.add(who.root)
  return who
}

function placePalm(who:Performer,side:number,point:T.Vector3,amount:number) {
  const from=who.root.position
  touch(who,side,{point,amount,fingers:v(0,0,1),palm:v(0,-1,0),
    pole:v(from.x+(side===0?-.44:.44),.76,from.z+.25),pose:'book'})
}

async function civilOffice() {
  const root=room(0x364755,0x293740)
  windowIn(root,-2.09,1.63)
  counter(root,{width:2.55,top:1.04,at:[-.06,.00],finish:0x626e76})
  const registration=await sectionImage(true)
  const poster=paintedTexture([820,500],c=>{
    c.fillStyle='#101e30';c.fillRect(0,0,820,500)
    c.fillStyle='#d9c897';c.font='600 45px sans-serif';c.fillText('BLACK WHALE',42,68)
    c.font='26px sans-serif';c.fillText('KAKIN · PASSENGER REGISTRATION',44,115)
    c.drawImage(registration,40,139,728,321)
    c.strokeStyle='#9b8054';c.lineWidth=3;c.strokeRect(13,13,794,474)
  })
  root.add(paintedPlane([1.98,1.21],[.88,1.94,-2.13],poster),
    paper('PASSENGER LIST','KAKIN · DESK 02',[-.27,1.047,-.075],-.21),
    block([.235,.043,.169],[-.62,1.069,-.101],0x1d303e),
    block([.11,.16,.11],[.35,1.121,.056],0x5b625e),
    block([.06,2.08,.06],[-1.43,1.04,-.48],0xb3a074))
  const clerk=makeFilmFigure('civil',7)
  const traveller=makeFilmFigure('civil',18)
  root.add(clerk.root,traveller.root)
  const bag=itemOn(root,-1.18,0,.93,0x544353)
  const slip=paper('KAKIN','REGISTRATION',[.35,1.05,.10],.12)
  root.add(slip)
  return {root,move(_shot:Shot357,t:number){
    clerk.root.position.set(.35,0,-.58);clerk.animate(.80+t,'idle',{transitionSeconds:0})
    clerk.rig.head.rotation.x=.22+.12*ease(t,.18,.55)
    traveller.root.position.set(-.98,0,1.09-.13*ease(t,0,.58))
    traveller.root.rotation.y=2.61
    traveller.animate(1.7+t,'idle',{transitionSeconds:0})
    bag.position.z=.93-.05*ease(t,0,.57)
    slip.position.z=-.106+.234*ease(t,.27,.87)
    const rig=Object.assign(clerk.rig,{joints:clerk.joints})
    armToward(rig,0,v(.23,1.102,slip.position.z-.062))
  }}
}

function hunterAssignments() {
  const root=room(0x3b414d,0x31343f)
  windowIn(root,-1.68,1.67)
  root.add(block([1.13,1.66,.35],[1.68,.83,-1.93],0x38313d))
  for (const y of [.35,.76,1.17]) {
    root.add(block([1.05,.031,.42],[1.68,y,-1.90],0x645456))
    for (let i=0;i<5;i++)
      root.add(block([.146,.23,.21],[1.23+i*.18,y+.13,-1.90],i%2 ? 0x7d6863 : 0x4d5765))
  }
  counter(root,{width:1.80,top:.995,at:[-.20,.15],finish:0x777070})
  const kurapika=actor(root,'kurapika',-.54,-.54,-.07)
  const melody=actor(root,'melody',.48,-.41,-.49)
  const note=paper('GUARD DETAIL','KAKIN ASSIGNMENTS',[-.40,1.002,.029],-.09)
  const second=paper('HUNTER ASSOCIATION','CANDIDATE FILE',[.07,1.002,.107],.17)
  root.add(note,second,paper('KAKIN','REFERENCE COPY',[-.40,1.003,.282],.20))
  return {root,move(_shot:Shot357,t:number){
    kurapika.update(2.2+t)
    melody.update(1.34+t)
    const mark=ease(t,.23,.74)
    kurapika.rig.head.rotation.x=.205+.12*mark
    melody.rig.head.rotation.set(.230,-.11+.28*mark,.03)
    second.position.x=.07+.14*mark
    placePalm(kurapika,1,v(second.position.x,1.035,.112),.92)
    placePalm(melody,0,v(.33,1.025,.258),.30+.54*mark)
  }}
}

function royalTravel() {
  const root=room(0x563f4a,0x44333d,true)
  windowIn(root,1.88,1.49,true)
  counter(root,{width:1.69,top:1.047,at:[.02,.08],finish:0x816451})
  const king=actor(root,'nasubi-hui-guo-rou',.03,-.57,.11)
  const folio=paper('KAKIN','ROYAL ITINERARY',[.12,1.052,-.014],-.06)
  root.add(folio,block([.44,.036,.31],[-.35,1.067,.05],0x6d3834))
  const seal=new T.Mesh(new T.CylinderGeometry(.043,.047,.010,20),flat(0x7f343d))
  seal.position.set(.19,1.059,.024)
  root.add(seal)
  return {root,move(_shot:Shot357,t:number){
    king.update(.7+t)
    const check=ease(t,.16,.67)
    king.rig.head.rotation.x=.12+.09*check
    placePalm(king,1,v(.25,1.18-.048*check,.017),.73+.24*check)
  }}
}

function oitoLuggage() {
  const root=room(0x483d50,0x383441,true)
  windowIn(root,-1.53,1.28,true)
  counter(root,{width:1.25,top:.872,at:[.04,.10],finish:0x695a64})
  const queen=actor(root,'queen-oito',.05,-.46,.06)
  const bag=itemOn(root,.14,.872,.16,0x624d4b)
  const folder=paper('KAKIN','DEPARTURE COPY',[-.305,.885,.10],-.36)
  root.add(folder)
  const catchBar=block([.036,.058,.018],[-.045,.127,.161],0xe1b971)
  bag.add(catchBar)
  return {root,move(_shot:Shot357,t:number){
    queen.update(2.52+t)
    const close=ease(t,.20,.71)
    catchBar.rotation.x=.91*(1-close)
    queen.rig.head.rotation.set(.21-.074*ease(t,.62,1),-.12,.04)
    placePalm(queen,1,v(.18,1.155-.058*close,.19),.90)
    placePalm(queen,0,v(-.091,1.05,.16),.56)
  }}
}

const preparations={civilOffice,hunterAssignments,royalTravel,oitoLuggage}
export function buildPreparation(kind:Preparation357) {
  return preparations[kind]()
}
