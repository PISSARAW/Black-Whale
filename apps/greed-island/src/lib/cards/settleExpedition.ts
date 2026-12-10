import type { Book } from './book'
import { settleField } from './effects/play'
import type { CardStage } from './effects/stage'
import { settleRivalLife } from './rivalLife'

export function settleExpedition({ book, now, stage, exploring }: {
  book: Book; now: number; stage?: CardStage; exploring: boolean
}) {
  if (exploring) settleRivalLife(book, now)
  return settleField(book, now, stage)
}
