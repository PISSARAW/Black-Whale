import * as THREE from 'three'

export type Vector = readonly [number, number, number]
export type Form = 'block' | 'gable' | 'crown' | 'taper' | 'hill'
type Piece = { position: Vector; scale: Vector; color: string; rotation: Vector }

type Placement = Omit<Piece, 'rotation'> & { form: Form; rotation?: Vector }
export type Place = (part: Placement) => void

function gable() {
  const section = new THREE.Shape()
  section.moveTo(-0.5, 0)
  section.lineTo(0.5, 0)
  section.lineTo(0, 1)
  section.closePath()
  return new THREE.ExtrudeGeometry(section, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
}

export function makeAntokibaMesh() {
  const model = new THREE.Group()
  model.name = 'Antokiba'
  const pieces: Record<Form, Piece[]> = { block: [], gable: [], crown: [], taper: [], hill: [] }

  function place({ form, position, scale, color, rotation = [0, 0, 0] }: Placement) {
    pieces[form].push({ position, scale, color, rotation })
  }

  function clear() {
    for (const form of Object.keys(pieces) as Form[]) pieces[form].length = 0
  }

  function finish() {
    const geometries = {
      block: new THREE.BoxGeometry(1, 1, 1),
      gable: gable(),
      crown: new THREE.IcosahedronGeometry(0.5, 1),
      taper: new THREE.CylinderGeometry(0.035, 0.5, 1, 4),
      hill: new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    }
    const material = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true })
    const matrix = new THREE.Matrix4()
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    const rotation = new THREE.Quaternion()
    const euler = new THREE.Euler()
    const color = new THREE.Color()

    for (const form of Object.keys(geometries) as Form[]) {
      const mesh = new THREE.InstancedMesh(geometries[form], material, pieces[form].length)
      pieces[form].forEach((piece, index) => {
        position.set(...piece.position)
        scale.set(...piece.scale)
        rotation.setFromEuler(euler.set(...piece.rotation))
        mesh.setMatrixAt(index, matrix.compose(position, rotation, scale))
        mesh.setColorAt(index, color.set(piece.color))
      })
      mesh.computeBoundingBox()
      mesh.computeBoundingSphere()
      mesh.castShadow = true
      mesh.receiveShadow = true
      model.add(mesh)
    }

    return model
  }

  return { model, place, clear, finish }
}
