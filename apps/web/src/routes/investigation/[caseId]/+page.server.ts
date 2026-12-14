import { stateSnapshot } from '$lib/server/stateProjection'
import { error } from '@sveltejs/kit'
import { caseById, caseVisibleAtChapter } from '$lib/investigation/catalog'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load = async ({ params, cookies }: Parameters<PageServerLoad>[0]) => {
  const definition = caseById(params.caseId, 'fr')
  if (!definition) error(404, 'Investigation case not found')

  const spoilerLimit = readSpoilerLimit(cookies)
  if (!caseVisibleAtChapter(definition.metadata, spoilerLimit)) {
    error(404, 'Investigation case not found')
  }

  // The reader's appendix opens only in the final report. Never seed the player's notebook.
  const characterStates =
    definition.metadata.slug === 'eleven-seconds'
      ? await stateSnapshot({
          chapter: definition.metadata.requiredChapter,
          eventId: 'ch-370-silent-majority-kills-barrigen',
          slugs: [
            definition.metadata.investigatorId,
            ...definition.content.subjects.map((s) => s.id),
          ],
        })
      : []
  return { characterStates, caseId: params.caseId, spoilerLimit: spoilerLimit ?? null }
}
