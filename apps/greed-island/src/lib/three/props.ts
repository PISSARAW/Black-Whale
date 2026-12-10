import * as THREE from 'three'

export function box(
  dimensions: [number, number, number],
  material: THREE.Material,
  position: [number, number, number],
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...dimensions), material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

const signWood = new THREE.MeshStandardMaterial({ color: '#765139', roughness: 0.96 })
const boardWood = new THREE.MeshStandardMaterial({ color: '#594537', roughness: 0.93 })

type SignFace = {
  label: string
  arrow: '↑' | '↗' | '↘' | '→' | '←'
  width: number
  color?: string
}

export function guideSign({ label, arrow, width, color = '#2c514a' }: SignFace) {
  const root = new THREE.Group()
  const height = width / 4
  root.add(box([0.14, 1.73, 0.18], signWood, [0, 0.77, -0.07]))
  root.add(box([width, height + 0.02, 0.105], boardWood, [0, 1.46, 0]))
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = '#bfa375'
    ctx.lineWidth = 6
    ctx.strokeRect(10, 10, 492, 108)
    ctx.fillStyle = '#f9e4b7'
    ctx.font = 'bold 47px Georgia, serif'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, 29, 68, 362)
    ctx.textAlign = 'center'
    ctx.font = 'bold 64px Georgia, serif'
    ctx.fillText(arrow, 451, 65)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.025, height - 0.02),
    new THREE.MeshBasicMaterial({ map }),
  )
  face.position.set(0, 1.46, 0.056)
  root.add(face)
  return root
}

export function waveMark(material: THREE.Material) {
  const shape = new THREE.Group()
  for (let row = -1; row <= 1; row += 1) {
    const points = Array.from({ length: 11 }, (_, index) => {
      const t = index / 10
      return new THREE.Vector3(t * 0.86 - 0.43, row * 0.21 + Math.sin(t * Math.PI * 2) * 0.077, 0)
    })
    shape.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.029, 6, false),
        material,
      ),
    )
  }
  return shape
}
