import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { NEN_ARCHIVE_ENTRIES } from '$lib/nen/archive'
import type { PageServerLoad } from './$types'

// The model and the corresponding canonical ability sometimes use different slugs.
const abilityIds: Record<string, string> = {
  'bandits-secret': 'skill-hunter',
  'tserriednich-parallel-future-beast': 'parallel-future',
  'tserriednich-guardian-spirit-beast': 'tserriednich-guardian-lie-marks',
  'camilla-guardian-spirit-beast': 'camilla-guardian-coercion',
  'tubeppa-guardian-spirit-beast': 'tubeppa-guardian-synthesis',
  'zhang-lei-guardian-spirit-beast': 'zhanglei-guardian-coins',
  'tyson-guardian-spirit-beast': 'tyson-guardian-eye-wogs',
  'luzurus-guardian-spirit-beast': 'luzurus-guardian-desire-trap',
  'sale-sale-guardian-spirit-beast': 'salesale-guardian-smoke',
  'momoze-guardian-spirit-beast': 'momoze-guardian-solicitation',
  'marayam-guardian-spirit-beast': 'marayam-guardian-isolation',
  'cookie-chan': 'magical-esthetician-cookie',
  'silent-majority-blood-snakes': 'silent-majority',
  'melody-flute': 'melody-enchanting-music',
  'moonlight-act-contract': 'moonlight-act',
  'pain-packer-armour': 'pain-packer',
  'bonolenov-jupiter': 'battle-cantabile-jupiter',
  'biohazard-animal-object': 'biohazard-hinrigh',
}

export const load: PageServerLoad = async ({ cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = readSpoilerLimit(cookies)
  if (limit === undefined) return { entryIds: null }
  const index = await loadAbilityVisibility()
  const entryIds = NEN_ARCHIVE_ENTRIES.filter(({ id }) =>
    index.isVisible(abilityIds[id] ?? id, limit),
  ).map(({ id }) => id)
  return { entryIds }
}
