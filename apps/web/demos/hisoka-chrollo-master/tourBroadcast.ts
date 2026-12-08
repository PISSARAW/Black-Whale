import * as T from 'three'
import { box, corridor, interior, type Build } from './tourArchitecture'
import { visitor } from './tourGallery'
import { besideArenaStair, makeSet } from './set'
import type { Point } from './types'

export type BroadcastFrame = { picture: string; caption: string }

export function makeBroadcast(archive = false, members = false) {
  const panel = document.createElement('canvas')
  panel.width = 640
  panel.height = 360
  const context = panel.getContext('2d')!
  const texture = new T.CanvasTexture(panel)
  texture.colorSpace = T.SRGBColorSpace
  let pictures: { image: HTMLImageElement; caption: string }[] = []

  async function load(frames: BroadcastFrame[]) {
    pictures = await Promise.all(frames.map(async ({ picture, caption }) => {
      const image = new Image()
      image.src = picture
      await image.decode()
      return { image, caption }
    }))
  }

  function frame(t: number) {
    const value = pictures[Math.round(t * (pictures.length - 1))]
    context.fillStyle = '#222227'
    context.fillRect(0, 0, 640, 360)
    if (!value) {
      texture.needsUpdate = true
      return ''
    }
    const { image } = value
    const bars = Math.round(image.height * .058)
    context.drawImage(image, 0, bars, image.width, image.height - bars * 2, 0, 0, 640, 360)
    if (archive) {
      context.fillStyle = 'rgba(23,22,25,.92)'
      context.fillRect(0,0,640,35)
      context.fillRect(0,324,640,36)
      context.font = '600 19px Arial'
      context.fillStyle = '#ece6db'
      context.fillText('HEAVENS ARENA  /  ARCHIVE',18,24)
      context.fillRect(31,341,574,2)
      context.fillStyle = '#bcb1c4'
      context.fillRect(31,337,333+t*116,7)
    } else if (members) {
      context.fillStyle = 'rgba(27,25,30,.82)'
      context.fillRect(7,7,177,28)
      context.font = '600 19px Arial'
      context.fillStyle = '#eee8e0'
      context.fillText('ACCÈS MEMBRES',16,27)
    }
    texture.needsUpdate = true
    return value.caption
  }
  return { texture, load, frame }
}

export function panel(set: Build, t: T.Texture, options: { at: Point; width: number; frame: boolean }) {
  const { at, width, frame } = options
  const [x, y, z] = at
  const height = width * 9 / 16
  if (frame) box(set, [width+.11,height+.11,.12], [x,y,z-.067], 0x29272b)
  const screen = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map:t }))
  screen.position.set(...at)
  set.root.add(screen)
  if (frame) box(set, [.035,.021,.015], [x+width*.46,y-height*.526,z-.002], 0x909a90)
}

function viewer(set: Build, options: Parameters<typeof visitor>[1]) {
  const actor = visitor(set, options)
  const i = options.variant ?? 0
  set.move.push(t => {
    actor.rig.head.rotation.y = Math.sin(t*2.7+i)*.078
    actor.rig.head.rotation.x = -.07+Math.sin(t*1.9+i)*.055
    actor.rig.torso.rotation.x = Math.sin(t*1.8+i)*.026
  })
  return actor
}

export function streetBroadcast(set: Build, texture: T.Texture, anonymous = true) {
  box(set,[23,.13,12],[0,-.077,.08],0x383639)
  for(let n=-5;n<=5;n++) box(set,[.013,.003,8],[n*1.41,-.009,.8],0x252427)
  box(set,[23,.19,.28],[0,.01,-5.30],0x474549)
  panel(set, texture, { at:[2.64,2.62,-1.54], width:3.18, frame:true })
  for (const x of [1.26,4.02]) box(set,[.15,2.58,.22],[x,1.29,-1.68],0x27282b)
  if (!anonymous) return
  viewer(set, { at:[1.02,0,1.09], turn:2.59, variant:3 })
  viewer(set, { at:[2.10,0,.66], turn:2.94, variant:1, woman:true })
  viewer(set, { at:[3.34,0,.39], turn:3.48, variant:2 })
}

function livingRoom(set: Build, tint: { wall:number; couch:number; sofaX:number }) {
  const { sofaX } = tint
  box(set,[7.8,.12,7.6],[0,-.071,-1.0],0x4d4848)
  for(let i=0;i<12;i++) box(set,[.007,.003,7.55],[-3.4+i*.62,-.008,-1.0],0x3c393b)
  box(set,[7.8,3.8,.14],[0,1.88,-4.12],tint.wall)
  box(set,[.14,3.8,7.65],[-3.84,1.88,-1.0],0x3e3a3b)
  box(set,[.14,3.8,7.65],[3.84,1.88,-1.0],0x454145)
  box(set,[7.8,.13,.048],[0,.065,-4.034],0x4a4647)
  box(set,[3.2,.045,2.36],[.05,.012,-.19],0x6a6265)
  box(set,[2.42,.23,.96],[sofaX,.23,.63],tint.couch)
  box(set,[2.42,.51,.23],[sofaX,.54,.99],tint.couch)
  for(const d of [-1.17,1.17]) box(set,[.23,.33,.79],[sofaX+d,.44,.60],tint.couch)
  for(const d of [-.56,.56]) box(set,[1.09,.127,.64],[sofaX+d,.382,.51],0x59535a)
  for(const d of [-.90,.90]) for(const z of [.32,.94]) box(set,[.075,.13,.075],[sofaX+d,.065,z],0x333139)
  box(set,[2.0,.48,.43],[.06,.27,-3.39],0x3c393d)
  box(set,[1.16,.059,.67],[sofaX,.37,-.63],0x5b5352)
  for(const d of [-.49,.49]) box(set,[.06,.337,.50],[sofaX+d,.173,-.64],0x433e41)
  box(set,[.10,.10,.10],[sofaX-.27,.45,-.66],0xa7a0a1)
  box(set,[.16,.035,.086],[sofaX+.38,.42,-.57],0x2d2b30)
}

function windowAndLamp(set: Build, lampX: number) {
  box(set,[1.47,1.76,.08],[2.43,1.84,-4.015],0x3b4149)
  box(set,[1.28,1.59,.07],[2.43,1.85,-3.971],0x555960)
  for(const x of [1.73,2.43,3.12]) box(set,[.039,1.73,.029],[x,1.84,-3.923],0x7d777a)
  box(set,[1.42,.048,.03],[2.43,2.08,-3.922],0x7b7679)
  for(let n=0;n<6;n++) {
    const x=1.89+n*.20
    const h=.31+(n%3)*.10
    box(set,[.16,h,.045],[x,1.09+h/2,-3.92],n%2?0x474853:0x34363e)
    box(set,[.041,.039,.004],[x,1.2+n%3*.065,-3.895],0x8c8580)
  }
  box(set,[.044,1.35,.044],[lampX,.67,-2.36],0x525058)
  box(set,[.34,.04,.32],[lampX,.03,-2.36],0x4b484c)
  const head = new T.Mesh(new T.CylinderGeometry(.131,.23,.27,20),new T.MeshBasicMaterial({color:0xb1a5a0}))
  head.position.set(lampX,1.45,-2.36)
  set.root.add(head)
}

export function homeBroadcast(set: Build, texture: T.Texture, variant: number) {
  const side = variant === 1 ? 1 : -1
  livingRoom(set, variant===1 ? { wall:0x6c6566,couch:0x515254,sofaX:-.94 }
    : { wall:0x55525b,couch:0x514b53,sofaX:.94 })
  windowAndLamp(set, variant === 1 ? -2.25 : 3.18)
  panel(set,texture,{ at:[.07,1.10,-3.13],width:1.88,frame:true })
  box(set,[.58,.068,.25],[.07,.541,-3.30],0x343135)
  viewer(set,{ at:[1.05*side,0,-.70],turn:Math.PI+.41*side,variant:variant+2,woman:variant===2 })
}

export function hallBroadcast(set: Build, texture: T.Texture, anonymous = true) {
  interior(set,8)
  box(set,[3.78,3.03,.22],[1.54,1.51,-3.50],0x515156)
  box(set,[1.88,.74,.36],[-2.40,.37,-3.8],0x626264)
  box(set,[1.88,.094,.46],[-2.40,.768,-3.8],0x747476)
  panel(set,texture,{ at:[.61,1.78,-3.28],width:2.40,frame:true })
  if (!anonymous) return
  viewer(set,{at:[-.71,0,-.29],turn:2.74,variant:3})
  viewer(set,{at:[1.78,0,-1.18],turn:3.48,variant:2})
}

export function ringGallery(set: Build, chapter: number) {
  set.root.add(makeSet(chapter, besideArenaStair).root)
}

export function arenaWitnesses(set: Build) {
  const positions = [-2.30,-1.38,-.46,.46,1.38,2.30]
  const deck = makeSet(352, position => besideArenaStair(position) ||
    (position.tier === 4 && Math.abs(position.x) < 3.04 && position.z < 0))
  set.root.add(deck.root)
  for(const [i,x] of positions.entries()) {
    const z = -Math.sqrt(12.66**2 - x**2)
    viewer(set,{ at:[x,3.72,z],turn:Math.atan2(-x,-z),variant:i,woman:i===2||i===5 })
  }
}

export function hallwayWitnesses(set: Build) {
  corridor(set,'passage')
  viewer(set,{ at:[-1.03,0,-1.76],turn:3.0,variant:1 })
  viewer(set,{ at:[-2.03,0,-2.61],turn:3.19,variant:4,woman:true })
}
