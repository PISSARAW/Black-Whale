import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import { normalize } from '../saves'
import type { Identity, Input } from './common'
const select = { revision: true, updated: true, data: true }
export async function backup({ code }: Identity) {
  return prisma.gameBackup.findUnique({ where: { code }, select })
}
function validate(value: unknown) {
  try {
    return normalize(value)
  } catch {
    error(400)
  }
}
export async function save({ code }: Identity, input: Input) {
  const revision = input.revision
  if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0) error(400)
  const data = validate(input.data)
  if (!revision) {
    const created = await prisma.gameBackup.createMany({
      data: [{ code, data }],
      skipDuplicates: true,
    })
    if (!created.count) error(409)
  } else {
    const result = await prisma.gameBackup.updateMany({
      where: { code, revision },
      data: { revision: { increment: 1 }, data },
    })
    if (!result.count) error(409)
  }
  return { revision: revision + 1 }
}
