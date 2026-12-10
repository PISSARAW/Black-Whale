import { fileURLToPath } from 'node:url'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    sveltekit(),
    {
      name: 'black-whale-model-imports',
      enforce: 'post',
      config() {
        return {
          resolve: {
            alias: [
              {
                find: /^\$lib\/(tour|nen|audio)\//,
                replacement: fileURLToPath(new URL('../web/src/lib/', import.meta.url)) + '$1/',
              },
            ],
          },
        }
      },
    },
  ],
  resolve: { dedupe: ['three', 'svelte'] },
})
