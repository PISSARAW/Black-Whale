import { theoryEditionFor, stripTheoryEdition } from '$lib/i18n/theoryPath'
import { isArabicWalk, isPortugueseWalk, isSpanishWalk } from '$lib/i18n/tour/path'
import { mapLanguage } from '$lib/reading/mapLanguages'
import { guideLanguage } from '$lib/reading/guideLanguages'
import { warTabForPath } from '$lib/war/pages'
import type { Reroute } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'

/**
 * `/fr/characters` is the French rendering of the `/characters` route, not a
 * route of its own — stripping the prefix here lets one set of route files
 * serve every locale. It runs on the server and on client-side navigation, so
 * the prefix survives both.
 */
export const reroute: Reroute = ({ url }) => {
  if (theoryEditionFor(url.pathname)) return stripTheoryEdition(url.pathname)
  if (isPortugueseWalk(url.pathname) || isSpanishWalk(url.pathname) || isArabicWalk(url.pathname))
    return '/tour'
  if (mapLanguage(url.pathname)) return '/black-whale/map'
  if (guideLanguage(url.pathname)) return '/black-whale'
  const { path } = parsePathname(url.pathname)
  // Only the named public views share the war reader. Unknown paths still return 404.
  return warTabForPath(path.replace(/\/$/, '')) ? '/war' : path
}
