import adapter from '@sveltejs/adapter-node'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { publicTextPreprocess } from './i18n-preprocess.mjs'

const outputDirectory = process.env.BLACK_WHALE_WEB_OUTPUT ?? 'build'
const kitDirectory = process.env.BLACK_WHALE_SVELTE_OUTPUT ?? '.svelte-kit'

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: [publicTextPreprocess(), vitePreprocess()],
  kit: {
    adapter: adapter({ out: outputDirectory }),
    outDir: kitDirectory,
    alias: {
      $lib: './src/lib',
    },
    // Every backend call goes through a server-side load function, so the
    // browser only ever talks to its own origin. SvelteKit nonces its own
    // inline hydration scripts in `auto` mode; `style-src-attr` keeps the
    // dynamic `style="..."` bindings on the ship maps working.
    csp: {
      mode: 'auto',
      directives: {
        'default-src': ['self'],
        'script-src': ['self'],
        'style-src': ['self', 'unsafe-inline'],
        'style-src-attr': ['unsafe-inline'],
        'img-src': [
          'self',
          'data:',
          'blob:',
          'https://static.wikia.nocookie.net/hunterxhunter/images/',
        ],
        // In-browser replays are previewed via local MediaRecorder object URLs.
        'media-src': ['self', 'blob:'],
        'font-src': ['self', 'data:'],
        'connect-src': ['self'],
        'object-src': ['none'],
        'base-uri': ['self'],
        'form-action': ['self'],
        'frame-src': [
          'self',
          'https://www.youtube-nocookie.com',
          'https://www.tiktok.com/player/v1/',
        ],
        'frame-ancestors': ['none'],
      },
    },
  },
}

export default config
