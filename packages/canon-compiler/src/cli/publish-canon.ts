import { loadCatalogue } from '../catalogue.js'
import { compileIdentities } from '../identity/run.js'
import { compileMap } from '../map/run.js'
import { publishCanon } from '../publication.js'
import { compileChapters } from '../scenes/compile.js'
import { compileTimeline } from '../timeline/run.js'
import { run } from './run.js'

run(async (prisma) => {
  const revision = process.env.CANON_REVISION
  if (!revision) throw new Error('CANON_REVISION is required to publish the canon')
  const catalogue = loadCatalogue()
  return publishCanon({
    prisma,
    revision,
    compile: async () => ({
      timeline: await compileTimeline({ prisma, events: catalogue.events }),
      map: await compileMap({
        prisma,
        catalogue: { characters: catalogue.characters, locations: catalogue.locations },
        report: (message) => console.warn(message),
      }),
      identities: await compileIdentities(prisma),
      chapters: await compileChapters(prisma),
    }),
  })
})
