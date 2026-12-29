import { localizedLoad } from '$lib/server/localized-load'
import { registry } from './registry.server'
import { dossier } from './dossier.server'
import type { PageServerLoad } from './$types'

export const load = localizedLoad(async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
  const directory = await registry(cookies, url)
  const requested = url.searchParams.get('preview')
  const selected =
    directory.characters.find((person) => person.id === requested) ??
    directory.characters.find((person) => person.id === 'kurapika') ??
    directory.characters[0]
  const preview = selected ? await dossier({ slug: selected.id, cookies, url }) : null
  return { ...directory, preview, characterLimit: directory.spoilerLimit }
}) satisfies PageServerLoad
