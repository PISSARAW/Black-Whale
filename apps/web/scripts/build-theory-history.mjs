import { writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'

// Use the same server modules and chapter catalogue as the web app.
const server = await createServer({
  configFile: false,
  css: { postcss: { plugins: [] } },
  resolve: { alias: { $lib: resolve('src/lib') } },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const useModel = process.argv.includes('--llm')
  const root = process.env.BLACK_WHALE_WEB_OUTPUT ?? 'build'
  const out = useModel ? resolve(root, 'llm-preview') : root
  if (useModel) {
    if (process.argv.includes('--freeze')) throw new Error('Cannot freeze model proposals')
    const { preview } = await import('./theory-llm.mjs')
    await preview(server, out)
  }
  const { buildHistory } = await server.ssrLoadModule('/src/lib/server/theories/history.ts')
  const history = await buildHistory()
  if (process.argv.includes('--freeze')) {
    const { newForecasts } = await server.ssrLoadModule('/src/lib/server/theories/forecasts.ts')
    const rows = newForecasts(history)
    if (rows.length) {
      const batch = process.argv.find((arg) => arg.startsWith('--batch='))
      const suffix = batch ? '-' + batch.slice('--batch='.length) : ''
      if (!/^(?:-[a-z0-9]+)*$/.test(suffix)) throw new Error('Invalid forecast batch')
      const path = resolve('src/lib/server/theories/forecasts', history.through + suffix + '.json')
      await writeFile(path, JSON.stringify(rows, null, 2) + '\n', { flag: 'wx' })
    }
    console.log('New forecasts at chapter', history.through, rows.length)
  } else {
    const { prospectiveAt } = await server.ssrLoadModule('/src/lib/server/theories/prospective.ts')
    const { theories } = await server.ssrLoadModule('/src/lib/server/theories/catalog.ts')
    const { locks } = await server.ssrLoadModule('/src/lib/server/theories/forecasts.ts')
    const { atomicForecastsAt } = await server.ssrLoadModule(
      '/src/lib/server/theories/atomicForecasts.ts',
    )
    const atoms = await atomicForecastsAt(theories, { chapter: history.through, archive: history })
    const { reviewBatch } = await server.ssrLoadModule('/src/lib/server/theories/reviewQueue.ts')
    const { extract } = await server.ssrLoadModule(
      '/src/lib/server/theories/feasibility/extract.ts',
    )
    const { reviewData } = await server.ssrLoadModule('/src/lib/server/theories/reviewScenes.ts')
    const extraction = extract(await reviewData(), history.through)
    const world = []
    const reviews = await reviewBatch(theories, history, (chapter, audit) =>
      world.push({ chapter, checks: [...audit.values()] }),
    )
    const { reassessment } = await server.ssrLoadModule(
      '/src/lib/server/theories/feasibility/reassessment.ts',
    )
    const pending = reassessment(world.at(-1), extraction)
    const report = prospectiveAt(theories, { chapter: history.through, archive: history, locks })
    await mkdir(out, { recursive: true })
    await writeFile(
      resolve(out, 'theory-extraction.json'),
      JSON.stringify(extraction, null, 2) + '\n',
    )
    await writeFile(
      resolve(out, 'theory-pending-review.json'),
      JSON.stringify(pending, null, 2) + '\n',
    )
    await writeFile(resolve(out, 'theory-world-review.json'), JSON.stringify(world, null, 2) + '\n')
    await writeFile(resolve(out, 'theory-history.json'), JSON.stringify(history))
    await writeFile(resolve(out, 'theory-prospective.json'), JSON.stringify(report, null, 2) + '\n')
    await writeFile(
      resolve(out, 'theory-atomic-prospective.json'),
      JSON.stringify(atoms, null, 2) + '\n',
    )
    await writeFile(
      resolve(out, 'theory-review-queue.json'),
      JSON.stringify(reviews, null, 2) + '\n',
    )
    for (const review of reviews)
      console.log(
        'Chapter',
        review.chapter,
        'review candidates:',
        review.candidates.length,
        'theories,',
        review.flagged,
        'hypotheses',
      )
    if (atoms)
      console.log(
        'Atomic forecasts:',
        atoms.count,
        'resolved,',
        atoms.pending,
        'pending,',
        atoms.excluded,
        'excluded',
      )
    if (report) {
      console.log(
        'Prospective cohort:',
        report.count,
        'resolved,',
        report.pending,
        'pending,',
        report.excluded,
        'excluded',
      )
    }
    console.log('Theory history through chapter', history.through)
  }
} finally {
  await server.close()
}
