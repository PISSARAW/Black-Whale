type Fixture = { x: number; z: number; width: number; depth: number; height: number }

export const caveau = {
  entry: '34',
  width: 5.3,
  depth: 5.9,
  ceiling: 3.18,
  doorway: 1.55,
  bar: { x: -1.88, z: 1.22, width: 1.04, depth: 2.45, height: 1.15 },
  bench: { x: -1.08, z: -2.37, width: 2.45, depth: 0.62, height: 1.07 },
  benchReturn: { x: -2.09, z: -1.54, width: 0.55, depth: 1.62, height: 1.07 },
  table: { x: -1.04, z: -1.23, width: 1.29, depth: 1.02, height: 0.82 },
  counter: { x: 1.99, z: -1.84, width: 0.65, depth: 1.61, height: 1.01 },
}

export const spellShop = {
  entry: '50',
  width: 5.48,
  depth: 6.78,
  ceiling: 3.46,
  doorway: 1.78,
  interiorWidthScale: 0.78,
  shelfX: 2.12,
  shelfDepths: [-0.6, 1.49],
  counterZ: -2.06,
}

function spellShopFixtures(): Fixture[] {
  const scale = spellShop.interiorWidthScale
  const shelves = [-1, 1].flatMap((side) =>
    spellShop.shelfDepths.map((z) => ({
      x: side * spellShop.shelfX * scale,
      z,
      width: 1.33 * scale,
      depth: 2.05,
      height: 1.94,
    })),
  )
  return [...shelves, { x: 0, z: spellShop.counterZ, width: 2.94 * scale, depth: 0.97, height: 1 }]
}

const fixturesByEntry: Partial<Record<string, Fixture[]>> = {
  [caveau.entry]: [caveau.bar, caveau.bench, caveau.benchReturn, caveau.table, caveau.counter],
  [spellShop.entry]: spellShopFixtures(),
}

export const shopFixtures = (entry: string) => fixturesByEntry[entry]
