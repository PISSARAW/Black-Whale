import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import type { HumanProfile } from '$film/tour/humanProfiles'
import { shell } from './tourCameoClothes'
import { dressCameoHead } from './tourCameoHeads'
import { flat } from './set'
import type { Point } from './types'

const killuaHeight = .88

export const guestLooks: Record<string, Partial<HumanProfile>> = {
  killua: {
    frame:'child', build:'slim', face:'round', height:killuaHeight, shoulders:.94, skin:0xf0d4c3,
    hair:0xe6e1e3, hairStyle:'spiked', jacket:0xe1ded8, shirt:0x455483,
    trousers:0x404c70, accent:0x8377a1, clothing:'civilian', expression:'neutral',
  },
  alluka: {
    frame:'child', build:'slim', face:'round', height:.80, shoulders:.88, skin:0xeed0bf,
    hair:0x26202e, hairStyle:'hime', jacket:0xe5d6bf, shirt:0xe2abbb,
    trousers:0x456b65, accent:0xb95d76, clothing:'civilian', expression:'neutral',
  },
  goreinu: {
    build:'broad', height:1.04, shoulders:1.15, face:'square', skin:0xe2b494, hair:0x433428, hairStyle:'spiked',
    jacket:0x492334, shirt:0x492334, trousers:0x34333e, accent:0xbeb9be, clothing:'civilian', expression:'neutral',
  },
  abengane: {
    build:'average', height:1.02, face:'narrow', skin:0x976441, hair:0x27232a, hairStyle:'military',
    jacket:0x213968, shirt:0x213968, trousers:0x273b62, accent:0xa1b5d3, clothing:'civilian', expression:'neutral',
  },
  'biscuit-krueger': { height:killuaHeight },
}

function piece(parent:T.Object3D, geometry:T.BufferGeometry, at:Point, colour:number) {
  const mesh = new T.Mesh(geometry, flat(colour))
  mesh.position.set(...at)
  parent.add(mesh)
  return mesh
}

function collar(rig:AnimatedHuman, colours:{base:number;stripe:number;double?:boolean}) {
  const { base, stripe, double } = colours
  for (const [y, radius, height, colour] of [
    [.294,.094,.107,base],[.335,.095,.019,stripe],[.274,.116,.018,stripe],
  ]) piece(rig.torso,new T.CylinderGeometry(radius,radius*1.10,height,24),[0,y,0],colour)
  const path = new T.CatmullRomCurve3([
    new T.Vector3(0,.325,.104),new T.Vector3(0,.255,.128),new T.Vector3(0,.17,.164),
    new T.Vector3(0,.02,.162),new T.Vector3(0,-.17,.142),new T.Vector3(0,-.34,.137),
  ])
  piece(rig.torso,new T.TubeGeometry(path,24,double?.012:.018,8),[0,0,0],stripe)
  if (double) for (const side of [-1,1]) {
    const trim = new T.CatmullRomCurve3([[-.182,.215,.099],[-.123,.207,.140],[-.06,.171,.171],[0,.163,.175]]
      .map(([x,y,z]) => new T.Vector3(x*-side,y,z)))
    piece(rig.torso,new T.TubeGeometry(trim,12,.014,7),[0,0,0],stripe)
  }
}

function dressBody(rig:AnimatedHuman, coat:{
  colour:number;upper:number;lower:number;skin:number;trousers?:number;width?:number;shoulder?:number
}) {
  const width=coat.width??1
  const keep=new Set([rig.head,rig.torso,rig.pelvis,...rig.arms,...rig.legs])
  rig.figure.remove(...rig.figure.children.filter(child=>!keep.has(child)))
  rig.pelvis.visible=false
  rig.torso.clear(); rig.torso.scale.setScalar(1)
  const fitted:readonly (readonly [number,number,number])[]=[[-.383,.158,.126],[-.291,.159,.128],[-.12,.166,.133],
    [.094,.181,.151],[.209,.202,.149],[.254,.168,.132],[.302,.083,.073]]
  shell(rig.torso,{rings:fitted.map(([y,x,z])=>[y,x*width,z]),colour:coat.colour,hem:.006})
  const neckEnd=Math.max(.340,rig.head.position.y-rig.torso.position.y-.094)
  shell(rig.torso,{rings:[[.264,.067,.059],[.322,.055,.052],[neckEnd,.058,.061]],
    colour:coat.skin})
  if (coat.trousers!==undefined) {
    const waist=rig.pelvis.position.y
    shell(rig.figure,{rings:[[waist-.075,.157*width,.111],[waist+.025,.150*width,.113]],colour:coat.trousers})
  }
  for (const arm of rig.arms) {
    const elbow=arm.children[1], hand=elbow.getObjectByName('hand-left')??elbow.getObjectByName('hand-right')!
    arm.clear(); elbow.clear(); elbow.add(hand); arm.add(elbow)
    // The catalogued shoulder spacing belongs to the original torso mesh.
    // Seat each joint inside the replacement jacket so the sleeve stays attached in flexion.
    arm.position.x=Math.sign(arm.position.x)*.181*width
    shell(arm,{rings:[[-.325,.049,.051],[-.181,.065,.060],[-.070,.073,.065],[.019,.051,.048]],colour:coat.upper})
    shell(elbow,{rings:[[-.270,.038,.040],[-.201,.045,.045],[-.088,.051,.051],[.013,.051,.052]],colour:coat.lower})
    const shoulder=piece(arm,new T.SphereGeometry(.075,20,12),[0,-.017,0],coat.shoulder??coat.upper)
    shoulder.scale.set(width,.91,1.02)
    const seam=piece(elbow,new T.SphereGeometry(.049,16,10),[0,-.011,0],coat.lower)
    seam.scale.z=.98
  }
}

function dressTrousers(rig:AnimatedHuman,colour:number) {
  for (const [i,leg] of rig.legs.entries()) {
    const knee=rig.knees[i], shoe=knee.children.find(child=>child.name.startsWith('foot-'))!
    leg.clear(); knee.clear(); leg.add(knee); knee.add(shoe)
    shell(leg,{rings:[[-.455,.066,.070],[-.37,.080,.084],[-.19,.090,.096],[-.051,.095,.102],
      [.043,.095,.100]],colour})
    shell(knee,{rings:[[-.465,.052,.059],[-.394,.056,.064],[-.23,.063,.068],[-.10,.069,.075],
      [.026,.069,.071]],colour})
    const pad=piece(knee,new T.SphereGeometry(.074,18,12),[0,-.008,.002],colour)
    pad.scale.set(.94,1.12,.99)
  }
}

function dressLegs(rig:AnimatedHuman, style:{shorts:number;skin:number;boot:number;longBoot:boolean}) {
  const leather=flat(style.boot)
  for (const [i,leg] of rig.legs.entries()) {
    const knee=rig.knees[i], foot=knee.children.find(child=>child.name.startsWith('foot-'))!
    leg.clear(); knee.clear(); leg.add(knee); knee.add(foot)
    foot.traverse(node=>{if(node instanceof T.Mesh) node.material=leather})
    shell(leg,{rings:[[-.37,.077,.081],[-.26,.084,.085],[-.11,.092,.096],[.032,.094,.096]],colour:style.shorts})
    shell(leg,{rings:[[-.463,.058,.060],[-.363,.062,.066]],colour:style.skin})
    shell(knee,{rings:[[-.414,.051,.051],[-.16,.061,.059],[.016,.059,.059]],colour:style.skin})
    const cap=piece(knee,new T.SphereGeometry(.062,18,12),[0,-.017,.006],style.skin)
    cap.name='witness-knee-cap'
    cap.scale.set(.93,1.05,.94)
    const top=style.longBoot?-.193:-.327
    shell(knee,{rings:[[-.492,.055,.061],[-.421,.061,.064],[top,.069,.066]],colour:style.boot})
  }
}

function dressAlluka(rig:AnimatedHuman) {
  dressCameoHead(rig.head,'alluka')
  dressBody(rig,{colour:0xe9d8bd,upper:0xe2a9b5,lower:0xe9c8b3,skin:0xeed0bf})
  const band=new T.CatmullRomCurve3([
    new T.Vector3(-.124,.13,.115),new T.Vector3(-.076,.152,.155),new T.Vector3(0,.162,.179),
    new T.Vector3(.076,.152,.155),new T.Vector3(.124,.13,.115),
  ])
  piece(rig.head,new T.TubeGeometry(band,24,.013,8),[0,0,0],0xe5bd8a)
  for (const [x, y, z] of [[-.091,.152,.146],[-.031,.163,.180],[.031,.163,.180],[.091,.152,.146]]) {
    const charm = piece(rig.head,new T.SphereGeometry(.027,18,12),[x,y,z],0xc9718d)
    charm.scale.z=.53
    for (const dx of [-.007,.007]) piece(rig.head,new T.SphereGeometry(.0031,8,6),[x+dx,y+.004,z+.013],0x83546a)
  }
  for (const side of [-1,1]) {
    const tassel = piece(rig.head,new T.BoxGeometry(.032,.197,.021),[side*.14,-.132,.073],0xb35572)
    tassel.rotation.z=side*-.14
    piece(rig.head,new T.SphereGeometry(.017,12,8),[side*.154,-.089,.112],0xc77c92)
  }
  const torso = rig.torso
  piece(torso,new T.CylinderGeometry(.082,.107,.079,24),[0,.316,.012],0xb86c83)
  const wrap=new T.CatmullRomCurve3([
    new T.Vector3(-.079,.282,.112),new T.Vector3(-.023,.224,.151),new T.Vector3(.019,.151,.160),
    new T.Vector3(.058,.052,.154),new T.Vector3(.072,-.135,.135),
  ])
  piece(torso,new T.TubeGeometry(wrap,16,.014,7),[0,0,0],0xb9657d)
  const sash = piece(torso,new T.CylinderGeometry(.169,.171,.100,28),[0,-.227,.012],0xb45d77)
  sash.scale.z=.83
  const skirt = piece(rig.figure,new T.CylinderGeometry(.171,.284,.40,18,1,true),[0,.61,0],0x49746e)
  skirt.name='alluka-skirt'
  skirt.scale.z=.83
  const hem = piece(rig.figure,new T.CylinderGeometry(.278,.288,.036,18,1,true),[0,.419,0],0xc4869a)
  hem.name='alluka-hem'
  hem.scale.z=.83
  for (const [i, arm] of rig.arms.entries()) {
    const sleeve = piece(arm,new T.CylinderGeometry(.066,.099,.272,18),[0,-.152,0],0xe4c6bc)
    sleeve.scale.z=.89
    sleeve.rotation.z=(i ? -.06 : .06)
  }
  dressLegs(rig,{shorts:0x426862,skin:0xe8c5b0,boot:0x563647,longBoot:true})
}

function dressKillua(rig:AnimatedHuman) {
  dressCameoHead(rig.head,'killua')
  dressBody(rig,{colour:0xe5e0dc,upper:0x455687,lower:0x455687,skin:0xf0d4c3,trousers:0x444c70,shoulder:0xe5e0dc})
  piece(rig.torso,new T.CylinderGeometry(.067,.093,.093,22),[0,.307,0],0x4c5a91)
  for (const arm of rig.arms) {
    shell(arm,{rings:[[-.205,.072,.064],[-.168,.078,.073],[-.078,.081,.072],[.024,.055,.056]],colour:0xe5e0dc})
  }
  dressLegs(rig,{shorts:0x444c70,skin:0xe9c5b1,boot:0x645986,longBoot:false})
}

function dressBiscuit(rig:AnimatedHuman) {
  dressBody(rig,{colour:0xb76b83,upper:0xc5859a,lower:0xf0c7ac,skin:0xf0c7ac})
  const dress=piece(rig.figure,new T.CylinderGeometry(.155,.286,.45,20,1,true),[0,.59,0],0xb66b85)
  dress.scale.z=.83
  const trim=piece(rig.figure,new T.CylinderGeometry(.275,.289,.065,20,1,true),[0,.386,0],0xe6c9c6)
  trim.scale.z=.83
  for (const [i,arm] of rig.arms.entries()) {
    const puff=piece(arm,new T.SphereGeometry(.099,18,12),[0,-.043,0],0xcf899b)
    puff.scale.set(.86,1.08,.90)
    const bow=piece(rig.torso,new T.SphereGeometry(.046,14,9),[(i?-1:1)*.041,.238,.162],0xe5cfcc)
    bow.scale.set(1.13,.53,.30)
  }
  dressLegs(rig,{shorts:0xad6a80,skin:0xf0c7ac,boot:0x733e59,longBoot:false})
}

export function dressWitness(rig:AnimatedHuman,id:string) {
  if (id==='killua') dressKillua(rig)
  if (id==='alluka') dressAlluka(rig)
  if (id==='biscuit-krueger') dressBiscuit(rig)
  if (id==='goreinu') {
    dressCameoHead(rig.head,'goreinu')
    dressBody(rig,{colour:0x492334,upper:0x492334,lower:0x492334,skin:0xe2b494,trousers:0x34333e,width:1.16})
    dressTrousers(rig,0x34333e)
    collar(rig,{base:0x492334,stripe:0xc6c0c3})
  }
  if (id==='abengane') {
    dressCameoHead(rig.head,'abengane')
    dressBody(rig,{colour:0x213968,upper:0x213968,lower:0x213968,skin:0x986543,trousers:0x273b62})
    dressTrousers(rig,0x273b62)
    collar(rig,{base:0x213968,stripe:0xa1b5d3,double:true})
  }
}
