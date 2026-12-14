import { ConeGeometry, Vector3 } from 'three'
import { atlasKit } from './atlasKit'

function quills(tint: string) {
  const coat = atlasKit()
  coat.ovoid(tint, [0.151, 0.128, 0.202], { at: [0, 0.012, -0.035] })
  const up = new Vector3(0, 1, 0)
  for (const [row, length] of [-0.148, -0.093, -0.035, 0.022, 0.07].entries()) {
    const radius = 1 - Math.abs(length + 0.035) * 2.6
    for (let column = 0; column < 8; column++) {
      const bearing = -0.34 + (column + (row % 2) * 0.4) * 0.53
      const x = Math.cos(bearing) * radius
      const y = Math.sin(bearing) * radius
      const spine = coat.mesh(
        'spine',
        () => new ConeGeometry(0.026, 0.094, 4),
        {
          color: (row + column) % 3 === 0 ? '#a58a69' : '#695849',
          at: [x * 0.152, y * 0.134 + 0.022, length],
        },
      )
      spine.quaternion.setFromUnitVectors(up, new Vector3(x, y, -0.38).normalize())
    }
  }
  return coat.root
}

export function woodlandHedgehog(index: number) {
  const animal = atlasKit()
  const muzzle = atlasKit()
  const tint = index ? '#8a735e' : '#76604e'
  const coat = quills(tint)
  animal.root.name = 'Hérisson du village'
  coat.position.set(0, 0.153, 0)
  muzzle.root.position.set(0, 0.109, 0.1)
  muzzle.ovoid('#ac9377', [0.095, 0.079, 0.114], { at: [0, 0.014, 0.027] })
  muzzle.ovoid('#bea78b', [0.063, 0.042, 0.091], { at: [0, -0.013, 0.102], angular: true })
  muzzle.ovoid('#44352c', [0.028, 0.023, 0.028], { at: [0, 0.005, 0.174] })
  const feet = [-1, 1].flatMap((side) => {
    muzzle.ovoid('#9b826b', [0.026, 0.044, 0.019], { at: [side * 0.074, 0.066, -0.014] })
    muzzle.ovoid('#362d28', [0.011, 0.015, 0.016], { at: [side * 0.077, 0.035, 0.071] })
    return [-0.105, 0.068].map((z) =>
      animal.ovoid('#8c7561', [0.036, 0.033, 0.054], { at: [side * 0.089, 0.033, z] }),
    )
  })
  animal.root.add(coat, muzzle.root)
  return { root: animal.root, coat, head: muzzle.root, feet }
}
