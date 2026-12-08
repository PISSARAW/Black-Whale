import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makePossessedPink } from '../models/manga-villains'
import { makeTrapSet } from './tokyoland-trap-set'
import { makePark } from './tokyoland-set'
import { act, accent, board, cast, cleaner, ease, grip, lerp, mix, sight, ticket, visitor, type Voices } from './graffino-rework-stage'

function buildGate(parent: T.Object3D) {
  const door = group('portillon', parent, [.75, .86, -.46])
  box(door, 'barre à pivot', [1.32, .076, .075], [.63, 0, 0], 0xe7a558)
  box(parent, 'montant du portillon', [.11, .97, .11], [.75, .49, -.46], 0x3f606a)
  const rail = tube(parent, 'rambarde du trio', [-1.2, 1.03, .76], [.31, 1.03, .76], .031, .031, 0x746169)
  const pod = group('nacelle des trois sièges', parent, [2.67, -.09, -.78])
  box(pod, 'plancher orange', [2.02,.16,1.12], [0,.16,0], 0xa9644b)
  for (const x of [-.61, 0, .61]) {
    box(pod, 'dossier de nacelle', [.53,.54,.11], [x,.64,-.42], 0xe1aa5f)
    box(pod, 'assise de nacelle', [.53,.13,.46], [x,.40,-.19], 0xd19255)
  }
  for (const x of [-.96, .96]) tube(pod, 'arceau', [x,.09,.04], [x,2.38,.04], .047, .047, 0x4a727b)
  tube(pod, 'suspension', [-.96,2.38,.04], [.96,2.38,.04], .047, .047, 0x4a727b)
  const cross = box(pod, 'porte de nacelle', [1.91,.068,.07], [0,.86,.54], 0x7d514d)
  return { door, rail, pod, cross }
}

function makeOpening() {
  const scene = new T.Scene()
  const animate = makePark(scene)
  const gate = buildGate(scene)
  const gallery = makeTrapSet(scene)
  gallery.root.position.set(3.21,0,3.03)
  gallery.root.rotation.y=-Math.PI*.50
  gallery.floor.paint.visible=false
  const pink = cleaner(scene, 'pink')
  const purple = cleaner(scene, 'purple')
  const yellow = cleaner(scene, 'yellow')
  const orange = cleaner(scene, 'orange')
  const child = visitor(scene, { id: 'ciré jaune', color: 0xf3b731, skin: 0xf2bc9e, scale: .65 })
  const adult = visitor(scene, { id: 'parent', color: 0x4b8284, skin: 0xdca486, scale: 1.10 })
  const passes = [ticket(scene), ticket(scene, 0xebbf67), ticket(scene, 0xf3d08f)]
  board(scene, { at: [1.75,2.95,-.89], text: 'NEXT RIDE', size: [1.61,.50] })
  return { scene, animate, gate, pink, purple, yellow, orange, child, adult, passes }
}

function openingCamera(camera: T.PerspectiveCamera, t: number) {
  if (t < 4.9) {
    sight(camera, { from: [-5.9,5.25,8.35], look: [-1.55,1.75,-1.2], fov: 51, track: [3.6,-2.0,-2.19] }, ease(t,0,4.90))
  } else if (t < 9.81) {
    sight(camera, { from: [1.71,1.25,2.97], look: [.73,1.02,1.14], fov: 36, track: [-.39,.06,-.13] }, ease(t,4.90,9.81))
  } else if (t < 13.45) {
    sight(camera, { from: [-3.02,1.51,3.54], look: [-1.02,1.21,1.19], fov: 38, track: [.31,0,-.17] }, ease(t,9.81,13.43))
  } else if (t < 19.33) {
    sight(camera, { from: [2.22,1.48,3.28], look: [.45,1.24,1.19], fov: 39, track: [-.42,.03,-.16] }, ease(t,13.45,19.33))
  } else if (t < 20.48) {
    sight(camera, { from: [-1.19,1.44,.17], look: [-.59,1.05,.77], fov: 32 })
  } else if (t < 25.25) {
    sight(camera, { from: [-.88,1.52,2.83], look: [-1.02,1.36,1.15], fov: 38, track: [.13,.02,-.31] }, ease(t,20.48,25.25))
  } else if (t < 28.95) {
    sight(camera, { from: [.62,1.56,4.07], look: [.14,1.20,1.1], fov: 42, track: [1.55,0,-.47] }, ease(t,25.25,28.95))
  } else {
    sight(camera,{from:[1.55,1.64,3.89],look:[4.55,1.29,3.04],fov:36,track:[.69,.06,-.33]},ease(t,28.95,31))
  }
}

function playOpening(set: ReturnType<typeof makeOpening>, camera: T.PerspectiveCamera, cue: { t: number; voice: Voices }) {
  const { t, voice } = cue
  set.animate(t)
  const arrives = ease(t, 8.00, 10.02)
  const exitAt = mix(mix([.33,0,1.30],[2.12,0,2.50],ease(t,25.08,28.74)),[3.56,0,3.06],ease(t,28.12,31.42))
  const wave = accent(t,[5.8,6.75,7.88])
  const insist = accent(t,[14.8,16.3,18.6])
  const childAdvance = ease(t,6.52,9.10)
  const greenGate = ease(t,6.76,7.68)
  set.gate.door.rotation.y = 1.48 * greenGate
  set.gate.cross.rotation.z = 1.12 * accent(t,[10.7,13.9,24.7])
  set.gate.pod.position.z = -.78 - .38 * ease(t,24.85,27.18)
  act(set.child, { at: [lerp(1.34,1.14,childAdvance),0,lerp(1.38,-.88,childAdvance)], yaw: Math.PI - .28 * (1-childAdvance),
    t,speed:.44 * Math.sin(childAdvance*Math.PI), hand:wave })
  act(set.adult, { at:[2.62,0,2.19 - 1.22 * ease(t,7.8,12.7)], yaw: 2.95, t, speed:.27 * accent(t,[7.8,9.5,12.7]) })
  act(set.pink, { at:exitAt, yaw:lerp(lerp(.60,-1.45,ease(t,11,15)),1.57,ease(t,25.08,27.56)),
    t, hand: Math.max(wave,.59*insist), gaze:.37*insist - .29*ease(t,18.25,19.55), jaw:voice('pink'),
    speed:.57*accent(t,[25.1,28,31.6]) })
  act(set.purple, { at:[-.63,0,1.03], yaw:.31,t, hand:.26*accent(t,[17.25,18.9,21.39]),
    gaze: .30 * ease(t,15.2,18.44) - .42*ease(t,20.0,22.72) })
  act(set.yellow, { at:mix([-2.79,0,1.73],[-1.53,0,1.24],arrives), yaw:lerp(.76,.44,arrives),t,
    speed:.52*Math.sin(Math.PI*arrives), hand:Math.max(accent(t,[9.7,10.74,13.03]),accent(t,[21.9,23.2,24.43])),jaw:voice('yellow') })
  act(set.orange, { at:[-1.11 + 1.91*ease(t,24.90,30),0,2.73], yaw:-.14+.68*ease(t,25.2,28.9),t,
    speed:.47*accent(t,[25,27.15,30]), hand:.42*voice('orange'),jaw:voice('orange') })
  const down = Math.max(0, 1 - Math.abs(t-19.8)*10, 1 - Math.abs(t-20.055)*10)
  if (t >= 19.36 && t <= 20.44) grip(set.purple,[-.65,1.09-.048*down,.76])
  const offering = accent(t,[9.4,10.93,13.3]) + accent(t,[21.6,23.2,25.1])
  if (offering > .03) grip(set.yellow,[-1.28,1.07 + offering*.10,1.58])
  if (t >= 6.37 && t < 7.72) grip(set.pink,[.86,1.04,1.01])
  const hand = set.yellow.root.getObjectByName('hand-right')!.getWorldPosition(new T.Vector3())
  set.passes.forEach((pass,i) => {
    pass.visible = t > 9.91 && t < 26.31
    pass.position.copy(hand).add(new T.Vector3(-.052+i*.044,.032+i*.003,.056))
    pass.rotation.y = -.30 + i*.27
  })
  openingCamera(camera,t)
}

function makeWarning(texture: T.Texture) {
  const scene = new T.Scene()
  const animate = makePark(scene)
  const gate = buildGate(scene)
  gate.pod.visible = false
  const support = group('cabine de contrôle', scene,[.68,0,-1.74])
  box(support,'châssis de l’écran',[2.91,1.65,.17],[0,2.94,0],0x384353)
  const screen = new T.Mesh(new T.PlaneGeometry(2.74,1.49), new T.MeshBasicMaterial({ map:texture,toneMapped:false }))
  support.add(screen)
  screen.position.set(0,2.94,.101)
  box(support,'rampe',[3.65,.12,.19],[0,1.98,.49],0x416e75)
  const drops = [-1.09,-.24,.61].map((x) => {
    tube(support,'buse',[x,1.99,.53],[x,1.72,.53],.054,.042,0x4a4659)
    return oval(support,'goutte mauve',[.040,.085,.040],[x,1.66,.53],0xaa52bd)
  })
  const girl = visitor(scene,{id:'ciré jaune',color:0xf3b731,skin:0xf2bc9e,scale:.65})
  const family = [visitor(scene,{id:'parent',color:0x4b8284,skin:0xdca486,scale:1.10}),
    visitor(scene,{id:'parent 2',color:0xa36c98,skin:0xd3a084,scale:.98})]
  return {scene, animate, gate, girl, family, drops}
}

function playWarning(set: ReturnType<typeof makeWarning>, camera: T.PerspectiveCamera, t: number) {
  set.animate(t)
  const walk = ease(t,79.18,84.67)
  const near = ease(t, 81.05, 83.83)
  set.gate.door.rotation.y = 1.48 * ease(t,78.90,80.14)
  act(set.girl,{at:[.72,0,lerp(1.69,-.99,walk)],yaw:Math.PI-.29,t, speed:.82*Math.sin(walk*Math.PI),
    gaze:-.22*near, hand:.23 * accent(t,[79.82,80.57,82.01])})
  set.family.forEach((person,i)=>act(person,{at:[1.36+i*.70,0,1.82+i*.47-1.67*ease(t,80.57+i*.39,84.96)],yaw:Math.PI,t,
    speed:.56*accent(t,[80.57+i*.39,82.36,84.98])}))
  set.drops.forEach((drop,i)=>{
    const grow = ease(t,80.7+i*.26,84.5+i*.1)
    drop.visible = grow > .02
    drop.scale.set(.04*grow,.10*grow,.04*grow)
    drop.position.y = 1.735 - .107*grow
  })
  if (t < 77.95) sight(camera,{from:[-.68,1.32,3.37],look:[.72,2.31,-.76],fov:44,track:[.23,.23,-.81]},ease(t,75,78))
  else if (t < 80.04) sight(camera,{from:[1.82,2.35,1.25],look:[.68,2.90,-1.63],fov:37})
  else if (t < 82.75) sight(camera,{from:[-1.22,1.58,2.09],look:[.68,.93,lerp(.58,-.41,walk)],fov:40,track:[.40,-.21,-.37]},near)
  else sight(camera,{from:[-1.12,1.37,1.84],look:[.35,1.34,-.79],fov:41,track:[.29,.08,-.24]},ease(t,82.75,85))
}

export function prepareReworkPark(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer) {
  const image = new T.WebGLRenderTarget(480, 270)
  const opening = makeOpening()
  const warning = makeWarning(image.texture)
  const feed = new T.Scene()
  feed.background = new T.Color(0x51304f)
  feed.add(new T.HemisphereLight(0xffdfd4,0x655060,3.19))
  const pink = cast(feed, makePossessedPink())
  const studio = new T.PerspectiveCamera(29,16/9,.06,40)
  sight(studio,{from:[-.18,1.52,2.17],look:[.01,1.32,0],fov:29})
  return (t: number, voice: Voices) => {
    if (t < 31) {
      playOpening(opening,camera,{t,voice})
      renderer.render(opening.scene,camera)
    } else {
      playWarning(warning,camera,t)
      act(pink,{at:[0,0,0],yaw:.03,t,hand:.38*voice('pink'),jaw:voice('pink')})
      renderer.setRenderTarget(image)
      renderer.render(feed,studio)
      renderer.setRenderTarget(null)
      renderer.render(warning.scene,camera)
    }
  }
}
