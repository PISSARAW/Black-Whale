import { readable } from 'svelte/store'

// No server-side roster restrictions in this isolated SvelteKit page fixture.
export const page = readable({
  url: new URL('http://localhost/fr/fighting/characters'),
  data: {},
})
