import { rename, rm, writeFile } from 'node:fs/promises'

export async function saveQuestCheckpoint(page) {
  const path = process.env.GREED_QUEST_CHECKPOINT
  if (!path) return

  // Let the game persist its own save before copying the browser's storage.
  await new Promise((resolve) => setTimeout(resolve, 400))
  const snapshot = await page.context().storageState()
  const next = `${path}.${process.pid}.tmp`
  try {
    await writeFile(next, JSON.stringify(snapshot))
    await rename(next, path)
  } catch (error) {
    if (error.code !== 'ENOSPC') throw error
    console.warn('Sauvegarde de test reportée · espace disque insuffisant.')
  } finally {
    await rm(next, { force: true })
  }
}
