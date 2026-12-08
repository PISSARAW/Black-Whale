import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makeMaskedVillain, makeMangaGrafino, makePossessedPink } from '../models/manga-villains'
import { makeCliffSet } from './cleaners-cliff-set'
import { accent, act, board, cast, cleaner, ease, flood, grip, mix, sight, type Point, type Voices } from './graffino-rework-stage'

const switchAt: Point = [1.01, .94, .36]
const pinAt: Point = [1.41, .81, .41]

function terrace() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 44)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.45))
  const sun = new T.DirectionalLight(0xffe5be, 2.1)
  sun.position.set(-4, 8, 6)
  scene.add(sun)
  const cliff = makeCliffSet(scene)
  cliff.visible = true
  cliff.position.set(0, -7.11, 0)
  box(scene, 'plateforme', [8.8,.33,3.8], [0,-.17,-.37], 0x8e7276)
  box(scene, 'rampe', [1.30,.16,3.32], [-3.58,-.32,1.38], 0x6f636f).rotation.x=.20
  for (const x of [-2.7,-1.62,-.54,.54,1.62,2.7,3.8]) {
    box(scene, 'montant', [.08,.87,.08], [x,.42,-1.66], 0x5b5862)
  }
  tube(scene, 'rail', [-2.72,.87,-1.66], [3.84,.87,-1.66], .035,.035,0x646371)
  tube(scene, 'tube vers le parc', [1.43,.30,-.46], [4.1,.30,-1.22], .126,.126,0x754580)
  tube(scene, 'tube vers le bac', [1.43,.30,-.46], [-1.40,.30,-1.61], .126,.126,0x72a39d)
  box(scene, 'socle de la vanne', [.75,.79,.43], [1.24,.39,.01], 0x485961)
  const lever = group('levier de dérivation', scene, switchAt)
  tube(lever, 'manche', [0,-.25,0], [0,.16,0], .033,.033,0xc0ad9c)
  oval(lever, 'poignée', [.085,.071,.052], [0,.16,0], 0xe8996c)
  box(scene, 'dalle au bord de la descente', [.86,.07,.55], [.08,.015,1.01], 0xd99659)
  board(scene,{at:[2.24,1.12,-.22],text:'BACK TO PARK',size:[.72,.24]})
  const pin = box(scene, 'goupille', [.14,.075,.075], pinAt, 0xcbb2a0)
  const lamp = oval(scene, 'témoin', [.064,.058,.032], [1.38,.67,.255], 0xaf65b2)
  board(scene, {at:[1.63,.93,.28], text:'PARK', size:[.35,.17]})
  board(scene, {at:[.77,.93,.28], text:'TANK', size:[.35,.17]})
  const screen = board(scene,{at:[.16,1.68,-1.11],text:'TOKYOLAND',size:[.89,.37]})
  const pink = cast(scene,makePossessedPink())
  const purple = cleaner(scene,'purple')
  const red = cleaner(scene,'red')
  const ganguro = cast(scene,makeMaskedVillain())
  const graffino = makeMangaGrafino()
  scene.add(graffino.root)
  graffino.root.position.set(2.94,0,-.66)
  const brush = group('pinceau',scene)
  tube(brush,'manche',[0,0,-.18],[0,0,.08],.018,.018,0xa27b70)
  oval(brush,'soies',[.035,.035,.086],[0,0,.12],0x64406f)
  const foam=flood(scene,'mousse de Pink',24)
  foam.forEach((p)=>p.visible=false)
  const tapRail=tube(scene,'rail de contrôle',[-1.37,.885,.425],[-.44,.885,.425],.031,.031,0x709087)
  return {scene, tapRail, pink, purple, red, ganguro, graffino, brush, lever, pin, lamp, screen, foam}
}

function viewRidge(camera: T.PerspectiveCamera, t: number) {
  const shots: [number, Parameters<typeof sight>[1]][] = [
    [100.45,{from:[1.42,1.66,2.50],look:[.49,1.39,.38],fov:33,track:[-.22,0,-.17]}],
    [103.44,{from:[-3.48,1.04,3.22],look:[-.63,1.05,.37],fov:44}],
    [107.4,{from:[-.68,1.43,2.88],look:[-1.91,1.26,.78],fov:33}],
    [111.92,{from:[-3.74,2.07,3.02],look:[-1.16,.93,.43],fov:41}],
    [114.03,{from:[-.62,1.37,2.17],look:[-.39,.92,.72],fov:30}],
    [119.76,{from:[.11,1.51,2.78],look:[.55,1.40,.35],fov:32,track:[.23,0,-.18]}],
    [124.43,{from:[-.71,1.43,1.82],look:[.51,1.26,-.22],fov:36}],
    [126.13,{from:[2.24,1.45,2.28],look:[2.82,1.47,-.59],fov:35}],
    [130.62,{from:[2.10,1.74,2.83],look:[.73,.95,.32],fov:40}],
    [133.28,{from:[.37,1.22,2.48],look:[.63,1.19,.39],fov:34}],
    [134.51,{from:[-2.32,1.62,3.52],look:[-.63,.97,.72],fov:43}],
    [136,{from:[-1.76,1.75,2.06],look:[.47,1.03,.37],fov:47,track:[.14,.02,-.06]}],
    [202.27,{from:[2.12,1.36,2.17],look:[1.32,.93,.39],fov:33}],
    [206,{from:[2.29,1.13,2.04],look:[1.37,.95,.31],fov:37}],
  ]
  const index = Math.max(0, shots.findIndex(([end])=>t<end))
  sight(camera,shots[index][1],ease(t,index ? shots[index-1][0] : 97,shots[index][0]))
}

function playRescue(s: ReturnType<typeof terrace>, beat: { t: number; voice: Voices }) {
  const {t,voice}=beat
  const exit=ease(t,132.72,135.42), block=accent(t,[120.1,125.3,129.2])
  const aside=ease(t,106.10,108.70), relief=ease(t,130.3,132.4)
  const attend=ease(t,106.58,110.47), surge=ease(t,125.27,128.52)
  const redAt: Point=[-2.87 + .53*ease(t,99.93,102.42)-.34*aside,0,.76+.54*aside]
  const purpleAt=mix(mix([-3.78,0,.15],[-1.01,0,.79],attend),[-2.25,0,1.01],exit)
  const pinkAt=mix([.19+.45*surge,0,.54-.04*surge],[.11,0,1.03],exit)
  const ganguroAt: Point=[1.13+.20*block+.45*ease(t,126.58,127.6),0,-.34+.45*accent(t,[114.9,118,123.6])]
  act(s.red,{at:redAt,yaw:1.04,t,speed:.7*accent(t,[100,101.4,102.5])+.35*accent(t,[106.1,107.3,108.7]),hand:accent(t,[101.5,102.55,104.0])+.41*voice('red'),gaze:.16*aside,jaw:voice('red')})
  act(s.purple,{at:purpleAt,yaw:1.05-2.44*exit,t,speed:.61*accent(t,[106.58,108.6,110.52])+.52*exit,crouch:.19*accent(t,[111,112.6,114.3]),gaze:.22*exit})
  act(s.pink,{at:pinkAt,yaw:.06-.70*block+.6*surge-1.75*exit,t,speed:.40*accent(t,[132.8,133.7,135.2]),crouch:.22*block,gaze:-.68*accent(t,[111.8,113.38,115.5])+.62*accent(t,[119,120.4,122.4]),jaw:voice('pink')})
  act(s.ganguro,{at:ganguroAt,yaw:-.78-.42*block,t,hand:.52*accent(t,[114.32,117.7,124.4]),crouch:.20*block,jaw:voice('ganguro')})
  const taps=accent(t,[112.97,113.10,113.22])+accent(t,[113.23,113.355,113.49])
  if(t>111.7 && t<114.05) grip(s.purple,[-.65,.91+taps*.011,.425])
  if(t>97 && t<123.9) grip(s.ganguro,[.49 + .19*block,1.32,.67-.16*block])
  if(t>121.22 && t<127.3) grip(s.pink,[.69,.99 + .25*block,.57],0)
  if(t>=127.3 && t<132.6) grip(s.pink,t<131.34 ? [1-.18*surge,1.02,.37] : [1.24,.91,.46])
  if(t>=132.72 && t<134.43) grip(s.pink,[pinkAt[0]-.42,.98,pinkAt[2]+.12],0)
  const wrist=s.ganguro.root.getObjectByName('hand-right') ?? s.ganguro.root.getObjectByName('elbow-right')
  wrist?.getWorldPosition(s.brush.position)
  s.brush.rotation.set(.28,-1.17+.8*block,0)
  s.brush.visible=t<126.68
  s.lever.rotation.z=-.49+1.23*surge
  s.pin.position.x=pinAt[0]-.087*ease(t,131.2,132.1)
  s.lamp.material.color.setHex(t<129.1?0xaf65b2:0xebad5b)
  s.graffino.head.rotation.y=-.19-.53*accent(t,[123.92,124.98,126.36])
  s.graffino.arms[0].shoulder.rotation.x=-.58*voice('graffino')
  paintFace(s.pink, relief>.7)
}

function paintFace(pink: ReturnType<typeof cast>, free: boolean) {
  pink.head?.traverse((node)=>{
    if (/emprise|souillé/.test(node.name)) node.visible=!free
    if (/^(face-eye|eye-pupil|eye-sclera|clash-iris|clash-pupil)/.test(node.name)) node.visible=free
  })
}

function foamInterruption(s: ReturnType<typeof terrace>, t: number) {
  const push=ease(t,200.3,202.42), recoil=accent(t,[202.25,202.6,204.48])
  act(s.ganguro,{at:[1.79+.61*recoil,0,.11+.09*push],yaw:-.97-.46*recoil,t,hand:push,crouch:.26*recoil})
  grip(s.ganguro,[1.44+.51*recoil,.87,.42])
  s.lamp.material.color.setHex(t<204.1?0xad51ab:0xffae54)
  s.pin.position.x=pinAt[0]-.087+.029*push-.029*recoil
  s.lever.rotation.z=.74
  s.brush.visible=false
  for (const [i,p] of s.foam.entries()) {
    const age=t-202.22-i*.012, rise=ease(age,0,.43)
    p.visible=age>0&&age<1.53
    p.position.set(1.37+rise*(.42+.015*i),.43+rise*(.50+i%4*.082),.67+.12*Math.sin(i*2.7))
  }
}

export function prepareReworkRidge(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer) {
  const s=terrace()
  return (t: number,voice: Voices)=>{
    const late=t>=198
    for (const actor of [s.pink,s.red,s.purple]) actor.root.visible=!late
    if(late) foamInterruption(s,t)
    else playRescue(s,{t,voice})
    viewRidge(camera,t)
    renderer.render(s.scene,camera)
  }
}
