import type { Edition } from '../resolve.server'
import type { Kind, Trail, Work, Visit } from '../types'
import { code } from '../../journey/region'
type Text = [string, string]
export type Beat = {
  site: number
  reference: Text
  note: Text
  kind?: Kind
  visit?: Visit
  period?: import('../types').Period
}
export type Story = { work: Work; title: Text; beats: Beat[]; character?: string }

// Non-serialised works have no manga chapter. A missing pin must not connect
// two distant beats or leak a fragment of a restricted edition.
export function resolveWorks(stories: Story[], { atlas, cap }: Edition): Trail[] {
  if (cap !== null || atlas.limit != null) return []
  const pins = new Map(atlas.pins.map((p) => [p.id, p]))
  const lang = atlas.fr ? 1 : 0
  return stories.flatMap((story): Trail[] => {
    const stops = story.beats.flatMap((b) => {
      const pin = pins.get(code(b.site))
      if (!pin) return []
      return [
        {
          id: pin.id,
          label: pin.label,
          kind: b.kind ?? 'stop',
          ch: 0,
          reference: b.reference[lang],
          note: b.note[lang],
          visit: b.visit,
          period: b.period,
        },
      ]
    })
    if (stops.length < 2 || stops.length !== story.beats.length) return []
    const { work, character } = story
    return [
      {
        work,
        character,
        key: work + '-' + (character ?? 'arc'),
        category: character ? 'person' : 'arc',
        name: story.title[lang],
        stops,
      },
    ]
  })
}
