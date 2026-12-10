import { settleVouchers } from './cards/activities'
import { expire } from './cards/book'
import { keepMoving } from './cards/effects/encounters'
import { settleField } from './cards/effects/play'
import type { SpellContext } from './cards/spellContext'

export function tickExpeditionCards(
  context: Omit<SpellContext, 'copy' | 'target' | 'detail'>,
  report: (message: string) => void,
) {
  const { book, now, stage } = context
  const elapsed = expire(book, now)
  if (elapsed) report(elapsed)
  if (!book.outside) report(settleVouchers(book))
  const finished = settleField(book, now, stage)
  if (finished) report(finished)
  report(keepMoving(context))
}
