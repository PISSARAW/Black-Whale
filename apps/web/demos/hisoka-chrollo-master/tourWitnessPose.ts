import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import { reachHumanLimb } from '$film/tour/humanLimbReach'
import { stage, box, type Build } from './tourArchitecture'
import type { Point } from './types'

export function hand(rig:AnimatedHuman,index:number) {
  return rig.arms[index].getObjectByName(index===0?'hand-left':'hand-right')!
}

export function wrist(rig:AnimatedHuman,index:number,target:Point) {
  const end=hand(rig,index), hinge=end.parent!, root=rig.arms[index]
  root.rotation.set(0,0,index===0?.08:-.08)
  hinge.rotation.set(-.32,0,0)
  const destination=rig.figure.localToWorld(new T.Vector3(...target))
  const pole=rig.figure.localToWorld(new T.Vector3(index===0?-.41:.41,.80,.19))
  reachHumanLimb({root,hinge,end},destination,{pole})
}

export function bothHands(rig:AnimatedHuman,left:Point,right:Point) {
  wrist(rig,0,left)
  wrist(rig,1,right)
}

function feet(rig:AnimatedHuman) {
  return rig.knees.map((knee,i)=>knee.getObjectByName(i===0?'foot-left':'foot-right')!)
}

export function knees(rig:AnimatedHuman, angles:readonly [number,number][], spread=.05, ground=.003) {
  rig.legs.forEach((limb,i)=>{
    limb.rotation.set(angles[i][0],0,(i===0?-1:1)*spread)
    rig.knees[i].rotation.set(angles[i][1],0,0)
  })
  rig.figure.updateWorldMatrix(true,true)
  const floor=Math.min(...feet(rig).map(sole=>new T.Box3().setFromObject(sole,true).min.y))
  rig.figure.parent!.position.y+=ground-floor
  rig.figure.updateWorldMatrix(true,true)
}

export function upperBody(rig:AnimatedHuman) {
  const hinge=rig.legs[0].position.clone().lerp(rig.legs[1].position,.50)
  const joints=[rig.torso,rig.head,...rig.arms].map(node=>({node,from:node.position.clone()}))
  const garments=rig.figure.children.filter(node =>
    node instanceof T.Mesh && node.position.y > rig.torso.position.y-.10
  ).map(node=>({node,from:node.position.clone(),orientation:node.quaternion.clone()}))
  return (pitch:number, roll=0) => {
    const lean=new T.Euler(pitch,0,roll)
    for (const {node,from} of joints) {
      node.position.copy(from).sub(hinge).applyEuler(lean).add(hinge)
    }
    const turn=new T.Quaternion().setFromEuler(lean)
    for (const {node,from,orientation} of garments) {
      node.position.copy(from).sub(hinge).applyQuaternion(turn).add(hinge)
      node.quaternion.copy(turn).multiply(orientation)
    }
    rig.torso.rotation.set(pitch,0,roll)
  }
}

export function contactShadow(set:Build,rig:AnimatedHuman,rug=false) {
  rig.figure.updateWorldMatrix(true,true)
  const canvas=document.createElement('canvas')
  canvas.width=64
  canvas.height=64
  const ctx=canvas.getContext('2d')!
  const falloff=ctx.createRadialGradient(32,32,1,32,32,31)
  falloff.addColorStop(0,'rgba(24,18,24,.29)')
  falloff.addColorStop(.55,'rgba(24,18,24,.13)')
  falloff.addColorStop(1,'rgba(24,18,24,0)')
  ctx.fillStyle=falloff
  ctx.fillRect(0,0,64,64)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  const patches=[...feet(rig),...(rug?[rig.legs[0],rig.knees[0]]:[])]
  for (const [i,point] of patches.entries()) {
    const at=point.getWorldPosition(new T.Vector3())
    const patch=new T.Mesh(new T.PlaneGeometry(i<2?.37:.56,i<2?.44:.59),material)
    patch.position.set(at.x,rug?.021:.002,at.z)
    patch.rotation.x=-Math.PI/2
    set.root.add(patch)
  }
}

export function seated(set:Build,rig:AnimatedHuman,style:{seat:number;legs:number;size:number;back?:true}) {
  knees(rig,[[-1.48,1.48],[-1.48,1.48]],.045)
  const root=rig.figure.parent!
  const hip=rig.legs[0].getWorldPosition(new T.Vector3())
  const height=Math.max(.28,hip.y-rig.figure.scale.y*.061)
  const stool=stage()
  stool.root.position.set(root.position.x,0,root.position.z)
  stool.root.rotation.y=root.rotation.y
  const width=style.size
  const seatDepth=style.back?.51:.43
  box(stool,[width,.044,seatDepth],[0,height-.022,-.078],style.seat)
  box(stool,[width-.042,.062,seatDepth-.05],[0,height-.075,-.081],style.legs)
  for (const x of [-.393*width,.393*width]) {
    for (const z of [-seatDepth*.46-.062,seatDepth*.40-.062]) {
      const tall=style.back&&z<0
      const end=tall?height+.40:height-.05
      const post=box(stool,[.055,end,.055],[x,end*.50,z],style.legs)
      post.rotation.x=tall?-.035:0
    }
    box(stool,[.043,.043,seatDepth-.082],[x,height*.40,-.079],style.legs)
  }
  box(stool,[width*.81,.046,.048],[0,height*.40,-seatDepth*.395-.067],style.legs)
  if(style.back) box(stool,[width*.90,.259,.065],[0,height+.275,-seatDepth*.46-.077],style.seat)
  set.root.add(stool.root)
}

export function onFloor(set:Build,rig:AnimatedHuman, style:'alluka'|'killua') {
  if (style==='alluka') {
    knees(rig,[[-1.43,.17],[-1.49,.24]],.081,.027)
    for (const [name,y,z] of [['alluka-skirt',.70,.167],['alluka-hem',.61,.337]] as const) {
      const cloth=rig.figure.getObjectByName(name)!
      cloth.position.set(0,y,z)
      cloth.rotation.x=-1.07
      cloth.scale.x=1.15
    }
    const root=rig.figure.parent!
    const heel=rig.legs[0].getWorldPosition(new T.Vector3()).lerp(rig.legs[1].getWorldPosition(new T.Vector3()),.5)
    const height=Math.max(.033,heel.y-.043)
    const pillow=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0x907b83}))
    pillow.position.set(heel.x,height*.50+.012,heel.z)
    pillow.scale.set(.24,height*.51,.17)
    pillow.rotation.y=root.rotation.y
    set.root.add(pillow)
  } else {
    const rug=.026
    knees(rig,[[-.61,2.27],[-1.54,1.54]],.075,rug)
    // Keep the forward sole and the resting knee supported by the same surface.
    const rearKnee=rig.knees[0].getObjectByName('witness-knee-cap')!
    const forward=feet(rig)[1]
    const root=rig.figure.parent!
    root.position.y+=rug-new T.Box3().setFromObject(forward,true).min.y
    let up=-.88, down=-.25
    for (let i=0;i<9;i++) {
      const pitch=(up+down)*.50
      rig.legs[0].rotation.x=pitch
      rig.figure.updateWorldMatrix(true,true)
      const clearance=new T.Box3().setFromObject(rearKnee,true).min.y
      if(clearance>rug) up=pitch
      else down=pitch
    }
    rig.legs[0].rotation.x=(up+down)*.50
  }
}
