import type { ChapterScenes } from './apply.js'

// The hearing is the only confirmed arrival. The map already owns the
// participants' trajectories, including Benjamin's return from room 1001.
export const JUSTICE_HEARING: ChapterScenes = {
  chapter: 410,
  idPrefix: 'ch410',
  scenes: [
    {
      event: 'Benjamin demands witnesses to his martial law declaration',
      location: 'tier-2-ministry-of-justice',
      participants: [
        ['prince-benjamin', 'ACTIVE'],
        ['mizaistom-nana', 'ACTIVE'],
        ['botobai-gigante', 'OBSERVER'],
        ['kaiser', 'OBSERVER'],
      ],
    },
  ],
}
