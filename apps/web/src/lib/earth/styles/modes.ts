export const modes = {
  clouds: ['Relief and clouds', 'Relief et nuages'],
  terrain: ['Satellite · simulated', 'Satellite · simulé'],
  manga: ['Manga · ink', 'Manga · encre'],
  political: ['Political map', 'Carte politique'],
  expedition: ['Expedition', 'Expédition'],
} as const
export type LayerMode = keyof typeof modes
export const vector = (mode: LayerMode) => mode === 'political' || mode === 'manga'
export function menu(fr: boolean) {
  return (Object.keys(modes) as LayerMode[]).map((id) => ({ id, label: modes[id][fr ? 1 : 0] }))
}
