import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import { flat } from './set'
import type { Cameo } from './tourCameoHeads'
import { cameoSurface } from './tourCameoHair'
import { coverJoints } from './tourJointFinishes'
import type { Point } from './types'

type Ring = readonly [y:number, x:number, z:number]
type Wardrobe = {fabric:number;fold:number;trim:number;under:number;skin:number;legs:number}
const palette:Record<Cameo,Wardrobe> = {
  wing:{fabric:0xe6d9d4,fold:0xbdb0ad,trim:0xf0e3db,under:0xf2e5df,skin:0xe4b89c,legs:0x333743},
  zushi:{fabric:0xe7e2d7,fold:0xada7a2,trim:0xf1ebe0,under:0x2d3034,skin:0xda9f81,legs:0xe1dcd4},
  gon:{fabric:0x4e8d4a,fold:0x35693b,trim:0xb55d47,under:0x273c2b,skin:0xe7b490,legs:0x56834b},
  mito:{fabric:0x90434a,fold:0x69343d,trim:0xb35956,under:0xb67c6c,skin:0xeabca2,legs:0x60454b},
}
const tau=Math.PI*2
const fitted=new WeakMap<T.Object3D,readonly Ring[]>()

function radii(rings:readonly Ring[],y:number) {
  const found=rings.findIndex(([height])=>height>=y)
  const i=found<0?rings.length-1:Math.max(1,found), a=rings[i-1], b=rings[i]
  const t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
  return [T.MathUtils.lerp(a[1],b[1],t),T.MathUtils.lerp(a[2],b[2],t)]
}

export function shell(parent:T.Object3D, s:{rings:readonly Ring[];colour:number;hem?:number}) {
  const {rings,colour,hem=0}=s
  const geometry=cameoSurface({around:28,height:26,point(u,v) {
    const theta=(u-.5)*tau
    const y=T.MathUtils.lerp(rings[0][0],rings.at(-1)![0],v)
    const [x,z]=radii(rings,y)
    return new T.Vector3(x*Math.sin(theta),y+hem*(1-v)**3*Math.sin(theta-.45),z*Math.cos(theta))
  }})
  const uv=geometry.getAttribute('uv'), tint:number[]=[], base=new T.Color(colour)
  for(let i=0;i<uv.count;i++) {
    const a=uv.getX(i)*tau,v=uv.getY(i)
    const intensity=.74+.17*(1-Math.cos(a))/2+.05*v+.025*Math.sin(a*7+v*7)
    tint.push(base.r*intensity,base.g*intensity,base.b*intensity)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  parent.add(new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
}

function subdivide(vertices:T.Vector3[], steps:number):T.Vector3[] {
  if(steps===0) return vertices
  const [a,b,c]=vertices
  const middle=(a:T.Vector3,b:T.Vector3)=>a.clone().lerp(b,.5)
  const ab=middle(a,b),bc=middle(b,c),ca=middle(c,a)
  return [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]].flatMap(points=>subdivide(points,steps-1))
}

function badge(parent:T.Object3D, options:{path:Point[];colour:number;layer?:number}) {
  const xy=options.path.map(([x,y])=>new T.Vector2(x,y))
  const rings=fitted.get(parent)!
  const lifted=(p:T.Vector3)=>{
    const [x,z]=radii(rings,p.y)
    const front=z*Math.sqrt(Math.max(0,1-(p.x/x)**2))
    return [p.x,p.y,Math.max(front,p.z)+.004*(options.layer??1)]
  }
  const triangles=T.ShapeUtils.triangulateShape(xy,[]).flatMap(face=>
    subdivide(face.map(i=>new T.Vector3(...options.path[i])),3).flatMap(lifted))
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(triangles,3))
  parent.add(new T.Mesh(mesh,new T.MeshBasicMaterial({color:options.colour,side:T.DoubleSide})))
}

function seam(parent:T.Object3D,s:{path:Point[];width:number;colour:number}) {
  const path=new T.CatmullRomCurve3(s.path.map(p=>new T.Vector3(...p)))
  parent.add(new T.Mesh(new T.TubeGeometry(path,18,s.width,6,false),flat(s.colour)))
}

function button(parent:T.Object3D, s:{at:Point; radius:number;colour:number}) {
  const button=new T.Mesh(new T.SphereGeometry(s.radius,12,8),flat(s.colour))
  button.position.set(...s.at); button.scale.z=.48; parent.add(button)
}

function chest(rig:AnimatedHuman, who:Cameo) {
  const m=palette[who], wide=who==='zushi'?1.09:who==='mito'?.93:1
  const torso=rig.torso
  torso.clear(); torso.scale.setScalar(1)
  const rings:Ring[]=[[-.390,.171,.123],[-.331,.174,.138],[-.153,.152,.125],[.051,.174,.143],
    [.189,.202,.154],[.235,.198,.143],[.284,.146,.108],[.307,.087,.070]]
  const garment=rings.map(([y,x,z])=>[y,x*wide,z] as const)
  fitted.set(torso,garment)
  shell(torso,{rings:garment,colour:m.fabric,hem:who==='wing'?.025:.006})
  rig.pelvis.visible=false
  const waist=rig.pelvis.position.y
  shell(rig.figure,{rings:[[waist-.075,.161,.115],[waist+.025,.142,.102]],colour:m.legs})
  const neck=rig.torso.position.y+.27
  shell(rig.figure,{rings:[[neck,.074,.069],[neck+.091,.055,.058],[rig.head.position.y-.093,.063,.064]],colour:m.skin})
}

function formalShirt(torso:T.Object3D,m:Wardrobe) {
  badge(torso,{path:[[-.065,.297,.077],[.066,.298,.077],[.038,.232,.140],[0,.184,.159],[-.042,.239,.142]],colour:m.under})
  seam(torso,{path:[[.008,.204,.153],[.010,.061,.148],[.014,-.122,.125],[.020,-.359,.113]],width:.005,colour:m.fold})
  for(const [y,z] of [[.12,.154],[.012,.143],[-.102,.128],[-.217,.129],[-.315,.138]]) {
    button(torso,{at:[.022,y,z],radius:.006,colour:0xf4eee3})
  }
  for(const side of [-1,1]) badge(torso,{
    path:[[side*.069,.312,.067],[side*.12,.264,.100],[side*.064,.191,.156],[side*.016,.251,.133]],colour:m.trim,layer:2,
  })
}

function trainingGi(torso:T.Object3D,m:Wardrobe) {
  badge(torso,{path:[[-.079,.311,.065],[.084,.311,.068],[.108,.248,.134],[.001,.087,.156],[-.109,.255,.138]],colour:m.under})
  badge(torso,{path:[[-.101,.294,.099],[-.147,.258,.115],[-.059,.087,.153],[.005,-.039,.140],
    [.04,.010,.150],[-.014,.118,.165]],colour:0xc9c2b8,layer:2})
  badge(torso,{
    path:[[.101,.294,.099],[.147,.258,.115],[.058,.088,.153],[-.118,-.209,.109],
      [-.146,-.147,.099],[.014,.118,.165]],colour:m.trim,layer:3,
  })
  shell(torso,{rings:[[-.325,.157,.137],[-.29,.165,.141],[-.245,.161,.135]],colour:0xd9d3c8})
  button(torso,{at:[-.038,-.283,.144],radius:.038,colour:m.trim})
  for(const side of [-1,1]) badge(torso,{path:[[-.039,-.271,.155],[-.04+side*.048,-.292,.144],
    [-.045+side*.097,-.416,.143],[-.045+side*.062,-.432,.141]],colour:m.trim})
}

function greenJacket(torso:T.Object3D,m:Wardrobe) {
  badge(torso,{path:[[-.072,.314,.063],[.072,.314,.063],[.060,.241,.138],[0,.212,.155],[-.063,.241,.138]],colour:m.under})
  for(const side of [-1,1]) badge(torso,{path:[[side*.069,.335,.072],[side*.105,.278,.119],
    [side*.052,.221,.153],[side*.016,.242,.145]],colour:m.trim,layer:2})
  seam(torso,{path:[[.009,.228,.151],[.006,.128,.156],[.003,.014,.143],[.003,-.141,.124],[.006,-.351,.128]],width:.008,colour:m.trim})
  for(const side of [-1,1]) seam(torso,{path:[[side*.071,-.145,.114],[side*.107,-.116,.104],[side*.133,-.092,.078]],
    width:.0037,colour:m.fold})
  shell(torso,{rings:[[-.386,.143,.119],[-.352,.15,.126]],colour:m.trim})
}

function redJacket(rig:AnimatedHuman,m:Wardrobe) {
  const t=rig.torso
  badge(t,{path:[[-.066,.314,.064],[.066,.314,.064],[.078,.232,.144],[.003,.117,.154],[-.078,.232,.144]],colour:m.skin})
  for(const side of [-1,1]) badge(t,{path:[[side*.078,.346,.065],[side*.124,.31,.095],
    [side*.121,.219,.138],[side*.055,.168,.153],[side*.053,.263,.132]],colour:m.trim,layer:2})
  seam(t,{path:[[-.049,.276,.127],[0,.224,.151],[.048,.275,.127]],width:.005,colour:0x405e56})
  for(const side of [-1,1]) button(t,{at:[side*.032,.242,.147],radius:.013,colour:0x578c80})
  button(t,{at:[0,.224,.155],radius:.016,colour:0x72a39a})
  for(const y of [.093,-.035,-.173,-.278]) button(t,{at:[.015,y,y>.04?.150:.135],radius:.007,colour:0xc68a75})
  shell(rig.figure,{rings:[[.276,.199,.158],[.395,.193,.158],[.55,.189,.147],[.72,.175,.132],[.828,.148,.118]],colour:m.legs})
}

function sleeves(rig:AnimatedHuman,who:Cameo) {
  const m=palette[who], bulk=who==='zushi'?1.19:who==='gon'?1.03:.91
  for(const arm of rig.arms) {
    const elbow=arm.children[1], hand=elbow.getObjectByName('hand-left')??elbow.getObjectByName('hand-right')!
    arm.clear(); elbow.clear(); elbow.add(hand)
    arm.position.x*=.86
    const upper:Ring[]=[[-.328,.046,.048],[-.213,.054,.054],[-.104,.063,.065],[-.017,.067,.067],[.025,.054,.055],[.054,.024,.024]]
    const lower:Ring[]=[[-.277,.037,.039],[-.212,.046,.043],[-.099,.054,.051],[.011,.052,.049]]
    shell(arm,{rings:upper.map(([y,x,z])=>[y,x*bulk,z*bulk]),colour:m.fabric})
    arm.add(elbow)
    shell(elbow,{rings:lower.map(([y,x,z])=>[y,x*bulk,z*bulk]),colour:m.fabric})
    shell(elbow,{rings:[[-.289,.038*bulk,.041*bulk],[-.254,.041*bulk,.044*bulk]],colour:m.trim})
  }
}

function gonBoots(rig:AnimatedHuman,m:Wardrobe) {
  for(const [i,leg] of rig.legs.entries()) {
    const knee=rig.knees[i], foot=knee.children.find(child=>child.name.startsWith('foot-'))!
    leg.clear(); knee.clear(); leg.add(knee); knee.add(foot)
    shell(leg,{rings:[[-.367,.078,.073],[-.29,.073,.079],[-.11,.087,.090],[.039,.094,.093]],colour:m.legs})
    shell(leg,{rings:[[-.457,.059,.059],[-.346,.070,.069]],colour:m.skin})
    shell(knee,{rings:[[-.35,.043,.045],[-.19,.058,.056],[.012,.058,.058]],colour:m.skin})
    shell(knee,{rings:[[-.488,.047,.061],[-.379,.047,.060],[-.217,.069,.061],[-.202,.074,.066]],colour:0x345e39})
    for(let n=0;n<5;n++) seam(knee,{path:[[-.021,-.245-n*.029,.061],[0,-.254-n*.029,.066],[.021,-.245-n*.029,.061]],width:.0024,colour:0xa0ae7c})
  }
}

export function dressCameo(rig:AnimatedHuman,who:Cameo) {
  const m=palette[who], keep=new Set([rig.head,rig.torso,rig.pelvis,...rig.arms,...rig.legs])
  rig.figure.remove(...rig.figure.children.filter(child=>!keep.has(child)))
  chest(rig,who); sleeves(rig,who)
  if(who==='wing') formalShirt(rig.torso,m)
  if(who==='zushi') trainingGi(rig.torso,m)
  if(who==='gon') { greenJacket(rig.torso,m); gonBoots(rig,m) }
  if(who==='mito') redJacket(rig,m)
  coverJoints(rig,{
    shoulder:{colour:m.fabric,radius:who==='zushi'?.074:.063},
    elbow:{colour:m.fabric,radius:who==='zushi'?.061:.049},
    knee:{colour:who==='gon'?m.skin:m.legs,radius:who==='gon'?.058:.066},
  })
}
