import adapter from '@sveltejs/adapter-node'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
    alias: {
      '$lib/tour': '../web/src/lib/tour',
      '$lib/nen': '../web/src/lib/nen',
      '$lib/audio': '../web/src/lib/audio',
    },
  },
}
