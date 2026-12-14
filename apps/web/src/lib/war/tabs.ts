export const warTabs = {
  recap: ['Catch up', 'Reprise'],
  network: ['Relations', 'Relations'],
  council: ['Royal council', 'Conseil royal'],
  cases: ['Mysteries', 'Mystères'],
  positions: ['Movements', 'Déplacements'],
  knowledge: ['Who knows what', 'Qui sait quoi'],
} as const
export type WarTab = keyof typeof warTabs
export const warViews = Object.keys(warTabs) as WarTab[]
