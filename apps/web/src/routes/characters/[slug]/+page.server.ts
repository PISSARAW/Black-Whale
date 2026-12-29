import { localizedLoad } from '$lib/server/localized-load'
import { dossier } from '../dossier.server'
import { registry } from '../registry.server'
import type { PageServerLoad } from './$types'

export const load = localizedLoad(
  async ({ params, cookies, url }: Parameters<PageServerLoad>[0]) => {
    const [profile, directory] = await Promise.all([
      dossier({ slug: params.slug, cookies, url }),
      registry(cookies, url),
    ])
    return { ...profile, directory, characterLimit: directory.spoilerLimit }
  },
) satisfies PageServerLoad
