// Run with node export-tour.mjs from this folder. One portable, offline viewer.
import { build } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const out = new URL('../../../../output/tome-0-tour/', import.meta.url)
const result = await build({
  configFile: fileURLToPath(new URL('./vite.config.ts', import.meta.url)),
  build: { write: false, assetsInlineLimit: 8 * 1024 * 1024, modulePreload: false },
})
const files = result.output
const js = files.filter((f) => f.type === 'chunk')
if (js.length !== 1 || files.length !== 2) throw Error('Export incomplet')
const html = files.find((f) => f.fileName === 'index.html').source
const inline = html.replace(
  /<script type="module"[^>]+><\/script>/,
  () => '<script type="module">' + js[0].code.replace(/<\/script/gi, '<\\/script') + '</script>',
)
if (inline.length < 30000000) throw Error('Pistes absentes')
await mkdir(out, { recursive: true })
await writeFile(new URL('Tome-0-Tour.html', out), inline)
