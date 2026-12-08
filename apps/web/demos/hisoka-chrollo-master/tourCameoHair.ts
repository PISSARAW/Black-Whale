import * as T from 'three'
import type { CameoHead, HeadSurface } from './tourCameoHeads'
import type { Point } from './types'

const hair = {
  wing: {base:0x202129, crest:0x444450, edge:0x13151b, front:.112,back:-.109,volume:.017},
  zushi: {base:0x624037, crest:0x875847, edge:0x4c302b, front:.105,back:-.094,volume:.008},
  gon: {base:0x17221c, crest:0x456748, edge:0x101915, front:.091,back:-.108,volume:.016},
  mito: {base:0xa14f38, crest:0xe3895a, edge:0x75392e, front:.115,back:-.142,volume:.019},
  killua: {base:0xece5ea,crest:0xfff8ef,edge:0xb6b0bd,front:.099,back:-.114,volume:.022},
  alluka: {base:0x231e2e,crest:0x4d3d5d,edge:0x15141c,front:.081,back:-.11,volume:.018},
  goreinu: {base:0x362a21,crest:0x644832,edge:0x271f1a,front:.113,back:-.09,volume:.013},
  abengane: {base:0x242127,crest:0x4c4149,edge:0x1e1a20,front:.106,back:-.095,volume:.008},
} as const
const tau=Math.PI*2

export function cameoSurface(grid:{around:number;height:number;point:(u:number,v:number)=>T.Vector3}) {
  const {around,height,point}=grid
  const positions:number[]=[], uv:number[]=[], triangles:number[]=[]
  for(let j=0;j<=height;j++) for(let i=0;i<=around;i++) {
    const u=i/around,v=j/height
    positions.push(...point(u,v)); uv.push(u,v)
    if(i>0&&j>0) {
      const b=j*(around+1)+i
      triangles.push(b-around-2,b-around-1,b,b-around-2,b,b-1)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(triangles); geometry.computeVertexNormals()
  return geometry
}

function paint(geometry:T.BufferGeometry, who:CameoHead, shade:(u:number,v:number)=>number) {
  const colours=hair[who], uv=geometry.getAttribute('uv'), tint:number[]=[]
  const edge=new T.Color(colours.edge), base=new T.Color(colours.base), crest=new T.Color(colours.crest)
  for(let i=0;i<uv.count;i++) {
    const light=shade(uv.getX(i),uv.getY(i))
    const tone=edge.clone().lerp(base,.55+.45*light).lerp(crest,light)
    tint.push(tone.r,tone.g,tone.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  return new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
}

type Cap = {who:CameoHead;skin:HeadSurface;top:number}
function cap(head:T.Object3D,{who,skin,top}:Cap) {
  const c=hair[who]
  const geometry=cameoSurface({around:144,height:18,point(u,v) {
    const angle=(u-.5)*tau
    const side=T.MathUtils.smoothstep(Math.abs(angle),.77,1.77)
    const jag=Math.sin(angle*(who==='zushi'?91:27))*(who==='zushi'?.0038:.0048)
    const y=T.MathUtils.lerp(T.MathUtils.lerp(c.front,c.back,side)+jag,top,v)
    const p=skin(angle,y), thickness=c.volume*(1-v)
    return p.add(new T.Vector3(Math.sin(angle)*thickness,c.volume*(.49+v*.54),Math.cos(angle)*thickness))
  }})
  head.add(paint(geometry,who,(u,v)=>.12+.12*Math.sin(u*(who==='zushi'?450:73))**2+v*.22))
}

type Lock = {root:Point;bend:Point;tip:Point;width:number;depth:number}
function lock(head:T.Object3D,s:Lock,who:CameoHead) {
  const route=new T.QuadraticBezierCurve3(new T.Vector3(...s.root),new T.Vector3(...s.bend),new T.Vector3(...s.tip))
  const front=new T.Vector3(0,0,1)
  const geometry=cameoSurface({around:10,height:9,point(u,v){
    const p=route.getPoint(v), tangent=route.getTangent(v)
    const across=front.clone().cross(tangent).normalize()
    const crown=tangent.clone().cross(across).normalize()
    const taper=Math.max(.012,(1-v)**.88)
    return p.addScaledVector(across,Math.cos(u*tau)*s.width*taper)
      .addScaledVector(crown,Math.sin(u*tau)*s.depth*taper)
  }})
  const highlight=who==='gon'?.85:who==='mito'?.78:.51
  head.add(paint(geometry,who,(u,v)=>highlight*Math.max(0,Math.sin(tau*u))**2*(.33+.67*v)))
}

function wingHair(head:T.Object3D) {
  for(const side of [-1,1]) for(const i of [0,1,2,3]) lock(head,{
    root:[side*(.014+i*.024),.173-i*.01,.092-i*.020],
    bend:[side*(.028+i*.034),.155+i*.006,.174-i*.012],
    tip:[side*(.025+i*.062),.056+i*.019,.158-i*.028],width:.036+i*.005,depth:.019,
  },'wing')
}

function gonHair(head:T.Object3D) {
  const spikes:Point[]=[[-.264,.226,.003],[-.215,.326,-.035],[-.148,.374,-.063],[-.067,.429,-.088],
    [.023,.398,-.102],[.110,.378,-.069],[.210,.335,-.049],[.264,.248,-.023]]
  spikes.forEach((tip,i)=>lock(head,{root:[tip[0]*.56,.100+Math.sin(i/7*Math.PI)*.046,.058],
    bend:[tip[0]*.76,.203,.033-.012*(i%2)],tip,width:.078,depth:.083},'gon'))
  for(const i of [-2,-1,0,1,2]) lock(head,{
    root:[i*.054,.121,-.081],bend:[i*.065,.220,-.141],tip:[i*.079,.340-Math.abs(i)*.041,-.220],
    width:.066,depth:.059,
  },'gon')
}

function mitoHair(head:T.Object3D) {
  for(const side of [-1,1]) {
    for(const i of [0,1,2,3]) lock(head,{
      root:[side*(.024+i*.029),.096+i*.013,.136-i*.015],bend:[side*(.030+i*.04),.238-i*.014,.067],
      tip:[side*(.058+i*.025),.134-i*.024,-.153+i*.009],width:.038,depth:.024,
    },'mito')
    lock(head,{root:[side*.119,.141,.09],bend:[side*.165,.048,.133],tip:[side*.147,-.131,.064],
      width:.036,depth:.023},'mito')
  }
  lock(head,{root:[-.062,.134,.121],bend:[-.051,.077,.169],tip:[-.085,.006,.148],width:.022,depth:.015},'mito')
}

function killuaHair(head:T.Object3D) {
  const sweep:Point[]=[[-.249,.134,.015],[-.226,.202,-.020],[-.213,.265,-.068],[-.129,.312,-.084],
    [-.055,.294,-.103],[.032,.286,-.089],[.128,.280,-.063],[.197,.232,-.026],[.235,.169,.020]]
  sweep.forEach((tip,i)=>lock(head,{root:[tip[0]*.56,.129,.053],bend:[tip[0]*.74,.178,.006-.014*(i%2)],
    tip,width:.063,depth:.065},'killua'))
  for (const [i,x] of [-.137,-.090,-.038,.017,.067,.111].entries()) {
    lock(head,{root:[x-.036,.194-(Math.abs(x)*.20),.086],
      bend:[x-.016,.132,.198],tip:[x+.026,.019+Math.abs(x)*.30,.159-Math.abs(x)*.20],
      width:i%2?.041:.047,depth:.033},'killua')
  }
}

function allukaHair(head:T.Object3D) {
  for (const [i,x] of [-.108,-.069,-.030,.009,.048,.087,.123].entries()) {
    lock(head,{root:[x*.84,.184,.073],bend:[x,.136,.178],tip:[x+.005,.040+(i%3)*.008,.164-Math.abs(x)*.27],
      width:.025,depth:.018},'alluka')
  }
  for (const side of [-1,1]) {
    lock(head,{root:[side*.126,.135,.073],bend:[side*.184,.014,.133],tip:[side*.152,-.159,.082],
      width:.041,depth:.026},'alluka')
    for (let i=0;i<4;i++) {
      const x=side*(.04+i*.035), z=-.105+Math.max(0,i-1)*.025
      lock(head,{root:[x,.129,z],bend:[x*1.50,-.135,z-.050],
        tip:[x*1.87,-.675+.035*(i%2),z-.109],width:.075,depth:.036},'alluka')
    }
  }
}

function goreinuHair(head:T.Object3D) {
  for (const [i,x] of [-.092,-.057,-.020,.020,.057,.091].entries()) {
    const height=.254-Math.abs(x)*.27+(i%2)*.018
    lock(head,{root:[x,.121,.116],bend:[x-.009,.190,.114],tip:[x-.014,height,.063],
      width:.036,depth:.049},'goreinu')
  }
}

export function cameoHair(head:T.Object3D,options:Cap) {
  cap(head,options)
  const locks:Partial<Record<CameoHead,(head:T.Object3D)=>void>> = {
    wing:wingHair,gon:gonHair,mito:mitoHair,killua:killuaHair,alluka:allukaHair,goreinu:goreinuHair,
  }
  locks[options.who]?.(head)
}
