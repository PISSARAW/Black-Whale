import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function rockLizard(index: number) {
  const animal = atlasKit()
  const head = atlasKit()
  const tail = atlasKit()
  const tip = atlasKit()
  const coat = index ? '#8a7753' : '#687449'
  animal.root.name = 'Lézard des rochers'
  animal.ovoid(coat, [0.081, 0.048, 0.163], { at: [0, 0.094, 0] })
  animal.ovoid('#b3ab78', [0.066, 0.029, 0.126], { at: [0, 0.068, 0.035] })
  head.root.position.set(0, 0.094, 0.108)
  head.ovoid(coat, [0.068, 0.046, 0.103], { at: [0, 0.021, 0.066], angular: true })
  head.ovoid('#a58b5d', [0.042, 0.016, 0.064], { at: [0, 0.002, 0.102] })
  tail.root.position.set(0, 0.092, -0.132)
  tail.ovoid(coat, [0.052, 0.03, 0.161], { at: [0, -0.01, -0.11] })
  tip.root.position.set(0, -0.012, -0.215)
  tip.ovoid('#706b47', [0.027, 0.017, 0.139], { at: [0, -0.009, -0.092] })
  tail.root.add(tip.root)

  const legs = [-1, 1].flatMap((side) => {
    head.ovoid('#d6b471', [0.01, 0.013, 0.015], { at: [side * 0.053, 0.039, 0.084] })
    head.ovoid('#393a26', [0.006, 0.008, 0.008], { at: [side * 0.06, 0.041, 0.089] })
    return [-0.105, 0.073].map((z) => {
      const leg = atlasKit()
      leg.root.position.set(side * 0.05, 0.075, z)
      leg.ovoid(coat, [0.067, 0.021, 0.026], { at: [side * 0.042, -0.015, 0] }).rotation.z =
        side * -0.35
      leg.ovoid('#97895e', [0.04, 0.012, 0.047], { at: [side * 0.102, -0.059, 0.021] })
      animal.root.add(leg.root)
      return leg.root
    })
  })
  animal.root.add(head.root, tail.root)
  return { root: animal.root, head: head.root, tail: tail.root, tip: tip.root, legs }
}
