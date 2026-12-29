import type { PageLoad } from './$types'

// These views share a route. Load the council only for its own requests,
// including server rendering and the legacy ?view=council URL.
export const load = (async ({ data }) => {
  const { panel } = data
  if (panel.view !== 'council') return { ...data, panel }
  const { default: RoyalCouncil } = await import('$lib/war/council/RoyalCouncil.svelte')
  return { ...data, panel: { ...panel, RoyalCouncil } }
}) satisfies PageLoad
