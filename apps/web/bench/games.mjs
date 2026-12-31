// Local read-only smoke test. No sessions, account creation or production traffic.
import { performance } from 'node:perf_hooks'
const base = 'http://localhost:3000/hunter/games?scope='
const scopes = ['rarity', 'boards']
const samples = []
function validateResponse(scope, data) {
  if (scope === 'rarity' && (!data.counts || !data.players)) throw new Error('Invalid distribution')
  if (scope === 'boards' && !Array.isArray(data.monthly)) throw new Error('Invalid leaderboard')
  if (data.me || data.friends || data.rooms || data.awards)
    throw new Error('Unexpected account data')
}

async function hit(scope) {
  const start = performance.now()
  const res = await fetch(base + scope, { signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw new Error(scope + ' ' + res.status)
  const data = await res.json()
  validateResponse(scope, data)
  return performance.now() - start
}
for (const scope of scopes) await hit(scope)
for (let i = 0; i < 10; i++) {
  const batch = await Promise.allSettled(Array.from({ length: 8 }, (_, n) => hit(scopes[n % 2])))
  samples.push(...batch)
}
const times = samples
  .filter((s) => s.status === 'fulfilled')
  .map((s) => s.value)
  .sort((a, b) => a - b)
const percentile = (p) => Math.round(times[Math.ceil(times.length * p) - 1])
process.stdout.write(
  JSON.stringify({
    requests: samples.length,
    success: times.length,
    concurrency: 8,
    medianMs: percentile(0.5),
    p95Ms: percentile(0.95),
  }) + '\n',
)
if (times.length !== samples.length) process.exitCode = 1
