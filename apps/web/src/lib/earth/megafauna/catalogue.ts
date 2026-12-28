import { visible, type plates } from './sources'
export type Motif = {
  id: string
  fr: string
  en: string
  plate: keyof typeof plates
  group: 'sea' | 'land' | 'phenomenon'
}
export function series(
  group: Motif['group'],
  plate: Motif['plate'],
  start: number,
  rows: [string, string][],
): Motif[] {
  return rows.map(([fr, en], i) => ({
    id: (group === 'phenomenon' ? 'F' : 'B') + String(i + start).padStart(2, '0'),
    fr,
    en,
    group,
    plate,
  }))
}
export const beasts = [
  ...series('sea', 'route', 1, [
    ['Serpent à crête', 'Crested serpent'],
    ['Dos bombé à trompe', 'Trunk and domed back'],
    ['Tentacules du large', 'Offshore tentacles'],
    ['Cétacé noir', 'Black cetacean'],
    ['Dôme à œil', 'One-eyed dome'],
    ['Fragment occidental', 'Western fragment'],
  ]),
  ...series('sea', 'panorama', 7, [
    ['Trois globes bleus', 'Three blue globes'],
    ['Dragon marin cornu', 'Horned sea dragon'],
    ['Pieuvre rose', 'Pink octopus'],
    ['Îlot à cornes', 'Horned islet'],
    ['Dos bleu à deux jets', 'Blue back with twin spouts'],
    ['Serpent côtier', 'Coastal serpent'],
    ['Ombres immergées', 'Submerged shadows'],
    ['Pointes émergées', 'Emerging spikes'],
  ]),
  ...series('land', 'panorama', 15, [
    ['Bipède à crête', 'Crested biped'],
    ['Duo cuirassé', 'Armoured pair'],
    ['Araignée du ravin', 'Ravine spider'],
    ['Oiseau à long cou', 'Long-necked bird'],
    ['Forme à antennes', 'Antenna figure'],
    ['Silhouette de raie', 'Ray outline'],
    ['Vol lointain', 'Distant flock'],
    ['Sphère à œil', 'Eye sphere'],
    ['Masse filamenteuse', 'Filament mass'],
    ['Forme annelée', 'Ringed figure'],
    ['Tête féline', 'Feline head'],
  ]),
]
export const catalogue = (cap: number | null) => beasts.filter((m) => visible(m.plate, cap))
