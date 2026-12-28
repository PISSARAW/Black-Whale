const goods = [
  [
    ['Clothbound notebook', 'Carnet toilé'],
    [
      'I sew the pages in small sections so it opens flat for sketching maps.',
      'Je couds les pages par petits cahiers pour que tu puisses dessiner tes cartes à plat.',
    ],
  ],
  [
    ['Sesame braid', 'Tresse au sésame'],
    [
      'I toast the seeds before folding them into the dough.',
      'Je fais griller les graines avant de les incorporer à la pâte.',
    ],
  ],
  [
    ['Dried bouquet', 'Bouquet séché'],
    [
      'I hang the stems upside down in the shade to preserve their colours.',
      'Je suspends les tiges à l’ombre, tête en bas, pour préserver leurs couleurs.',
    ],
  ],
  [
    ['Cold brew', 'Café infusé à froid'],
    [
      'I steep coarse grounds overnight and filter the coffee at dawn.',
      'Je laisse infuser le café moulu grossièrement toute la nuit et je le filtre à l’aube.',
    ],
  ],
  [
    ['Orchard basket', 'Panier du verger'],
    [
      'I pack the pears on top so they survive the walk home.',
      'Je place les poires sur le dessus pour éviter qu’elles ne s’abîment en chemin.',
    ],
  ],
  [
    ['Leather strap', 'Sangle en cuir'],
    [
      'I stitch both ways through each hole so a broken thread won’t undo the seam.',
      'Je repasse dans chaque trou en sens inverse pour qu’un fil cassé ne défasse pas la couture.',
    ],
  ],
] as const
export function specialty(trade: number, fr: boolean) {
  const [item, story] = goods[trade]!
  return { item: item[fr ? 1 : 0], story: story[fr ? 1 : 0] }
}
