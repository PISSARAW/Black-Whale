import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { mangaLikeness } from '@black-whale/scene-kit/tour/mangaLikeness'
import { glow, seen, mesh } from './mangaCast.fixtures'

describe('manga cast shared by the visit and Fighting', () => {
  it('draws Vergei with a high forehead, groomed dark hair, gaunt cheekbones and black suit', () => {
    const appearance = seen('vergei')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'vergei',
      build: 'slim',
      height: 1.02,
      shoulders: 0.98,
      face: 'narrow',
      hairStyle: 'short',
      clothing: 'suit',
      expression: 'severe',
      hair: 0x29282b,
    })
    expect(look).toMatchObject({
      eyes: 'almond',
      cheek: 0.13,
      jaw: 0.07,
      chin: 0.24,
      nose: 1.45,
    })
    expect(model.root.getObjectByName('vergei-prominent-cheekbone-lines')).toBeTruthy()
    expect(model.root.getObjectByName('vergei-groomed-short-hairline')).toBeTruthy()
    expect(model.root.getObjectByName('vergei-combed-hair-lines')).toBeTruthy()
    expect(model.root.getObjectByName('manga-tie')).toBeTruthy()
    expect(model.root.getObjectByName('vergei-sharp-lapel-seam--1')).toBeTruthy()
    expect(model.root.getObjectByName('vergei-sharp-lapel-seam-1')).toBeTruthy()
  })

  it('draws Babimyna with a fair curly fade, left earpiece and Kakin field uniform', () => {
    const appearance = seen('babimyna')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'babimyna',
      build: 'average',
      height: 1.03,
      shoulders: 1.04,
      face: 'narrow',
      hairStyle: 'military',
      clothing: 'uniform',
      expression: 'severe',
      hair: 0xd7c28f,
    })
    expect(look).toMatchObject({ eyes: 'almond', jaw: 0.095, nose: 1.35, brow: 1.15 })
    expect(model.root.getObjectByName('babimyna-fair-curly-fade-top')).toBeTruthy()
    expect(model.root.getObjectByName('babimyna-faded-hair-sides')).toBeTruthy()
    expect(model.root.getObjectByName('babimyna-left-earpiece')).toBeTruthy()
    expect(model.root.getObjectByName('babimyna-uniform-zipper')).toBeTruthy()
    expect(model.root.getObjectByName('babimyna-padded-jacket-seams')).toBeTruthy()
    expect(model.root.getObjectByName('babimyna-standing-collar')).toBeTruthy()
    const boots: THREE.Object3D[] = []
    model.root.traverse((node) => {
      if (node.name === 'babimyna-combat-boot-shaft') boots.push(node)
    })
    expect(boots).toHaveLength(2)
  })

  it('draws Balsamilco bald and stocky with a left facial scar and Benjamin soldier gear', () => {
    const appearance = seen('balsamilco-might')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'balsamilco-might',
      build: 'broad',
      height: 0.98,
      shoulders: 1.18,
      face: 'square',
      hairStyle: 'shaved',
      clothing: 'uniform',
      expression: 'severe',
      skin: 0x76503e,
    })
    expect(look).toMatchObject({ eyes: 'heavy', cheek: 0.185, jaw: 0.155, nose: 1.65 })
    expect(model.root.getObjectByName('balsamilco-left-temple-scar')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-forehead-and-eye-folds')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-might-puffer-zipper')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-might-puffer-seams')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-might-puffer-collar')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-tactical-pocket')).toBeTruthy()
    expect(model.root.getObjectByName('balsamilco-combat-boot')).toBeTruthy()
  })

  it('draws Longhi with a centre-parted fair ponytail, gaunt cheeks and a royal bodyguard suit', () => {
    const appearance = seen('longhi')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'longhi',
      build: 'slim',
      height: 1.02,
      shoulders: 0.96,
      face: 'narrow',
      hairStyle: 'ponytail',
      clothing: 'suit',
      expression: 'severe',
    })
    expect(look).toMatchObject({
      eyes: 'narrow',
      cheek: 0.135,
      jaw: 0.072,
      chin: 0.235,
      nose: 1.35,
      hair: 'tied-part',
    })
    expect(model.root.getObjectByName('longhi-gaunt-cheek-lines')).toBeTruthy()
    expect(model.root.getObjectByName('longhi-centre-part-hair-flow')).toBeTruthy()
    expect(model.root.getObjectByName('longhi-ponytail-tie')).toBeTruthy()
    expect(model.root.getObjectByName('manga-tie')).toBeTruthy()
    expect(model.root.getObjectByName('longhi-shoulder-seam--1')).toBeTruthy()
    expect(model.root.getObjectByName('longhi-shoulder-seam-1')).toBeTruthy()
    expect(model.root.getObjectByName('longhi-tie-bar')).toBeTruthy()
  })

  it('draws Kurton with short spikes, heavy angular brows and a royal bodyguard suit', () => {
    const appearance = seen('kurton')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'kurton',
      build: 'average',
      height: 1.01,
      shoulders: 1.04,
      face: 'narrow',
      hairStyle: 'military',
      clothing: 'suit',
      expression: 'neutral',
    })
    expect(look).toMatchObject({ eyes: 'narrow', nose: 1.65, brow: 1.6 })
    expect(model.root.getObjectByName('kurton-thick-brows-and-long-nose')).toBeTruthy()
    expect(model.root.getObjectByName('kurton-short-spiky-hair')).toBeTruthy()
    expect(model.root.getObjectByName('manga-layered-hair')).toBeTruthy()
    expect(model.root.getObjectByName('manga-tie')).toBeTruthy()
    expect(model.root.getObjectByName('kurton-hunter-badge')).toBeTruthy()
  })

  it('draws Momoze with black eyes, elaborate fair ponytail, ringlets and royal banquet dress', () => {
    const appearance = seen('prince-momoze')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'prince-momoze',
      build: 'slim',
      height: 0.88,
      shoulders: 0.9,
      face: 'round',
      hairStyle: 'bun',
      clothing: 'gown',
      expression: 'neutral',
      signatures: ['tiara'],
    })
    expect(look).toMatchObject({ eyes: 'doll' })
    expect(model.root.getObjectByName('momoze-voluminous-ponytail')).toBeTruthy()
    expect(model.root.getObjectByName('momoze-front-ringlets')).toBeTruthy()
    expect(model.root.getObjectByName('momoze-lustrous-hair-shine')).toBeTruthy()
    expect(model.root.getObjectByName('momoze-dark-blouse')).toBeTruthy()
    expect(model.root.getObjectByName('momoze-juliet-sleeve')).toBeTruthy()
    expect(model.root.getObjectByName('momoze-refined-necklace')).toBeTruthy()
    expect(model.root.getObjectByName('signature-tiara')).toBeTruthy()
    expect(model.root.getObjectByName('court-gown')).toBeTruthy()
  })

  it('draws Tang Zhao Li from her finalized portrait with dark skin, large eyes and blonde curls', () => {
    const appearance = seen('tang-zhao-li-hui-guo-rou')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'tang-zhao-li-hui-guo-rou',
      build: 'slim',
      height: 0.98,
      face: 'narrow',
      hairStyle: 'curly',
      clothing: 'gown',
      expression: 'neutral',
      skin: 0x7a4c38,
      hair: 0xe2c879,
    })
    expect(look).toMatchObject({ eyes: 'doll', nose: 0.8, brow: 0.7 })
    expect(model.root.getObjectByName('tang-zhao-li-thin-nose')).toBeTruthy()
    expect(model.root.getObjectByName('tang-zhao-li-blonde-curl-highlights')).toBeTruthy()
    expect(model.root.getObjectByName('court-gown')).toBeTruthy()
  })

  it('draws Duazul with fair side waves, a gentle face and formal high-collared dress', () => {
    const appearance = seen('duazul-hui-guo-rou')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'duazul-hui-guo-rou',
      build: 'average',
      height: 1,
      face: 'narrow',
      hairStyle: 'bun',
      clothing: 'gown',
      expression: 'neutral',
    })
    expect(look).toMatchObject({ eyes: 'almond', hair: 'loose-bun', brow: 0.75 })
    expect(model.root.getObjectByName('duazul-fair-wavy-updo')).toBeTruthy()
    expect(model.root.getObjectByName('duazul-swept-forehead')).toBeTruthy()
    expect(model.root.getObjectByName('duazul-wave-highlights')).toBeTruthy()
    expect(model.root.getObjectByName('duazul-standing-collar')).toBeTruthy()
    expect(model.root.getObjectByName('duazul-collar-seam')).toBeTruthy()
    expect(model.root.getObjectByName('court-gown')).toBeTruthy()
  })

  it('draws Unma from her finalized portrait with a combed blonde bob, flat nose and frilly dress', () => {
    const appearance = seen('unma-hui-guo-rou')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'unma-hui-guo-rou',
      build: 'broad',
      height: 1.01,
      shoulders: 1.08,
      face: 'square',
      hairStyle: 'bob',
      clothing: 'gown',
      expression: 'neutral',
    })
    expect(look).toMatchObject({ eyes: 'almond', hair: 'catalogue' })
    expect(model.root.getObjectByName('unma-wide-flat-nose')).toBeTruthy()
    expect(model.root.getObjectByName('unma-swept-forehead')).toBeTruthy()
    expect(model.root.getObjectByName('unma-combed-back-hair-lines')).toBeTruthy()
    expect(model.root.getObjectByName('unma-layered-neck-ruffles')).toBeTruthy()
    expect(model.root.getObjectByName('unma-frill-cuff')).toBeTruthy()
    expect(model.root.getObjectByName('court-gown')).toBeTruthy()
  })

  it('draws Nasubi as an obese jeweled king with narrow eyes, curled facial hair and a topknot', () => {
    const appearance = seen('nasubi-hui-guo-rou')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'nasubi-hui-guo-rou',
      build: 'broad',
      height: 1.02,
      shoulders: 1.22,
      face: 'round',
      hairStyle: 'chonmage',
      clothing: 'kakin-robe',
      signatures: ['crown'],
    })
    expect(look).toMatchObject({ eyes: 'narrow', brow: 1.4 })
    expect(model.root.getObjectByName('nasubi-topknot')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-curled-brows-lashes-moustache')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-cheek-curls')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-pectoral-feathers')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-necklace-jewel')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-coat-gem')).toBeTruthy()
    expect(model.root.getObjectByName('nasubi-baggy-trouser')).toBeTruthy()
    expect(model.root.getObjectByName('signature-crown')).toBeTruthy()
    expect(model.root.getObjectByName('kakin-double-chin')).toBeTruthy()
  })

  it('draws Borksen from the supplied manga reference', () => {
    const appearance = seen('borksen')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'borksen',
      hairStyle: 'bob',
      clothing: 'uniform',
    })
    expect(look).toMatchObject({ eyes: 'doll', hair: 'borksen-flip' })
    expect(mesh(model.root, 'borksen-uniform-zipper')).toBeTruthy()
    expect(mesh(model.root, 'borksen-standing-collar')).toBeTruthy()
    const hair = model.root.getObjectByName('manga-layered-hair')!.children[1] as THREE.Mesh
    hair.geometry.computeBoundingBox()
    expect(hair.geometry.boundingBox!.min.y).toBeLessThan(-0.1)
    expect(hair.geometry.boundingBox!.max.x).toBeGreaterThan(0.19)
  })

  it('draws Kaiser from the supplied Justice Bureau references', () => {
    const appearance = seen('kaiser')
    const profile = humanProfile(appearance)
    const look = mangaLikeness(profile)
    const model = buildHumanFigure({ THREE, glow, seen: appearance })
    expect(profile).toMatchObject({
      likeness: 'kaiser',
      build: 'average',
      height: 1.05,
      hairStyle: 'slicked-back',
      clothing: 'suit',
      expression: 'neutral',
      signatures: ['glasses-rectangular'],
    })
    expect(look).toMatchObject({ eyes: 'narrow', hair: 'luini-slick' })
    expect(model.root.getObjectByName('manga-tie')).toBeTruthy()
    const glasses: THREE.Object3D[] = []
    const brows: THREE.Object3D[] = []
    model.root.traverse((node) => {
      if (node.name === 'signature-glasses-rectangular') glasses.push(node)
      if (node.name.startsWith('kaiser-arched-brow-')) brows.push(node)
    })
    expect(glasses).toHaveLength(2)
    expect(brows).toHaveLength(4)
    expect(model.root.getObjectByName('kaiser-combed-hair-lines')).toBeTruthy()
  })
})
