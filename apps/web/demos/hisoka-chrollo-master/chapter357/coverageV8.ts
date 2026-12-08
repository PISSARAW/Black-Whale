import * as T from 'three'
import { block, flat } from '../set'
import type { Cast357 } from './cast'
import { HISOKA_LEFT, HISOKA_RIGHT } from './hisokaBlocking'
import { crow } from './v6Effects'
import type { Shot357 } from './types'

const blend = T.MathUtils.smoothstep
const v = (x:number,y:number,z:number) => new T.Vector3(x,y,z)
type Frame = {actors:Cast357[]; camera:T.PerspectiveCamera; target:T.Vector3; t:number}
type Props = {root:T.Group; move?:(frame:Frame)=>void; film?:T.Texture; transfer?:(t:number)=>number}

function screen(map:T.Texture, size:[number,number]) {
  return new T.Mesh(new T.PlaneGeometry(...size),new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}))
}

function breakingNews(root:T.Group, film:T.Texture):Props {
  const equipment=new T.Group()
  equipment.position.set(-2.10,1.49,2.65)
  const monitor=screen(film,[.37,.208])
  monitor.position.set(.085,0,.172)
  equipment.add(block([.47,.31,.36],[-.045,0,-.045],0x202431),
    block([.15,.15,.22],[-.09,0,-.27],0x151828),
    block([.43,.255,.035],[.085,0,.143],0x090d17),monitor)
  const stand=new T.Group()
  for (const [x,z] of [[-.36,.20],[.40,.22],[.06,-.41]]) {
    const base=v(x,-1.47,z), top=v(-.02,-.16,0)
    const leg=new T.Mesh(new T.CylinderGeometry(.019,.028,base.distanceTo(top),7),flat(0x323542))
    leg.position.copy(base).lerp(top,.5)
    leg.quaternion.setFromUnitVectors(v(0,1,0),top.clone().sub(base).normalize())
    stand.add(leg)
  }
  equipment.add(stand)
  const caller=new T.Group()
  caller.position.set(-.35,-.11,.26)
  caller.add(block([.22,.065,.09],[0,0,0],0x545469),block([.093,.040,.048],[.146,.018,.006],0xb69378))
  equipment.add(caller); root.add(equipment)
  return {root,film,transfer:t=>blend(t,.88,.998),move({t}){
    caller.rotation.z=.62*blend(t,.15,.45)*(1-blend(t,.72,.95))
  }}
}

function stairwell(root:T.Group) {
  const kit=new T.Group()
  const stepCount=13
  for (let i=0;i<stepCount;i++) {
    const y=3.12-i*.236,z=-1.05+i*.285
    kit.add(block([.94,.17,.31],[-3.13,y,z],0x777481),
      block([.95,.024,.044],[-3.13,y+.09,z+.12],0xa6a0a6))
    if (i%2===0) kit.add(block([.039,.80,.039],[-2.63,y+.45,z],0x434756))
  }
  const rail=block([.053,.052,4.78],[-2.63,2.47,.66],0x5c5767)
  rail.rotation.x=.692
  kit.add(rail)
  root.add(kit)
}

function point(node:T.Object3D) {
  return node.getWorldPosition(v(0,0,0))
}

function eyesToHand({actors,camera,target,t}:Frame) {
  const {rig,joints}=actors[0].built
  const head=rig.head
  const eye=point(head.getObjectByName('face-eye-right') ?? head)
  const neck=head.localToWorld(v(0,-.14,.11))
  const hand=joints.hands[HISOKA_RIGHT].localToWorld(v(0,-.055,0))
  const sternum=rig.torso.localToWorld(v(0,.27,.12))
  target.copy(eye).lerp(neck,blend(t,.14,.53)).lerp(hand,blend(t,.42,.80)).lerp(sternum,blend(t,.78,1))
  const above=head.localToWorld(v(-.035,-.026,.50))
  camera.position.lerp(above,1-blend(t,.18,.72))
}

function needleFrame(root:T.Group,{target,t}:Frame) {
  const eye=root.parent?.getObjectByName('machi-needle-eye')
  if (eye) target.copy(point(eye)).lerp(v(.073,1.26,-.77),blend(t,.43,.98))
}

function transferWeight({actors,camera,target,t}:Frame) {
  const {joints,rig}=actors.find(actor=>actor.cue.role==='hisoka')!.built
  target.copy(point(joints.feet[HISOKA_LEFT])).lerp(point(joints.hands[HISOKA_RIGHT]),blend(t,.31,.80)*.89)
  target.lerp(point(rig.torso),blend(t,.72,.97)*.48)
  const reveal=blend(t,.28,.46)*(1-blend(t,.77,.94))
  camera.position.x-=.33*reveal
  camera.fov=42+11*reveal
  camera.updateProjectionMatrix()
}

function alongFace({actors,target}:Frame) {
  const {head}=actors[0].built.rig
  target.copy(head.localToWorld(v(.03,-.097,.10)))
}

function throughPuppets({actors,target,t}:Frame) {
  const hand=actors[0].built.joints.hands[HISOKA_RIGHT]
  target.lerp(point(hand),blend(t,.71,.99)*.81)
}

function phoneReturn({actors,camera,target,t}:Frame) {
  const {head}=actors[0].built.rig
  const face=head.localToWorld(v(0,-.055,.10))
  const shift=blend(t,.47,1)
  camera.position.copy(face).add(v(1.05-.13*shift,.07,1.40+.23*shift))
  target.copy(face).lerp(v(2.36,1.62,-2.02),.08+.28*shift)
}

function lightFromDoor(root:T.Group) {
  const points=[.63,.011,-2.81,1.39,.011,-2.81,-.64,.011,.79, .63,.011,-2.81,-.64,.011,.79,-1.85,.011,.62]
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3))
  const material=new T.MeshBasicMaterial({color:0xe6ca96,side:T.DoubleSide,transparent:true,opacity:.22,depthWrite:false})
  root.add(new T.Mesh(geo,material))
  return ({actors,target,t}:Frame)=>{
    const phone=actors.find(a=>a.cue.role==='shalnark')?.receiver
    const buzz=blend(t,.41,.62)*(1-blend(t,.68,.88))
    if (phone) target.lerp(point(phone),.55*buzz)
    material.opacity=.18+.10*buzz
  }
}

function phoneHandoff(root:T.Group):Props {
  const mullion=block([.11,1.3,.030],[0,0,0],0x434252)
  root.add(mullion)
  return {root,move({actors,camera,target,t}){
    const phone=actors.find(a=>a.cue.role==='shalnark')?.receiver
    if (phone) target.lerp(point(phone),1-blend(t,.16,.63))
    mullion.visible=t<.25
    mullion.position.copy(camera.position).addScaledVector(camera.getWorldDirection(v(0,0,0)),.22)
      .addScaledVector(v(1,0,0).applyQuaternion(camera.quaternion),-.19+.38*blend(t,.01,.25))
    mullion.quaternion.copy(camera.quaternion)
  }}
}

function flightFollow({camera,target,t}:Frame, scene:T.Object3D) {
  const head=scene.getObjectByName('kortopi-flight')
  if (!head) return
  target.lerp(v(-.91,.039,.25),.88*(1-blend(t,.035,.28)))
  target.lerp(point(head),blend(t,.15,.55)*.93)
  camera.position.y+=.14*blend(t,.33,1)
}

function featherCut(root:T.Group):Props {
  const birds=Array.from({length:3},()=>crow())
  root.add(...birds.map(bird=>bird.body))
  const feathers=new T.Shape()
  feathers.moveTo(-1.72,-.63)
  feathers.lineTo(-1.05,.41);feathers.lineTo(-.39,.65);feathers.lineTo(.40,.81);feathers.lineTo(1.33,.68)
  feathers.lineTo(1.68,.37);feathers.lineTo(1.27,.39);feathers.lineTo(1.56,.05);feathers.lineTo(1.03,.12)
  feathers.lineTo(1.39,-.23);feathers.lineTo(.89,-.14);feathers.lineTo(1.19,-.49);feathers.lineTo(.65,-.42)
  feathers.lineTo(.83,-.74);feathers.lineTo(-.40,-.85);feathers.closePath()
  const edge=new T.Mesh(new T.ShapeGeometry(feathers),
    new T.MeshBasicMaterial({color:0x10111a,side:T.DoubleSide,depthTest:false,depthWrite:false}))
  edge.renderOrder=50
  root.add(edge)
  const highlights=[-.205,.205].map(x=>{
    const mesh=new T.Mesh(new T.CircleGeometry(.079,16),
      new T.MeshBasicMaterial({color:0xc2b0ad,transparent:true,opacity:0,depthWrite:false}))
    mesh.position.x=x
    return mesh
  })
  const pair=new T.Group()
  pair.add(...highlights);root.add(pair)
  return {root,move({camera,t}){
    birds.forEach(({body,wings},index)=>{
      const p=blend(t,.03+index*.09,.86)
      const high=index===0 ? .25 : 1.64+.18*index
      body.position.set(-1.53+index*.57+(1.25+index*.17)*p,high+(1.31+index*.18)*p,-.53-index*.40-1.40*p)
      body.rotation.y=1.6-p*.65
      wings.forEach((wing,i)=>{wing.rotation.z=(i===0?1:-1)*.86*Math.sin(t*46+index*.8)})
    })
    const forward=camera.getWorldDirection(v(0,0,0)), side=v(1,0,0).applyQuaternion(camera.quaternion)
    const q=blend(t,.48,.84)
    edge.visible=t>.48 && t<.84
    edge.position.copy(camera.position).addScaledVector(forward,.37).addScaledVector(side,-2.00+4.00*q)
    edge.quaternion.copy(camera.quaternion)
    edge.rotateZ(.62)
    pair.position.copy(camera.position).addScaledVector(forward,3.8).add(v(0,.10,0))
    pair.quaternion.copy(camera.quaternion)
    highlights.forEach(mesh=>{mesh.material.opacity=.80*blend(t,.83,.96)})
  }}
}

export async function makeCoverage(shot:Shot357, archives:Map<string,T.Texture>):Promise<Props|undefined> {
  const kind=shot.coverage?.kind
  if (!kind) return
  const root=new T.Group()
  switch(kind) {
    case 'windshield': {
      const reflection=archives.get('351')!.clone()
      reflection.repeat.set(-.42,.59)
      reflection.offset.set(.73,.40)
      return {root,move:({target,t})=>{
        const glass=root.parent?.getObjectByName('ambulance-windshield') as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>|undefined
        if (!glass) return
        if (glass.material.map!==reflection) {
          glass.material.map=reflection
          glass.material.needsUpdate=true
        }
        const flash=Math.exp(-Math.pow((t-.73)/.063,2))
        glass.material.opacity=.84+.16*blend(t,.22,.52)
        glass.material.color.setRGB(.85+.52*flash,.97+.54*flash,1.13+.44*flash)
        target.copy(v(1.57,1.52,-2.38)).lerp(v(-1.89,1.42,-2.28),blend(t,.79,1))
      }}
    }
    case 'newsMonitor': return breakingNews(root,archives.get('356')!)
    case 'stairwell': stairwell(root); return {root}
    case 'needle': return {root,move:frame=>needleFrame(root,frame)}
    case 'eyeToChest': return {root,move:eyesToHand}
    case 'weightTransfer': return {root,move:transferWeight}
    case 'textureOrbit': return {root,move:alongFace}
    case 'puppetGap': return {root,move:throughPuppets}
    case 'shipLayers': {
      const {makeShipLayers}=await import('./shipBriefing')
      return {root,move:await makeShipLayers(root)}
    }
    case 'phoneMatch': return phoneHandoff(root)
    case 'callReturn': return {root,move:phoneReturn}
    case 'pavilionBeam': return {root,move:lightFromDoor(root)}
    case 'headFlight': return {root,move:frame=>flightFollow(frame,root.parent!)}
    case 'ravenWipe': return featherCut(root)
    default: return {root}
  }
}
