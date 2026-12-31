import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function prairiePheasant(index: number) {
  const bird = atlasKit()
  const neck = atlasKit()
  const plumage = index === 0 ? '#945d35' : '#aa8c66'
  const wingFeathers = index === 0 ? '#6d4e39' : '#716049'
  const face = index === 0 ? '#314d3c' : '#836e53'
  bird.root.name = 'Faisan de Shiso'
  bird.ovoid(plumage, [0.122, 0.115, 0.206], { at: [0, 0.29, -0.02] })
  bird.ovoid('#5d4834', [0.053, 0.032, 0.245], { at: [0, 0.27, -0.293] }).rotation.x = 0.09
  bird.ovoid('#816541', [0.029, 0.023, 0.265], { at: [0, 0.28, -0.33] }).rotation.x = 0.09
  neck.root.position.set(0, 0.31, 0.109)
  neck.ovoid(face, [0.053, 0.097, 0.05], { at: [0, 0.059, 0.008] }).rotation.x = 0.28
  neck.ovoid(index === 0 ? '#ded4be' : face, [0.056, 0.02, 0.049], { at: [0, 0.058, 0.006] })
  neck.ovoid(face, [0.054, 0.049, 0.069], { at: [0, 0.139, 0.034] })
  neck.ovoid('#baa171', [0.025, 0.019, 0.047], { at: [0, 0.127, 0.102], angular: true })
  bird.root.add(neck.root)

  const wings = [-1, 1].map((side) => {
    if (index === 0)
      neck.ovoid('#ac4a3e', [0.014, 0.029, 0.039], { at: [side * 0.045, 0.142, 0.049] })
    neck.ovoid('#252320', [0.011, 0.012, 0.012], { at: [side * 0.053, 0.145, 0.064] })
    const wing = atlasKit()
    wing.root.position.set(side * 0.082, 0.318, 0.019)
    wing.ovoid(wingFeathers, [0.19, 0.041, 0.106], { at: [side * 0.13, 0, -0.066] })
    for (let feather = 0; feather < 4; feather++)
      wing.ovoid('#ac8e68', [0.105, 0.018, 0.036], {
        at: [side * (0.13 + feather * 0.039), 0.016, -0.112 + feather * 0.014],
      })
    bird.root.add(wing.root)
    return wing.root
  })

  const legs = [-1, 1].map((side) => {
    const leg = atlasKit()
    leg.root.position.set(side * 0.046, 0.225, -0.02)
    leg.tube({
      color: '#8e7757',
      top: 0.013,
      bottom: 0.009,
      height: 0.197,
      at: [0, -0.098, 0],
      sides: 5,
    })
    leg.ovoid('#8e7757', [0.034, 0.011, 0.047], { at: [0, -0.207, 0.022] })
    bird.root.add(leg.root)
    return leg.root
  })
  return { root: bird.root, neck: neck.root, wings, legs }
}
