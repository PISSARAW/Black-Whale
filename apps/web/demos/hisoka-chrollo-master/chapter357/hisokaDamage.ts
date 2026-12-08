import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '$lib/fighting/gumProsthesisAppearance'
import type { makeFilmFigure } from '../filmCast'
import type { appearanceAt, textureAt } from './powerTiming'

type Built = ReturnType<typeof makeFilmFigure>
type Rect = readonly [x:number, y:number, width:number, height:number]
type Point = readonly [number,number]
type Paint = (ctx:CanvasRenderingContext2D)=>void
const size = 320
const maps = new Map<string,T.CanvasTexture>()
const shapes = new Map<string,T.BufferGeometry>()

function texture(name:string, paint:Paint) {
  const saved = maps.get(name)
  if (saved) return saved
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.scale(size,size)
  paint(ctx)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  maps.set(name,map)
  return map
}

function surface(node:T.Object3D, bounds:Rect, targets:T.Object3D[]) {
  const [x,y,width,height] = bounds
  const geometry = new T.PlaneGeometry(width,height,32,32).translate(x,y,0)
  const vertex = geometry.getAttribute('position')
  const ray = new T.Raycaster()
  const front = new T.Vector3()
  const hit = new Uint8Array(vertex.count)
  node.updateWorldMatrix(true,true)
  const axis = new T.Vector3(0,0,-1).transformDirection(node.matrixWorld)
  for (let i=0;i<vertex.count;i++) {
    front.fromBufferAttribute(vertex,i).z = .6
    ray.set(node.localToWorld(front),axis)
    const closest = ray.intersectObjects(targets,false)[0]
    if (!closest) continue
    const local = node.worldToLocal(closest.point)
    vertex.setZ(i,local.z+.0045)
    hit[i] = 1
  }
  const indices = geometry.index!.array
  const covered: number[] = []
  for (let n=0;n<indices.length;n+=3) {
    const [a,b,c] = [indices[n],indices[n+1],indices[n+2]]
    if (hit[a] && hit[b] && hit[c]) covered.push(a,b,c)
  }
  geometry.setIndex(covered)
  return geometry
}

function meshes(node:T.Object3D, filter:(child:T.Mesh)=>boolean = () => true) {
  const targets:T.Mesh[] = []
  node.traverse(child=>{
    const mesh = child as T.Mesh
    if (mesh.isMesh && (mesh.material as T.Material).side !== T.BackSide && filter(mesh)) targets.push(mesh)
  })
  return targets
}

function overlay(node:T.Object3D, options:{name:string; bounds:Rect; targets:T.Object3D[]; paint:Paint}) {
  const {name,bounds,targets,paint} = options
  const geometry = shapes.get(name) ?? surface(node,bounds,targets)
  shapes.set(name,geometry)
  const material = new T.MeshBasicMaterial({
    map:texture(name,paint),transparent:true,alphaTest:.019,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide,
  })
  const mesh = new T.Mesh(geometry,material)
  mesh.name = name
  mesh.renderOrder = 8
  node.add(mesh)
  return mesh
}

function fill(ctx:CanvasRenderingContext2D, points:Point[], colour:string) {
  ctx.beginPath()
  points.forEach(([x,y],index)=>index === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y))
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
}

function grain(ctx:CanvasRenderingContext2D) {
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  for (let i=0;i<1000;i++) {
    const x = ((i*503 + i*i*7) % 997)/997
    const y = ((i*293 + i*i*31) % 991)/991
    ctx.fillStyle = i % 4 ? '#170f19a0' : '#dbc1b25b'
    ctx.fillRect(x,y,.002+(i%7)*.0009,.004+(i%19)*.0017)
  }
  ctx.restore()
}

function bruising(ctx:CanvasRenderingContext2D, centre:Point, radius:number) {
  const gradient = ctx.createRadialGradient(...centre,0,...centre,radius)
  gradient.addColorStop(0,'#393042cb')
  gradient.addColorStop(.46,'#59414e91')
  gradient.addColorStop(.72,'#72505d53')
  gradient.addColorStop(1,'#94616a00')
  ctx.fillStyle = gradient
  ctx.fillRect(0,0,1,1)
}

function face(ctx:CanvasRenderingContext2D) {
  bruising(ctx,[.30,.59],.43)
  bruising(ctx,[.77,.60],.32)
  bruising(ctx,[.45,.33],.23)
  fill(ctx,[[.07,.38],[.14,.40],[.19,.47],[.27,.44],[.32,.49],[.37,.48],[.35,.57],
    [.49,.605],[.48,.65],[.39,.64],[.35,.70],[.32,.68],[.34,.78],[.30,.77],[.26,.72],
    [.18,.75],[.20,.66],[.10,.63],[.145,.59],[.09,.55]],'#57313cc9')
  fill(ctx,[[.13,.49],[.20,.51],[.27,.48],[.33,.55],[.29,.57],[.35,.64],[.29,.65],
    [.27,.72],[.24,.66],[.20,.67],[.17,.58]],'#351e2bd9')
  fill(ctx,[[.57,.54],[.65,.50],[.68,.51],[.75,.46],[.80,.5],[.86,.46],[.90,.56],
    [.86,.58],[.89,.66],[.79,.64],[.71,.72],[.69,.68],[.64,.73],[.62,.61]],'#653741be')
  fill(ctx,[[.55,.56],[.59,.53],[.69,.54],[.66,.61],[.62,.60],[.59,.65],[.55,.62]],'#311d27e8')
  fill(ctx,[[.35,.24],[.45,.27],[.49,.23],[.55,.28],[.49,.31],[.46,.35],[.42,.32]],'#5937449e')
  fill(ctx,[[.45,.575],[.47,.49],[.50,.475],[.54,.51],[.55,.56],[.58,.627],
    [.54,.66],[.50,.63],[.46,.644],[.431,.614]],'#5d3544')
  fill(ctx,[[.45,.605],[.476,.538],[.503,.514],[.534,.557],[.55,.624],
    [.525,.637],[.493,.613],[.464,.629]],'#291c27')
  fill(ctx,[[.47,.83],[.57,.78],[.60,.84],[.67,.82],[.63,.93],[.57,.89],[.53,.92]],'#683948cd')
  ctx.strokeStyle = '#a8756e9d'
  ctx.lineWidth = .012
  for(const path of [[[.15,.48],[.25,.52],[.34,.50]],[[.69,.60],[.75,.53],[.83,.55]],
    [[.32,.73],[.38,.68],[.39,.63]],[[.58,.88],[.62,.83]]]) {
    ctx.beginPath()
    path.forEach(([x,y],i)=>i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y))
    ctx.stroke()
  }
  grain(ctx)
}

function neck(ctx:CanvasRenderingContext2D) {
  const edge:Point[] = [[0,.08],[.13,.12],[.20,.02],[.28,.16],[.37,.09],[.44,.17],[.57,.05],
    [.65,.14],[.72,.03],[.82,.15],[.94,.08],[1,.29],[.96,.57],[.86,.40],[.79,.71],
    [.72,.65],[.63,.92],[.57,.82],[.52,1],[.43,.83],[.30,.94],[.25,.72],[.15,.81],[.12,.58],[0,.51]]
  fill(ctx,edge,'#6b4149')
  fill(ctx,[[0,.36],[.16,.21],[.24,.29],[.35,.15],[.45,.26],[.57,.19],[.71,.17],
    [.88,.34],[1,.25],[.91,.44],[.77,.49],[.68,.62],[.61,.56],[.52,.83],
    [.43,.62],[.32,.75],[.24,.56],[.15,.57]],'#36222b')
  fill(ctx,[[.14,.43],[.29,.34],[.39,.39],[.49,.28],[.63,.36],[.78,.25],
    [.72,.42],[.62,.49],[.54,.41],[.40,.57],[.33,.52],[.24,.6]],'#794a51')
  grain(ctx)
}

const pink = `#${GUM_PROSTHESIS_COLOUR.toString(16).padStart(6,'0')}`
const gumNeck:Paint = ctx=>{
  neck(ctx)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = pink
  ctx.fillRect(0,0,1,1)
}
const gumFace:Paint = ctx=>{
  face(ctx)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = pink
  ctx.fillRect(0,0,1,1)
}

function textureWipe(material:T.MeshBasicMaterial) {
  const progress = {value:0}
  material.customProgramCacheKey = ()=>'hisoka-texture-surprise'
  material.onBeforeCompile = shader=>{
    shader.uniforms.uTextureWipe = progress
    shader.vertexShader = shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec2 vTextureWipe;').replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvTextureWipe = uv;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec2 vTextureWipe; uniform float uTextureWipe;').replace('#include <color_fragment>',
      `#include <color_fragment>
       float mark = (1.0 - vTextureWipe.y) * .81 + vTextureWipe.x * .19;
       float front = uTextureWipe * 1.18 - .09 - mark;
       float edge = exp(-abs(front) * 66.0) * smoothstep(.04, .20, uTextureWipe);
       diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .57, .68), edge * .72);
       diffuseColor.a *= 1.0 - smoothstep(-.046, .026, front);`)
  }
  return progress
}

function tear(seed:number, spread:number):Paint {
  return ctx=>{
    bruising(ctx,[.49,.52],.47)
    const points:Point[] = Array.from({length:67},(_,i)=>{
      const a = i * Math.PI * 2/67
      const noise = Math.sin(i*2.13+seed)*.018 + Math.cos(i*3.37-seed)*.013
      const r = .27 + Math.sin(a*3+seed)*.065 + Math.cos(a*5+seed)*.034 + noise
      return [.49+r*Math.cos(a)*spread,.52+r*Math.sin(a)]
    })
    fill(ctx,points,'#ac9d91')
    ctx.save()
    ctx.translate(.023,.020)
    ctx.scale(.945,.941)
    fill(ctx,points,'#322730')
    ctx.restore()
    for(let i=0;i<31;i++) {
      const [x,y] = points[(i*19 + seed*7)%points.length]
      const length = .014+(i%6)*.004
      ctx.strokeStyle = i%3 ? '#77707983' : '#bba899b6'
      ctx.lineWidth = .002+(i%4)*.0007
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(x+length*Math.sin(i*4),y+length*Math.cos(i*8))
      ctx.stroke()
    }
    grain(ctx)
  }
}

function jaw(ctx:CanvasRenderingContext2D) {
  fill(ctx,[[.025,.59],[.13,.37],[.23,.25],[.54,.19],[.72,.23],[.94,.38],[.985,.60],
    [.84,.73],[.69,.83],[.3,.77],[.10,.68]],'#4a2531')
  fill(ctx,[[.14,.52],[.25,.39],[.57,.33],[.74,.38],[.89,.50],[.78,.64],[.56,.72],
    [.31,.69],[.19,.62]],'#221a25')
  for (let i=0;i<7;i++) {
    const x = .19 + .091*i
    const y = .401+.035*Math.cos((i+1)*.82)
    ctx.fillStyle = i % 3 === 0 ? '#ab9990' : '#d4b9a9'
    ctx.beginPath()
    ctx.roundRect(x,y,.078,.204-(i%2)*.041,.025)
    ctx.fill()
  }
}

function costumeDamage(rig:Built['rig']) {
  const cloth = meshes(rig.torso,mesh=>!mesh.name.includes('neck'))
  const waistcoat = overlay(rig.torso,{name:'ragged-waistcoat',bounds:[-.005,.194,.52,.38],targets:cloth,paint:tear(2,1.17)})
  const side = overlay(rig.torso,{name:'scorched-side-panel',bounds:[.129,-.130,.174,.236],targets:cloth,paint:tear(3,.80)})
  const trousers = rig.legs.map((leg,i)=>{
    const thigh = leg.children[0]
    return overlay(leg,{name:`torn-trouser-${i}`,bounds:[0,-.347,.186,.173],targets:meshes(thigh),paint:tear(5+i,1.03)})
  })
  const sleeves = rig.arms.map((arm,i)=>{
    return overlay(arm,{name:`scorched-sleeve-${i}`,bounds:[.006,-.125,.133,.207],
      targets:meshes(arm.children[0]),paint:tear(9+i,.88)})
  })
  return [waistcoat,side,...trousers,...sleeves]
}

export function damagePresentation(built:Built) {
  const {rig} = built
  const faceBounds:Rect = [0,-.046,.330,.281]
  const skin = meshes(rig.head.getObjectByName('manga-face')!)
  const faceDecal = overlay(rig.head,{name:'face-injuries',bounds:faceBounds,targets:skin,paint:face})
  const faceSupport = overlay(rig.head,{name:'facial-rubber',bounds:faceBounds,targets:skin,paint:gumFace})
  const nasalBridge = rig.head.getObjectByName('face-relief')!
  const throat = rig.figure.getObjectByName('manga-neck')!
  const throatBounds:Rect = [0,-.011,.174,.162]
  const throatSkin = meshes(throat)
  const throatDecal = overlay(throat,{name:'throat-injury',bounds:throatBounds,targets:throatSkin,paint:neck})
  const throatSupport = overlay(throat,{name:'throat-rubber',bounds:throatBounds,targets:throatSkin,paint:gumNeck})
  const chestDecal = overlay(rig.torso,{name:'open-collar-injury',bounds:[0,.394,.211,.179],
    targets:meshes(rig.torso),paint:neck})
  const collarSupport = new T.Mesh(chestDecal.geometry,chestDecal.material.clone())
  collarSupport.material.map = texture('collar-rubber',gumNeck)
  collarSupport.renderOrder = chestDecal.renderOrder
  rig.torso.add(collarSupport)
  const mouth = rig.head.getObjectByName('face-mouth')!
  const teeth = new T.Mesh(new T.PlaneGeometry(.085,.038),new T.MeshBasicMaterial({
    map:texture('damaged-mouth',jaw),transparent:true,alphaTest:.025,depthWrite:false,side:T.DoubleSide,
  }))
  teeth.position.set(-.006,-.001,.014)
  teeth.rotation.z = -.18
  teeth.renderOrder = 9
  mouth.add(teeth)
  const clothing = costumeDamage(rig)
  const makeup = rig.head.children.filter(node=>node.name === 'film-cheek-mark')
  const rubber = [
    { mesh:faceSupport, part:'face' as const, wipe:textureWipe(faceSupport.material) },
    { mesh:throatSupport, part:'neck' as const, wipe:textureWipe(throatSupport.material) },
    { mesh:collarSupport, part:'neck' as const, wipe:textureWipe(collarSupport.material) },
  ]
  rubber.forEach(({mesh})=>{mesh.userData.gumSupportId = '357-hisoka-rubber-support'})
  return (state:ReturnType<typeof appearanceAt>, texture:ReturnType<typeof textureAt>, scorched=true)=>{
    clothing.forEach(mesh=>{ mesh.visible=scorched })
    const severity = 1-state.growth
    for(const mesh of [faceDecal,throatDecal,chestDecal,teeth]) {
      mesh.material.opacity = severity
      mesh.visible = severity > .005
    }
    for(const {mesh,part,wipe} of rubber) {
      wipe.value = texture[part]
      mesh.material.opacity = state.growth
      mesh.visible = state.growth > .005 && wipe.value < .999
    }
    const relief = T.MathUtils.smoothstep(texture.face,.46,.77)
    nasalBridge.scale.z = .69+.31*relief
    nasalBridge.position.z = .046*(1-relief)
    nasalBridge.visible = relief > .003
    makeup.forEach(mark=>{ mark.visible = texture.face >= .91 })
  }
}
