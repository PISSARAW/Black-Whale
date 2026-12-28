import type { Beat, Story } from './resolve.server'
function episode(n: number, site: number, note: Beat['note']): Beat {
  return { site, note, reference: ['1999 · Episode ' + n, '1999 · Épisode ' + n] }
}
export const shipwreck: Story = {
  work: 'anime-1999',
  title: ['Shipwreck Island · 1999', 'Île aux épaves · 1999'],
  beats: [
    episode(18, 171, [
      'The applicants reach the island between exam stages.',
      'Les candidats atteignent l’île entre deux épreuves.',
    ]),
    episode(18, 172, [
      'An old battleship serves as their hotel.',
      'Un ancien cuirassé leur sert d’hôtel.',
    ]),
    episode(19, 171, [
      'The stranded applicants learn the island will be submerged.',
      'Les candidats abandonnés sur l’île apprennent qu’elle sera submergée.',
    ]),
    episode(20, 172, [
      'The group frees the battleship before the next wave.',
      'Le groupe dégage le cuirassé avant la vague suivante.',
    ]),
    episode(21, 30, [
      'The fourth phase begins on Zevil Island.',
      'La quatrième épreuve commence sur l’île de Zevil.',
    ]),
  ],
}
