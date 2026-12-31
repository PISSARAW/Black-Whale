import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function vergeFox(index: number) {
  const fox = atlasKit()
  const rust = index === 0 ? '#b7653a' : '#985a3e'
  const cream = '#ddc6a9'
  fox.root.name = 'Renard de Bunzen'
  fox.ovoid(rust, [0.128, 0.153, 0.31], { at: [0, 0.34, -0.035] })
  fox.ovoid(cream, [0.097, 0.125, 0.174], { at: [0, 0.311, 0.106] })
  const neck = atlasKit()
  neck.root.position.set(0, 0.386, 0.205)
  neck.ovoid(rust, [0.101, 0.109, 0.126], { at: [0, 0.055, 0.04], angular: true })
  neck.ovoid(cream, [0.073, 0.047, 0.105], { at: [0, 0.023, 0.137], angular: true })
  neck.ovoid('#2d2424', [0.029, 0.026, 0.032], { at: [0, 0.048, 0.21] })
  const ears = [-1, 1].map((side) => {
    const ear = neck.gable('#8b4935', [0.093, 0.13, 0.035], [side * 0.064, 0.117, 0.001])
    ear.rotation.z = side * -0.18
    const inner = neck.gable('#c19179', [0.047, 0.076, 0.008], [0, 0, 0])
    ear.add(inner)
    inner.position.set(0, 0.021, 0.02)
    neck.ovoid('#362724', [0.014, 0.017, 0.018], { at: [side * 0.079, 0.078, 0.112] })
    return ear
  })
  const tail = atlasKit()
  tail.root.position.set(0, 0.346, -0.287)
  tail.ovoid(rust, [0.092, 0.084, 0.226], { at: [0, 0.013, -0.205] })
  tail.ovoid(cream, [0.068, 0.065, 0.123], { at: [0, 0.014, -0.359] })
  fox.root.add(neck.root, tail.root)

  const legs = [-1, 1].flatMap((side) =>
    [-0.229, 0.144].map((z) => {
      const leg = atlasKit()
      leg.root.position.set(side * 0.084, 0.311, z)
      leg.ovoid(rust, [0.044, 0.113, 0.048], { at: [0, -0.071, 0] })
      leg.tube({
        color: '#544035',
        top: 0.031,
        bottom: 0.023,
        height: 0.194,
        at: [0, -0.192, 0.01],
        sides: 6,
      })
      leg.ovoid('#4b382e', [0.029, 0.018, 0.044], { at: [0, -0.291, 0.027] })
      fox.root.add(leg.root)
      return leg.root
    }),
  )
  return { root: fox.root, neck: neck.root, tail: tail.root, ears, legs }
}
