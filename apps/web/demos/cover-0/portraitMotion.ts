import * as T from 'three'
import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'
import { SKIN_TIME, wrapInAura } from '@black-whale/scene-kit/tour/humanAuraSkin'
import { fighterAuraHex } from '@black-whale/clash/auraColours'
import { part, sides } from './coverHands'
import { portraitModel, type PortraitIndex, type PortraitModel } from './portraitModel'

function tintIris(iris: T.Mesh) {
  const material = iris.material
  if (Array.isArray(material) || !('color' in material) || !(material.color instanceof T.Color))
    throw new Error('Missing iris colour on ' + iris.name)
  const rest = material.color.clone()
  const mat = new T.MeshBasicMaterial({ color: rest, side: T.DoubleSide })
  iris.material = mat
  return { rest, mat }
}

function trackEyes({ root, cam }: PortraitModel) {
  root.updateMatrixWorld(true)
  cam.updateMatrixWorld()
  const irises: T.Mesh[] = []
  root.traverse((o) => {
    if (o instanceof T.Mesh && (o.name.startsWith('eye-pupil') || o.name === 'Iris')) irises.push(o)
  })
  const markers = irises.filter((iris) => iris.name !== 'Iris')
  if (markers.length !== 2) throw new Error('Iris manquants ' + markers.length)
  const eyes = markers.map(() => new T.Vector3())
  function project() {
    for (const [j, iris] of markers.entries()) {
      const v = iris.getWorldPosition(eyes[j]).project(cam)
      v.set(540 * (1 + v.x), 810 * (1 - v.y), 0)
    }
  }
  project()
  const lids = sides.map((side) => {
    const node = part(root, 'face-eye-' + side)
    return { node, rest: node.scale.y }
  })
  const head = lids[0].node.parent!
  const pupils = irises.map(tintIris)
  const scarlet = new T.Color(0xef3340)
  function expression(blink: number, red: number) {
    for (const { node, rest } of lids) node.scale.y = rest * (1 - 0.94 * blink)
    for (const { rest, mat } of pupils) mat.color.copy(rest).lerp(scarlet, red)
  }
  return { head, eyes, project, expression }
}

function breathing({ root, torso }: PortraitModel, head: T.Object3D, index: PortraitIndex) {
  // The Tour suit panels are siblings of the chest in the resting rig.
  if (index === 0) {
    for (const panel of [...torso.parent!.children]) {
      if (/^(kurapika-(collar|shirt|tie|lapel)|garment-seams)/.test(panel.name)) torso.attach(panel)
    }
  }
  const shoulders = sides.map((side) => root.getObjectByName('shoulder-' + side))
  const parts = [head, torso, ...shoulders]
    .filter((node) => node !== undefined)
    .map((node) => ({
      node,
      y: node.position.y,
      rx: node.rotation.x,
      sx: node.scale.x,
      sz: node.scale.z,
    }))
  return function breathe(t: number) {
    const angle = (t * 2 * Math.PI) / [4.7, 4.05, 3.35][index] + index * 2.15
    const breath = Math.sin(angle) * 0.86 - 0.14 * Math.cos(2 * angle)
    for (const { node, y, rx, sx, sz } of parts) {
      if (node === head) {
        node.position.y = y + 0.009 * Math.sin(angle - 0.22)
        node.rotation.x = rx + 0.018 * Math.sin(angle - 0.38)
      } else {
        node.position.y = y + breath * (node === torso ? 0.011 : 0.015)
        if (node === torso) {
          node.scale.x = sx * (1 + 0.022 * breath)
          node.scale.z = sz * (1 + 0.044 * breath)
        }
      }
    }
  }
}

function portraitAura(root: T.Group, index: PortraitIndex) {
  const shells =
    index === 2 ? [] : wrapInAura(T, root, { colour: fighterAuraHex('kurapika'), level: 'ten' })
  const material = shells[0]?.material
  const opacity = material instanceof T.ShaderMaterial ? material.uniforms.u_opacity : undefined
  const base = opacity?.value
  return function activate(t: number, red: number) {
    SKIN_TIME.value = t
    if (opacity) opacity.value = base * red
    for (const shell of shells) shell.visible = red > 0
  }
}

type Direction = (model: PortraitModel, head: T.Object3D, time: number) => number

export async function createPortrait(r: T.WebGLRenderer, index: PortraitIndex, direct?: Direction) {
  const model = await portraitModel(index)
  const { head, eyes, project, expression } = trackEyes(model)
  const breathe = breathing(model, head, index)
  const activate = portraitAura(model.root, index)
  const identity = ['black-whale', 'greed-island', 'lukso'][index]
  function pose(t: number, red: number) {
    breathe(t)
    const blink = direct
      ? direct(model, head, t)
      : humanBlink(t + (index === 1 ? 0.62 : 0), identity)
    expression(blink, red)
    activate(t, red)
    r.render(model.scene, model.cam)
    project()
    return blink
  }
  return { pose, eyes }
}

export function coverDisplay() {
  const c = document.querySelector('canvas')!.getContext('2d')!
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.setSize(1080, 1620)
  return { c, r }
}

export function playCover(frame: (time: number) => void) {
  Object.assign(window, { renderCover0: frame, done: true })
  frame(0)
  if (new URLSearchParams(location.search).has('render') || 'exportCover' in window) return
  const start = performance.now()
  const play = (now: number) => {
    frame(((now - start) / 1000) % 30)
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
