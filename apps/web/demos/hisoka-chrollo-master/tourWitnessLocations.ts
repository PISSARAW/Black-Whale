import * as T from 'three'
import { box, stage, type Build } from './tourArchitecture'
import { panel } from './tourBroadcast'
import { flat } from './set'
import type { Point } from './types'

function oval(set:Build,at:Point,size:Point,colour:number) {
  const mesh=new T.Mesh(new T.SphereGeometry(1,20,12),flat(colour))
  mesh.position.set(...at)
  mesh.scale.set(...size)
  set.root.add(mesh)
  return mesh
}

export function plush(set:Build,at:Point,size:number) {
  const toy=stage()
  toy.root.position.set(...at)
  toy.root.scale.setScalar(size)
  const coat=0xc795a6
  oval(toy,[0,.28,0],[.203,.251,.165],coat)
  oval(toy,[0,.55,.033],[.208,.189,.176],coat)
  for (const side of [-1,1]) {
    const ear=oval(toy,[side*.154,.780,-.008],[.077,.184,.055],coat)
    ear.rotation.z=-side*.22
    oval(toy,[side*.162,.27,.078],[.084,.126,.092],coat)
    oval(toy,[side*.119,.083,.093],[.099,.080,.127],coat)
    oval(toy,[side*.073,.563,.206],[.019,.025,.014],0x343038)
    oval(toy,[side*.069,.572,.219],[.005,.008,.003],0xe8ddd0)
  }
  oval(toy,[0,.494,.170],[.097,.064,.043],0xdfba9e)
  oval(toy,[0,.528,.212],[.034,.022,.021],0x43333a)
  set.root.add(toy.root)
  return toy.root
}

function room(set:Build,wall:number,floor:number) {
  box(set,[8,.11,7],[0,-.061,-.49],floor)
  box(set,[8,3.8,.12],[0,1.88,-3.56],wall)
  for (const side of [-1,1]) box(set,[.13,3.8,7.00],[side*3.73,1.88,-.49],wall)
}

function hotelWindow(set:Build,kakin:boolean) {
  const width=kakin?2.54:1.75, x=-1.52, y=1.95
  box(set,[width+.12,1.72,.065],[x,y,-3.463],0x63535b)
  box(set,[width,1.58,.072],[x,y,-3.42],0x777685)
  if (kakin) for (let i=0;i<8;i++) {
    const height=.14+(i%4)*.078, dx=-1.05+i*.30
    box(set,[.21,height,.022],[x+dx,y-.714+height*.50,-3.361],i%2?0x5c5b68:0x565662)
    box(set,[.027,.023,.022],[x+dx-.034,y-.686+height*.64,-3.32],0xc2a591)
  }
  for(const p of [-.50,0,.50]) box(set,[.033,1.63,.045],[x+width*p,y,-3.365],0x6b5c62)
  for(const s of [-1,1]) for(let i=0;i<5;i++){
    box(set,[.086,1.94,.11],[x+s*(width*.47+i*.087),1.90,-3.303+(i%2)*.032],i%2?0x9f858b:0xaf9698)
  }
}

function bed(set:Build,at:Point,width:number) {
  const [x,y,z]=at
  box(set,[width,.27,1.58],[x,y+.135,z],0x635760)
  box(set,[width+.06,.13,1.57],[x,y+.329,z],0xd4c3b9)
  box(set,[width+.078,.096,1.03],[x,y+.40,z+.24],0x978391)
  box(set,[width+.09,.72,.10],[x,y+.38,z-.83],0x8e767e)
  for(const d of [-.24,.24]) oval(set,[x+width*d,y+.456,z-.51],[width*.21,.074,.205],0xe0d4c8)
}

export function hotelRoom(set:Build,texture:T.Texture,layout:'travel'|'meeting'|'guest'|'lounge') {
  const kakin=layout!=='travel'
  room(set,kakin?0x7d6e72:0x817471,kakin?0x5d555a:0x77706b)
  hotelWindow(set,kakin)
  box(set,[7.34,.10,.043],[0,.057,-3.459],0xb19994)
  for (const x of [.02,1.53,3.14]) box(set,[.029,2.95,.022],[x,1.60,-3.48],0x8e777d)

  if (layout==='travel') {
    bed(set,[-.94,0,-2.62],1.53)
    for (const [x,z,r] of [[-1.10,-1.47,-.28],[-1.60,-1.38,.13]]) {
      const luggage=box(set,[.28,.34,.18],[x,.18,z],0x584d58)
      luggage.rotation.y=r
      box(set,[.12,.032,.042],[x,.364,z],0x86767f)
    }
    const rug=oval(set,[-.43,.004,-.48],[1.56,.010,1.14],0xb7a69d)
    rug.rotation.y=.17
    box(set,[1.34,.29,.56],[1.35,.145,-1.79],0x927c82)
    box(set,[1.42,.065,.63],[1.35,.326,-1.79],0xb69b9b)
    panel(set,texture,{at:[1.35,.696,-1.78],width:1.04,frame:true})
    return
  }

  if(layout==='guest') bed(set,[-1.58,0,-2.65],1.46)
  if(layout==='meeting') {
    bed(set,[-2.15,0,-2.67],1.34)
    box(set,[1.28,.061,.55],[-.50,.820,-2.14],0x947b7b)
    box(set,[.16,.80,.42],[-.50,.40,-2.15],0x705e68)
    box(set,[.47,.034,.318],[-.53,.877,-2.07],0xbdb0a6).rotation.y=-.12
    box(set,[.35,.021,.261],[-.38,.901,-2.19],0xd2c3b7).rotation.y=.12
  }
  if(layout==='lounge') {
    box(set,[1.67,.37,.57],[-1.15,.185,-2.71],0xa18a93)
    box(set,[1.67,.31,.16],[-1.15,.442,-2.93],0xb19aa1)
    box(set,[.52,.045,.36],[-1.03,.582,-2.58],0xd7c8b7).rotation.y=-.24
  }
  const screen:Point=layout==='meeting'?[1.02,1.31,-2.67]:[.99,1.39,-2.52]
  const width=layout==='meeting'?1.02:1.46
  const top=screen[1]-width*9/32-.071
  box(set,[width+.30,top,.49],[screen[0],top/2,screen[2]-.16],0x796265)
  box(set,[width+.36,.060,.56],[screen[0],top+.028,screen[2]-.16],0xa58b87)
  panel(set,texture,{at:screen,width,frame:true})
}

export function electronicsShop(set:Build,texture:T.Texture) {
  room(set,0x535157,0x4e4b4d)
  for(const x of [-2.55,-1.18,.19,1.56,2.93]) box(set,[.056,2.70,.052],[x,1.36,-3.45],0x3e3b41)
  for(const y of [.27,1.08,1.94]) box(set,[3.55,.071,.39],[-.92,y,-3.15],0x776b65)
  for(const [x,y,w,c] of [
    [-2.40,.53,.53,0x67636a],[-1.68,.54,.66,0x77716f],[-.91,.54,.55,0x555057],
    [-2.39,1.34,.55,0x5e5960],[-1.65,1.35,.65,0x685c60],[-.82,1.38,.64,0x777176],
    [-2.18,2.19,.47,0x6b636b],[-1.49,2.20,.60,0x55545a],[-.71,2.19,.62,0x625e67],
  ]){
    box(set,[w,w*.72,.29],[x,y,-3.15],c)
    box(set,[w*.74,w*.54,.020],[x-w*.032,y+.011,-2.997],0x35343c)
    oval(set,[x+w*.37,y-.054,-2.982],[.018,.018,.006],0xaaa19b)
  }
  box(set,[1.91,.71,.55],[1.02,.36,-2.74],0x504449)
  box(set,[2.12,.07,.63],[1.02,.747,-2.74],0x716260)
  box(set,[.43,.052,.25],[1.02,.802,-2.71],0x3e373e)
  panel(set,texture,{at:[1.02,1.41,-2.69],width:2.08,frame:true})
  const crate=box(set,[.44,.37,.46],[2.25,.186,-2.73],0x887366)
  crate.rotation.y=.19
}

export function zoldyckRoom(set:Build,texture:T.Texture) {
  room(set,0x524953,0x4a424a)
  for(const x of [-2.94,-1.87,-.47,.73,1.92,3.11]) {
    box(set,[.087,3.27,.086],[x,1.632,-3.434],0x3e333d)
  }
  const x=-1.49
  box(set,[1.66,1.75,.070],[x,1.97,-3.396],0x413744)
  box(set,[1.49,1.57,.080],[x,1.97,-3.34],0x747182)
  for(const [dx,dy,height,colour] of [[-.40,1.60,.55,0x53515f],[.30,1.46,.63,0x616273],[.51,1.43,.47,0x67697a]]) {
    const ridge=new T.Mesh(new T.ConeGeometry(.70,height,3),flat(colour))
    ridge.rotation.y=.55
    ridge.position.set(x+dx,dy,-3.27)
    set.root.add(ridge)
  }
  box(set,[.045,1.56,.052],[x,1.97,-3.27],0x4c414c)
  box(set,[1.55,.045,.042],[x,2.02,-3.27],0x4c414c)
  box(set,[1.63,.057,.52],[1.04,.982,-2.57],0x594a50)
  box(set,[.16,.93,.35],[1.04,.465,-2.62],0x52424b)
  panel(set,texture,{at:[1.04,1.359,-2.57],width:1.16,frame:true})
}
