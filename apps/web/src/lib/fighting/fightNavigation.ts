import { parsePathname } from '$lib/i18n/config'

export const FIGHT_SCREENS = [
  'characters',
  'stage',
  'options',
  'academy',
  'replays',
  'battle',
  'historical',
] as const
export type FightScreen = 'menu' | (typeof FIGHT_SCREENS)[number]

export function fightScreen(pathname: string): FightScreen {
  const segment = parsePathname(pathname).path.split('/')[2]
  return FIGHT_SCREENS.find((screen) => screen === segment) ?? 'menu'
}

/** Keep the match runtime mounted across the preparation pages. */
export function routeTransitionKey(pathname: string): string {
  const { path, locale } = parsePathname(pathname)
  // A language switch must preserve the visitor, camera and companions.
  if (path === '/tour/meteor-city') return path
  // Browsing another exhibit changes the profile while the gallery keeps its camera.
  if (/^\/theories\/creators\/[^/]+\/?$/.test(path)) return locale + ':creator-gallery'
  if (path === '/fighting') return `${locale}:clash`
  if (FIGHT_SCREENS.some((screen) => path === `/fighting/${screen}`)) return `${locale}:clash`
  return pathname
}
