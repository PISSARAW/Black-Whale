import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '$lib/fighting/gumProsthesisAppearance'
import { flat } from '../set'
import type { Insert357 } from './types'
import { pumpAt } from './powerTiming'

const point=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

function volume(colour:number,mark:{at:number[];size:number[];tilt?:number}) {
  const fill=new T.Mesh(new T.SphereGeometry(1,38,24),new T.MeshStandardMaterial({
    color:colour,roughness:.58,metalness:.02,
  }))
  fill.position.set(mark.at[0],mark.at[1],mark.at[2])
  fill.scale.set(mark.size[0],mark.size[1],mark.size[2])
  fill.rotation.z=mark.tilt ?? 0
  return fill
}

function tube(points:T.Vector3[],radius:number,colour:number) {
  return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),50,radius,11,false),flat(colour))
}

function heart() {
  const root=new T.Group()
  root.add(volume(0xaa505b,{at:[-.08,-.012,0],size:[.234,.30,.165],tilt:-.39}),
    volume(0x9f4354,{at:[.106,.098,-.072],size:[.16,.285,.16],tilt:.31}),
    volume(0xa85363,{at:[-.039,.203,.018],size:[.169,.112,.118],tilt:.07}),
    tube([point(.09,.161,.03),point(.123,.318,.005),point(.080,.449,.01),point(-.041,.454,.02),point(-.12,.378,-.13)],
      .045,0x965362),
    tube([point(.07,.221,.125),point(-.096,.307,.105),point(-.201,.309,.012)],.033,0x736181))
  return root
}

function lungs() {
  const root=new T.Group()
  for(const side of [-1,1]) {
    root.add(volume(0xbb7c87,{at:[side*.31,.09,-.12],size:[.257,.534,.173],tilt:-side*.19}),
      volume(0x9f687b,{at:[side*.39,-.19,-.09],size:[.171,.294,.183],tilt:side*.10}),
      tube([point(0,.33,.04),point(side*.17,.23,.08),point(side*.29,.056,.075),point(side*.422,-.06,.056)],.038,0xbb9aa1))
  }
  root.add(tube([point(0,.73,-.035),point(0,.56,.035),point(0,.34,.06)],.055,0xd2b3b2))
  return root
}

function elastic(width:number,height:number,depth:number) {
  const root=new T.Group()
  for(let i=0;i<3;i++){
    const coords=Array.from({length:65},(_,j)=>{
      const a=j*Math.PI*2/64
      return point(Math.cos(a)*width,(i-1)*height+.07*Math.sin(a+.4),Math.sin(a)*depth)
    })
    root.add(tube(coords,.012,GUM_PROSTHESIS_COLOUR))
  }
  return root
}

function frameOfBody() {
  const g=new T.Group()
  for(const side of [-1,1]) for(let r=0;r<6;r++) {
    const y=.53-r*.147
    const points=[point(side*.074,y-.04,-.30),point(side*(.46+r*.029),y-.024,-.29),
      point(side*(.56+r*.030),y-.11,-.04),point(side*(.49+r*.027),y-.13,.06)]
    const rib=tube(points,.012,r%2?0x544654:0x534351)
    g.add(rib)
  }
  return g
}

export function makeOrganCut() {
  const scene=new T.Scene()
  scene.background=new T.Color(0x211825)
  scene.fog=new T.FogExp2(0x211825,.18)
  const structure=frameOfBody()
  const h=heart(),l=lungs(),bands=elastic(.50,.18,.24),wrap=elastic(.265,.105,.155)
  const pivot=new T.Group()
  pivot.position.set(0,1.42,-.02)
  const key=new T.DirectionalLight(0xffd1bd,3.2)
  key.position.set(2,4,3)
  const rim=new T.DirectionalLight(0xb495dc,1.8)
  rim.position.set(-2,1,-2)
  h.add(wrap);l.add(bands)
  pivot.add(structure,h,l)
  scene.add(pivot,key,rim,new T.AmbientLight(0xd7b7d0,.57))
  return {scene,move(layer:Insert357,frame:number,t:number) {
    const pump=layer==='organs' ? pumpAt(frame) : null
    const recoil=pump ? (Math.abs(pump.chest) + Math.abs(pump.head)) : 0
    h.visible=layer!=='lungs'
    l.visible=layer!=='heart'
    h.position.set(layer==='organs' ? -.055 : 0,layer==='organs' ? -.14 : -.02,.164)
    l.position.set(0,layer==='organs' ? .06 : .025,0)
    h.scale.setScalar((layer==='heart' ? 1.43 : 1) * (1-recoil*.63))
    l.scale.set(1-recoil*.52,1-recoil*.2,1)
    bands.scale.set(.94-recoil*.31,1,.99-recoil*.35)
    wrap.scale.set(1-recoil*.29,1,1-recoil*.25)
    pivot.rotation.y=.19-.41*t
  }}
}
