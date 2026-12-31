import { cinemaCopy } from '$lib/cinema/copy'
import { PUBLIC_FEATURES } from '$lib/config/features'
import type { Locale } from '$lib/i18n/config'
import type { Messages } from '$lib/i18n/messages/types'

// Links remain locale-neutral until rendered by the layout.
export function siteNavigation(t: Messages, locale: Locale) {
  const primaryNavigation = [
    { href: '/ship', label: t.nav.explore },
    { href: '/timeline', label: t.nav.timeline },
    { href: '/characters', label: t.nav.characters },
    { href: '/tour', label: t.nav.virtualTour },
    { href: '/fighting', label: t.nav.clash },
    { href: '/cinema', label: cinemaCopy[locale].nav },
    { href: '/tiktok', label: 'TikTok' },
    ...(PUBLIC_FEATURES.perspectives ? [{ href: '/perspectives', label: t.nav.knowledge }] : []),
  ]

  const secondaryNavigation = [
    { href: '/community', label: locale === 'fr' ? 'Communauté' : 'Community' },
    { href: '/shorts', label: 'YouTube Shorts' },
    { href: '/abilities', label: t.nav.abilityArchive },
    { href: '/nen-archive', label: t.nav.nenArchive },
    ...(PUBLIC_FEATURES.compare ? [{ href: '/compare', label: t.nav.comparePerspectives }] : []),
    { href: '/relationships', label: t.nav.factionNetwork },
    { href: '/simulations', label: t.nav.simulations },
    { href: '/tour/modes', label: t.nav.tourModes },
    { href: '/tour/sources', label: t.nav.shipSources },
    { href: '/about', label: t.discovery.about.nav },
    { href: '/arena', label: t.nav.arena },
    { href: '/reconstruction', label: t.nav.reconstruction },
  ]

  return { primaryNavigation, secondaryNavigation }
}
