import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// CLI only. Never invoked by an ordinary build, a browser or a forecast freeze.
export async function preview(server, out) {
  const load = (name) => server.ssrLoadModule('/src/lib/server/theories/' + name + '.ts')
  const { reviewData } = await load('reviewScenes')
  const { extract, passages } = await load('feasibility/extract')
  const { installPreview } = await load('feasibility/llmLedger')
  const { targets, propose } = await load('feasibility/llmClient')
  const { theories } = await load('catalog')
  const data = await reviewData()
  const through = Math.max(...data.chapters.map((c) => c.number))
  const from = Number(process.env.BW_LLM_FROM ?? through)
  if (!Number.isSafeInteger(from) || from < 340 || from > through)
    throw new Error('Invalid BW_LLM_FROM')
  const reports = extract(data, through).filter((r) => r.chapter >= from)
  const url = process.env.BW_LLM_URL
  const model = process.env.BW_LLM_MODEL
  if (!url || !model) throw new Error('Set BW_LLM_URL and BW_LLM_MODEL for --llm')
  const result = await propose(
    {
      url,
      model,
      key: process.env.BW_LLM_KEY,
      maxCalls: Number(process.env.BW_LLM_MAX_CALLS ?? 5),
    },
    { passages: passages(reports), targets: targets(theories, through) },
  )
  await mkdir(out, { recursive: true })
  await writeFile(
    resolve(out, 'theory-llm-proposals.json'),
    JSON.stringify({ from, through, ...result }, null, 2) + '\n',
  )
  installPreview(result.records)
  console.log(
    'LLM preview',
    result.calls,
    'requests,',
    result.records.length,
    'candidates,',
    result.rejected,
    'invalid',
  )
}
