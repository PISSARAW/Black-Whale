import * as THREE from 'three'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

type Paint = (color: number, opacity: number) => THREE.MeshBasicMaterial
export type CostumeRig = { model: HumanFigure; paint: Paint; profile: HumanProfile }

function recolorLimb(root: THREE.Object3D | undefined, color: number) {
  root?.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshBasicMaterial)) return
    if (node.material.side === THREE.BackSide) return
    const material = node.material.clone()
    material.color.setHex(color)
    node.material = material
  })
}

function addHisokaCollar({ model, paint, profile }: CostumeRig, version: number) {
  const scheme = version === 1 ? [0xe8dbc4, 0x745274] : [0xda5b8d, 0xbf4f7b]
  const [neck, belt] = scheme.map((color) => paint(color, 1))
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.12, 0.114, 20), neck)
  collar.position.y = 1.445
  const waistband = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.206, 0.084, 24), belt)
  waistband.position.y = 0.883
  waistband.scale.z = 0.77
  model.turns.add(collar, waistband)
  for (const suffix of ['left', 'right']) {
    const arm = model.turns.getObjectByName(`shoulder-${suffix}`)
    const elbow = model.turns.getObjectByName(`elbow-${suffix}`)
    const color = version === 1 ? profile.jacket : profile.skin
    recolorLimb(arm?.children[0], color)
    recolorLimb(arm?.children[2], version === 1 ? 0x745274 : 0xb07c45)
    recolorLimb(elbow?.children[0], color)
  }
}

function addHisokaPips({ model, paint }: CostumeRig, version: number) {
  if (version !== 2) return
  const material = paint(0x7d508e, 1)
  const heart = new THREE.Shape()
  heart.moveTo(0, -0.042)
  heart.bezierCurveTo(-0.11, 0.047, -0.025, 0.078, 0, 0.036)
  heart.bezierCurveTo(0.025, 0.078, 0.11, 0.047, 0, -0.042)
  const pip = new THREE.Mesh(new THREE.ShapeGeometry(heart), material)
  pip.position.set(-0.084, 1.22, 0.171)
  pip.rotation.y = -0.25
  const diamond = new THREE.Mesh(new THREE.PlaneGeometry(0.062, 0.062), material)
  diamond.position.set(0.085, 1.225, 0.17)
  diamond.rotation.set(0, 0.24, Math.PI / 4)
  model.turns.add(pip, diamond)
}

export function addHisokaGreedCostume(rig: CostumeRig, version: number) {
  addHisokaCollar(rig, version)
  addHisokaPips(rig, version)
}

export function showShorts({ model, paint, profile }: CostumeRig, socks = true) {
  for (const side of ['left', 'right']) {
    const knee = model.turns.getObjectByName(`knee-${side}`)
    recolorLimb(knee?.children[0], profile.skin)
    if (!socks) continue
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.061, 0.11, 12),
      paint(0xedece8, 1),
    )
    cuff.position.y = -0.39
    knee?.add(cuff)
  }
}

export function paintForearms({ model }: CostumeRig, color: number) {
  for (const side of ['left', 'right']) {
    const elbow = model.turns.getObjectByName(`elbow-${side}`)
    recolorLimb(elbow?.children[0], color)
    recolorLimb(elbow?.getObjectByName('sleeve-cuff'), color)
  }
}

export function addListBraces({ model, paint }: CostumeRig) {
  const material = paint(0x27252d, 1)
  for (const side of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.49, 0.022), material)
    brace.position.set(0.104 * side, 1.11, 0.149)
    brace.rotation.z = -0.095 * side
    model.turns.add(brace)
  }
}

export function exposeArms({ model, profile }: CostumeRig) {
  for (const suffix of ['left', 'right']) {
    const arm = model.turns.getObjectByName(`shoulder-${suffix}`)
    const elbow = model.turns.getObjectByName(`elbow-${suffix}`)
    recolorLimb(arm?.children[0], profile.skin)
    recolorLimb(arm?.children[2], profile.skin)
    recolorLimb(elbow?.children[0], profile.skin)
  }
}

export function addTwinHelmet({ model, paint }: CostumeRig, id: string) {
  const head = model.turns.getObjectByName(`manga-head:${id}`)
  if (!head) return
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    paint(0x2a2a34, 1),
  )
  shell.scale.set(0.195, 0.143, 0.178)
  shell.position.set(0, 0.093, -0.012)
  head.add(shell)
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.029, 12, 8), paint(0xd0d8dd, 1))
    eye.position.set(side * 0.075, 0.165, 0.141)
    eye.scale.set(1.19, 0.73, 0.3)
    const center = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), paint(0x35384b, 1))
    center.position.set(side * 0.075, 0.165, 0.151)
    head.add(eye, center)
  }
}

export function addBarryCap({ model, paint, profile }: CostumeRig) {
  const head = model.turns.getObjectByName('manga-head:barry')
  if (!head) return
  const cap = new THREE.Group()
  cap.rotation.y = Math.PI * 0.33
  cap.rotation.z = -0.16
  const cloth = paint(profile.jacket, 1)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.143, 0.166, 0.077, 18), cloth)
  crown.position.y = 0.188
  crown.scale.z = 0.91
  const brim = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), cloth)
  brim.position.set(0, 0.144, 0.139)
  brim.scale.set(0.102, 0.014, 0.1)
  cap.add(crown, brim)
  head.add(cap)
}
