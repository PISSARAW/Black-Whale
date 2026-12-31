import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { FighterId } from '@black-whale/clash/types'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { readIdentityRevealChapter, readCharacterCatalogue } from './character-visibility'
import { visibleInterludes } from './interlude-visibility'
import { loadAbilityVisibility } from './ability-visibility'

interface CharacterAppearance {
  id: string
  canonicalName: string
  firstAppearanceChapterId?: string
  identityRevealedInChapterId?: string
}

const CHARACTER_IDS: Partial<Record<FighterId, string>> = {
  benjamin: 'prince-benjamin',
  tserriednich: 'prince-tserriednich',
  camilla: 'prince-camilla',
  halkenburg: 'prince-halkenburg',
  beyond: 'beyond-netero',
  chrollo: 'chrollo-lucilfer',
}

export async function playableVisibility(cap: number | undefined, latest: number) {
  if (cap === undefined || cap >= latest) return { hatsus: null, fighters: null, interludes: null }

  const [abilities, characters] = await Promise.all([
    loadAbilityVisibility(),
    readCharacterCatalogue<CharacterAppearance>(),
  ])
  const chapters = new Map(
    characters.flatMap((character) => {
      const match = character.firstAppearanceChapterId?.match(/^ch-(\d+)/)
      const reveal = readIdentityRevealChapter(character) ?? 0
      return match ? [[character.id, Math.max(Number(match[1]), reveal)] as const] : []
    }),
  )

  return {
    interludes: visibleInterludes(cap, chapters, abilities),
    hatsus: HATSU_PROFILES.filter(({ id }) => abilities.isVisible(id, cap)).map(({ id }) => id),
    fighters: FIGHTING_ROSTER.filter(({ id, modelId }) => {
      const chapter = chapters.get(CHARACTER_IDS[id] ?? id) ?? chapters.get(modelId)
      return chapter !== undefined && chapter <= cap
    }).map(({ id }) => id),
  }
}
