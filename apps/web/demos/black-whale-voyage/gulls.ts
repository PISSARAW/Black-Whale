import * as THREE from 'three'

const feathers = new THREE.MeshBasicMaterial({ color: 0xc3c6c1, side: THREE.DoubleSide })
const wingShape = new THREE.Shape()
wingShape.moveTo(0, 0)
wingShape.quadraticCurveTo(0.12, -0.46, 0.72, -0.14)
wingShape.lineTo(1, 0.05)
wingShape.quadraticCurveTo(0.57, 0.025, 0.32, 0.19)
wingShape.lineTo(0, 0.13)
const wing = new THREE.ShapeGeometry(wingShape, 5).rotateX(-Math.PI / 2)

export function voyageGull() {
  const root = new THREE.Group()
  const left = new THREE.Mesh(wing, feathers)
  const right = new THREE.Mesh(wing, feathers)
  left.scale.x = -1
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), feathers)
  body.scale.set(0.55, 0.57, 2.45)
  root.add(left, right, body)
  return { root, left, right }
}

export function gulls() {
  const flock = new THREE.Group()
  const members = Array.from({ length: 7 }, (_, index) => {
    const member = voyageGull()
    member.root.scale.setScalar(0.68 + 0.07 * (index % 3))
    flock.add(member.root)
    return member
  })

  function fly(angle: number) {
    members.forEach(({ root, left, right }, index) => {
      const turn = angle + index * 0.152
      const far = index > 2
      const centreX = far ? 20 : -61
      const centreZ = far ? -52 : 35
      root.position.set(
        centreX + 16 * Math.cos(turn) + (index % 3) * 2.6,
        (far ? 32 : 14) + 2.6 * Math.sin(turn + 0.7) + (index % 3) * 1.1,
        centreZ + 10 * Math.sin(turn) + index * 1.9,
      )
      root.rotation.set(
        0.04 * Math.sin(turn),
        Math.atan2(-16 * Math.sin(turn), 10 * Math.cos(turn)),
        -0.18,
      )
      const beat = 0.22 + 0.44 * Math.sin(12 * angle + index * 2) * (0.5 + 0.5 * Math.cos(turn))
      left.rotation.z = -beat
      right.rotation.z = beat
    })
  }
  return { flock, fly }
}
