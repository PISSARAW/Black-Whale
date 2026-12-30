import { localizedLoad } from '$lib/server/localized-load'
import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import { maskAbilityDetail, type AbilityDetailRecord } from '$lib/server/ability-detail-safety'
import { effectiveLimit, readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { readDataFile } from '$lib/server/data-files'
import { voyageNotes } from '$lib/server/voyageNotes'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'
import abilityUses from '../../../../../data/abilities/uses.json'
import { ABILITY_PRESENTATIONS } from '$lib/nen/abilityPresentations.gen'

function sourceChapters(ability: AbilityDetailRecord, cap?: number) {
  const chapters = new Set<number>()
  for (const { chapterId } of ability.sources) {
    const chapter = Number(chapterId.match(/^ch-(\d+)/)?.[1])
    if (Number.isSafeInteger(chapter)) chapters.add(chapter)
  }
  for (const use of abilityUses) {
    if (use.abilityId === ability.id && (cap === undefined || use.chapter <= cap))
      chapters.add(use.chapter)
  }
  return [...chapters].sort((a, b) => a - b)
}

// The index and the linked dossier must withhold the same undated facts.
function preview(record: AbilityDetailRecord, cap?: number) {
  const ability = cap === undefined ? record : maskAbilityDetail(record, cap)
  return {
    id: ability.id,
    name: ability.name,
    owner: ability.ownerId,
    category: ability.category,
    description: ability.description,
    canonStatus: ability.canonStatus,
    sources: sourceChapters(ability, cap),
  }
}

export const load: PageServerLoad = localizedLoad(
  async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
    const [visibility, catalogue, bounds] = await Promise.all([
      loadAbilityVisibility(),
      readDataFile<AbilityDetailRecord[]>('abilities/abilities.json'),
      readChapterBounds(),
    ])
    const cap = effectiveLimit(readSpoilerLimit(cookies), bounds?.last ?? 0)
    const abilities = catalogue
      .filter((ability) => visibility.isVisible(ability.id, cap))
      .map((ability) => preview(ability, cap))
    // The interactive profiles contain undated owner identities and current Hatsu rules.
    const presentations = cap === undefined ? ABILITY_PRESENTATIONS : []
    const language = parsePathname(url?.pathname ?? '/').locale
    const chapters: Record<number, string> = {}
    for (const n of new Set(abilities.flatMap((ability) => ability.sources))) {
      const note = voyageNotes.get(n)
      if (note) chapters[n] = note[language]
    }
    return {
      abilities,
      chapters,
      presentations,
      spoilerLimit: cap ?? null,
      modifiedAt: catalogue.reduce(
        (latest, ability) => (ability.modifiedAt > latest ? ability.modifiedAt : latest),
        '1970-01-01',
      ),
    }
  },
)
