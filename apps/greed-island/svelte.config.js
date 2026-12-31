import adapter from '@sveltejs/adapter-node'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
    paths: { relative: false },
    alias: {
      '$lib/tour': '../web/src/lib/tour',
      '$lib/nen': '../web/src/lib/nen',
      '$lib/audio': '../web/src/lib/audio',
      '@black-whale/ability-modules': '../../packages/ability-modules/src/index.ts',
      '@black-whale/ability-sdk': '../../packages/ability-sdk/src/index.ts',
      '@black-whale/canon-engine': '../../packages/canon-engine/src/index.ts',
      '@black-whale/domain': '../../packages/domain/src/index.ts',
      '@black-whale/nen-engine': '../../packages/nen-engine/src/index.ts',
      '@black-whale/nen-engine/categories': '../../packages/nen-engine/src/categories.ts',
    },
  },
}
