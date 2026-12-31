import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

function pigeonWing(side: number, coat: string) {
  const wing = atlasKit()
  wing.root.position.set(side * 0.075, 0.243, 0.018)
  wing.ovoid(coat, [0.165, 0.039, 0.078], { at: [side * 0.115, 0, -0.03] })
  wing.ovoid('#4b515d', [0.094, 0.023, 0.057], { at: [side * 0.237, -0.006, -0.071] })
  for (const [index, span] of [0.135, 0.187].entries())
    wing.ovoid('#49515e', [0.024, 0.022, 0.06 - index * 0.006], {
      at: [side * span, 0.028, -0.025 - index * 0.02],
    })
  return wing.root
}

export function townPigeon(index: number) {
  const bird = atlasKit()
  const head = atlasKit()
  const coat = ['#7a8391', '#8995a0', '#6f7587'][index]
  const collar = ['#4e7774', '#537b70', '#686383'][index]
  bird.root.name = 'Pigeon de Limeiro'
  bird.ovoid(coat, [0.1, 0.117, 0.161], { at: [0, 0.222, -0.043] })
  bird.ovoid('#5d626d', [0.068, 0.027, 0.117], { at: [0, 0.177, -0.213] }).rotation.x = 0.17
  head.root.position.set(0, 0.245, 0.062)
  head.ovoid(collar, [0.067, 0.097, 0.076], { at: [0, 0.056, 0.018] })
  head.ovoid('#59616f', [0.058, 0.061, 0.076], { at: [0, 0.119, 0.048] })
  head.ovoid('#605858', [0.018, 0.017, 0.045], { at: [0, 0.108, 0.132], angular: true })
  head.ovoid('#d3ccc2', [0.023, 0.021, 0.022], { at: [0, 0.118, 0.111] })

  const legs = [-1, 1].map((side) => {
    head.ovoid('#b88a55', [0.01, 0.013, 0.014], { at: [side * 0.049, 0.13, 0.085] })
    head.ovoid('#292721', [0.007, 0.008, 0.008], { at: [side * 0.056, 0.13, 0.087] })
    const leg = atlasKit()
    leg.root.position.set(side * 0.038, 0.146, -0.021)
    leg.tube({
      color: '#8e6860',
      top: 0.007,
      bottom: 0.006,
      height: 0.115,
      at: [0, -0.071, 0],
      sides: 5,
    })
    leg.ovoid('#8e6860', [0.026, 0.009, 0.032], { at: [0, -0.133, 0.02] })
    return leg.root
  })
  const wings = [-1, 1].map((side) => pigeonWing(side, coat))
  bird.root.add(head.root, ...legs, ...wings)
  return { root: bird.root, head: head.root, legs, wings }
}
