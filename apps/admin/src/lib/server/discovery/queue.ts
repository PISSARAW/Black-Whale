import { automatic } from './drafts'
import { theoryEntries } from '@black-whale/archive/theories/entries'
import { getPrisma } from '../db'
import { log } from '@black-whale/archive/server/log'
import { providers, type Config } from './sources'

export function sourceKey(platform: string, url: string) {
  const link = new URL(url)
  const parts = link.pathname.split('/').filter(Boolean)
  const id = platform === 'Reddit' ? parts[3] : (link.searchParams.get('v') ?? parts.at(-1))
  return platform + ':' + id
}
const known = new Set(
  theoryEntries.flatMap((t) =>
    t.versions.flatMap((v) => v.sources.map((s) => sourceKey(s.platform, s.url))),
  ),
)
const interval = 6 * 3600000
const retention = 24 * 3600000

async function cleanup(now: number) {
  const db = await getPrisma()
  await db.theoryScan.deleteMany({ where: { createdAt: { lt: new Date(now - 30 * retention) } } })
  await db.theoryCandidate.deleteMany({
    where: {
      OR: [
        { createdAt: { lt: new Date(now - 28 * retention) } },
        { platform: 'Reddit', createdAt: { lt: new Date(now - retention) } },
        { key: { in: [...known] } },
      ],
    },
  })
}

async function ingest(job: ReturnType<typeof providers>[number]) {
  const db = await getPrisma()
  try {
    const candidates = await job.read()
    const data = candidates.filter((item) => !known.has(item.key))
    const result = await db.theoryCandidate.createMany({ data, skipDuplicates: true })
    return job.platform + ' +' + result.count
  } catch {
    return job.platform + ' (échec)'
  }
}

export async function scan(env: Config, now = Date.now()) {
  const jobs = providers(env)
  const db = await getPrisma()
  const slot = String(Math.floor(now / interval))
  const lock = await db.theoryScan.createMany({ data: [{ slot }], skipDuplicates: true })
  if (!lock.count) return false
  await cleanup(now)
  const reports = await Promise.all(jobs.map(ingest))
  const ai = await automatic(env).catch(() => 'IA (échec)')
  if (ai) reports.push(ai)
  const report = reports.join(' · ') || 'Aucune source configurée'
  await db.theoryScan.update({ where: { slot }, data: { report } })
  log.info('Theory discovery', { report })
  return true
}

export function startDiscovery() {
  const active = process.env.THEORY_DISCOVERY === 'true'
  // Expire private metadata even after the operator switches collection off.
  const tick = () => {
    const task = active ? scan(process.env) : cleanup(Date.now())
    void task.catch(() => log.error('Theory discovery unavailable'))
  }
  tick()
  setInterval(tick, active ? 15 * 60000 : interval).unref()
}
