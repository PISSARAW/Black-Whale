import type { PrismaClient } from '@prisma/client'
import { applyChapterScenes } from './apply.js'
import { JUSTICE_HEARING } from './chapter-410.js'
import { CHAPTER_415 } from './chapter-415.js'
import { CHAPTER_416 } from './chapter-416.js'
import { CHAPTER_417 } from './chapter-417.js'
import { CHAPTER_418 } from './chapter-418.js'
import { CHAPTER_419 } from './chapter-419.js'
import { CHAPTER_420 } from './chapter-420.js'

export async function compileChapters(prisma: PrismaClient) {
  const applied = []
  for (const declaration of [
    JUSTICE_HEARING,
    CHAPTER_415,
    CHAPTER_416,
    CHAPTER_417,
    CHAPTER_418,
    CHAPTER_419,
    CHAPTER_420,
  ]) {
    applied.push({
      chapter: declaration.chapter,
      ...(await applyChapterScenes(prisma, declaration)),
    })
  }
  return applied
}
