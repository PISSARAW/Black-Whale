export const plates = {
  route: { chapter: 359, en: 'Ch. 359 · Expedition chart', fr: 'Ch. 359 · Carte de l’expédition' },
  panorama: {
    chapter: 338,
    en: 'Ch. 338 · Ging’s panorama / 2011 anime ep. 148 (colour)',
    fr: 'Ch. 338 · Panorama de Ging / anime 2011 ép. 148 (couleur)',
  },
}
export function visible(plate: keyof typeof plates, cap: number | null) {
  return cap === null || plates[plate].chapter <= cap
}
