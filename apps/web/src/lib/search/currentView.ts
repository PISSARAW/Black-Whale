import { recordPage } from './visit'
import { afterNavigate, beforeNavigate } from '$app/navigation'
import { onMount } from 'svelte'
import { rememberVisit, startRecent } from './recent'
import { get, writable } from 'svelte/store'
import { navigationKey, type View } from './navigation'
import { parsePathname } from '$lib/i18n/config'

// Updated only from browser effects. Keep at most the view that led to the home search.
export const liveView = writable<View>({})
export const homeOrigin = writable('')
export function currentNavigation(url: URL, view: View, origin: string) {
  return parsePathname(url.pathname).path === '/' ? origin : navigationKey(url, view)
}

// Moving between rooms does not always change the URL.
export function trackView(url: URL, view: View) {
  liveView.set(view)
  rememberVisit(navigationKey(url, view))
  return () => liveView.set({})
}

export function trackNavigation() {
  onMount(startRecent)
  afterNavigate(({ to }) => {
    if (to) recordPage(to.url)
  })
  beforeNavigate(({ from, to }) => {
    if (from && to && parsePathname(to.url.pathname).path === '/') {
      homeOrigin.set(currentNavigation(from.url, get(liveView), get(homeOrigin)))
    }
  })
}
