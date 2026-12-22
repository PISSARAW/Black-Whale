// Run from apps/web. No dev server or persistent browser profile is used.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import ts from 'typescript'
import { compile, compileModule } from 'svelte/compiler'
import { chromium } from 'playwright'
const require = createRequire(import.meta.url)
const { build } = createRequire(require.resolve('vite'))('esbuild')
const bundle = await build({
  entryPoints: ['scripts/nen-ui.client.mjs'],
  bundle: true,
  outfile: 'nen.js',
  write: false,
  platform: 'browser',
  conditions: ['browser'],
  alias: { $lib: resolve('src/lib') },
  plugins: [
    {
      name: 'svelte-ui',
      setup(builder) {
        builder.onResolve({ filter: /^\$app\/(navigation|environment)$/ }, (args) => ({
          path: args.path,
          namespace: 'shell',
        }))
        builder.onLoad({ filter: /.*/, namespace: 'shell' }, () => ({
          contents:
            'export const browser=true;export const dev=false;export const goto=async()=>{}',
        }))
        builder.onLoad({ filter: /\.svelte\.ts$/ }, async ({ path }) => ({
          contents: compileModule(
            ts.transpile(await readFile(path, 'utf8'), {
              target: ts.ScriptTarget.ESNext,
              module: ts.ModuleKind.ESNext,
            }),
            { filename: path },
          ).js.code,
        }))
        builder.onResolve({ filter: /^\$app\/stores$/ }, () => ({
          path: 'page',
          namespace: 'store',
        }))
        builder.onLoad({ filter: /.*/, namespace: 'store' }, () => ({
          resolveDir: process.cwd(),
          contents: `import {writable} from 'svelte/store'; export const page=writable({url:new URL('https://example.test/'),data:{localizedContent:{}}})`,
        }))
        builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => ({
          contents: compile(await readFile(path, 'utf8'), { filename: path, generate: 'client' }).js
            .code,
        }))
      },
    },
  ],
})
const browser = await chromium.launch({
  channel: process.env.NEN_BROWSER_CHANNEL || undefined,
  args: ['--disable-gpu', '--disk-cache-size=1', '--disable-background-networking'],
})
try {
  const page = await browser.newPage()
  await page.route('**/*', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  )
  await page.goto('https://example.test/ship')
  const errors = []
  page.on('pageerror', (err) => errors.push(err.stack))
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const cases = process.env.NEN_UI ? JSON.parse(readFileSync(0, 'utf8')) : []
  const result = await page.evaluate((inputs) => window.checkNen(inputs), cases)
  if (errors.length) throw Error(errors.slice(0, 4).join('\n'))
  console.log(result)
} finally {
  await browser.close()
}
