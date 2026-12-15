import { appendFileSync, writeFileSync } from 'node:fs'
import { scanChannel } from '../../apps/web/src/lib/cinema/channel-scan'

async function run() {
  const report = await scanChannel({
    key: process.env.CINEMA_YOUTUBE_API_KEY ?? '',
    channel: process.env.CINEMA_YOUTUBE_CHANNEL_ID,
    bindings: process.env.CINEMA_YOUTUBE_VIDEOS,
    ignored: process.env.CINEMA_YOUTUBE_IGNORED_IDS,
  })
  writeFileSync('cinema-review.json', JSON.stringify(report, null, 2) + '\n')
  const lines = [
    '## Cinéma · Explore Black Whale',
    'Vidéos examinées (' +
      report.scanned +
      ') · Déjà répertoriées ou écartées (' +
      report.known +
      ')',
  ]
  for (const [label, rows] of [
    ['Horizontales à examiner', report.horizontal],
    ['Format à vérifier', report.unknown],
  ] as const) {
    lines.push('### ' + label + ' (' + rows.length + ')')
    for (const row of rows)
      lines.push('- [' + row.id + '](' + row.url + ') · ' + row.seconds + ' s')
  }
  const summary = lines.join('\n') + '\n'
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary)
  else console.log(summary)
}

run().catch(() => {
  console.error(
    'Échec de la collecte Cinéma. Vérifiez la configuration, le quota et la disponibilité de YouTube.',
  )
  process.exitCode = 1
})
