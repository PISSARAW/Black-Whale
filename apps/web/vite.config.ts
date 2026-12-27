import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'
import { createRequire } from 'node:module'
import { dataChunks } from './build-tools/dataChunks'
import { manualChunks } from './build-tools/manualChunks'
import { clientChunks } from './build-tools/clientChunks'
import { bundleBudget } from './build-tools/bundleBudget'

const require = createRequire(import.meta.url)
const threeSource = require.resolve('three/src/Three.js')

export default defineConfig(({ isSsrBuild }) => ({
  define: {
    'import.meta.env.THEORY_OUTPUT': JSON.stringify(process.env.BLACK_WHALE_WEB_OUTPUT ?? 'build'),
  },
  server: {
    fs: {
      allow: [
        './demos/hisoka-chrollo-master/set.ts',
        './demos/sarasa/meteor-city',
        './demos/tome-0/villageHomes.ts',
        './demos/tome-0/forms.ts',
        './demos/tome-0/marketSquare.ts',
        './demos/tome-0/shopSet.ts',
        './demos/tome-0/scenery.ts',
        './demos/tome-0/terrain.ts',
        './demos/tome-0/dressing.ts',
        './demos/succession-opening/foundingWardrobe.ts',
        './demos/succession-opening/foundingWardrobeDetails.ts',
      ],
    },
  },
  test: {
    // Keep complete combat matrices within the memory budget of development machines.
    maxWorkers: 3,
    minWorkers: 1,
    coverage: {
      provider: 'v8',
      reportOnFailure: true,
      // Only this app's own source. Without it the report is mostly SvelteKit's
      // runtime, which nobody here can change and which drowns the number that
      // matters.
      include: ['src/**/*.{ts,svelte}'],
      exclude: ['src/**/*.{test,spec}.ts', 'src/app.d.ts', 'src/**/*.gen.ts'],
      reporter: ['text-summary', 'json-summary', 'lcov'],
    },
  },
  build: {
    // The byte budget runs on emitted JS. Avoid a second gzip pass for log output.
    reportCompressedSize: false,
    rollupOptions: {
      cache: false,
      maxParallelFileOps: 32,
      output: {
        manualChunks: isSsrBuild ? undefined : manualChunks,
        onlyExplicitManualChunks: true,
      },
    },
  },
  resolve: { alias: [{ find: /^three$/, replacement: threeSource }] },
  // html-to-image publishes extensionless ESM imports. Bundle it for SSR so
  // Node never has to resolve those browser-oriented specifiers itself.
  ssr: { noExternal: ['html-to-image'] },
  plugins: [
    ...dataChunks(),
    sveltekit(),
    clientChunks(),
    bundleBudget(),
    {
      name: 'skip-unused-transform-maps',
      apply: 'build',
      config(config) {
        if (!config.build?.sourcemap && config.esbuild !== false) {
          return { esbuild: { sourcemap: false } }
        }
      },
    },
  ],
}))
