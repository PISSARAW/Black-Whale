import { getContext, setContext } from 'svelte'
import { replaceState } from '$app/navigation'
import { page } from '$app/state'
import type { TourNavigationState } from './pageNavigationState.svelte'
import { progress, resumeHref, walkUrl, type TourDirections } from './shipDirections'

const key = Symbol('ship-directions')
export function provideShipWalk(navigation: TourNavigationState) {
  const route = $derived(page.data.shipDirections as TourDirections | null | undefined)
  let step = $derived(route?.step ?? 0)
  $effect(() => {
    const space = navigation.currentSpace?.id
    if (route && !navigation.jumpTo) step = progress(route, step, space)
  })
  $effect(() => {
    if (!route || step === route.step) return
    const base = new URL(window.location.href)
    const next = walkUrl(base, route, step)
    if (base.href !== next.href) replaceState(next, page.state)
  })
  return setContext(key, {
    get route() {
      return route
    },
    get step() {
      return step
    },
    get href() {
      return route ? resumeHref(route, step) : null
    },
    advance() {
      if (route) step = Math.min(step + 1, route.path.length - 1)
    },
  })
}
export function shipWalk() {
  return getContext<ReturnType<typeof provideShipWalk>>(key)
}
