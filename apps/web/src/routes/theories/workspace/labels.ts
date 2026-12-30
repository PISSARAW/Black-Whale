import { page } from '$app/stores'
import { derived } from 'svelte/store'

// Localize dynamic control attributes as well as the visible text of the notebook.
export const theoryLabel = derived(
  page,
  ({ data }) =>
    (text: string) =>
      data.localizedContent?.[text] ?? text,
)
