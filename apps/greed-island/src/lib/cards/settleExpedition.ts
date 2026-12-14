import type { Point } from '../terrain'
import type { Book } from './book'
import { settleField } from './effects/play'
import type { CardStage } from './effects/stage'
import { settleRivalLife } from './rivalLife'
import { settleBombers } from './bomberStory'
import { besideRoadRival, settleRoadAttack } from './rivalRoad'

export function hasRoadOffers(book: Book, position: Point, now: number) {
  return (
    besideRoadRival(book, 'nara', { position, now }) ||
    besideRoadRival(book, 'soren', { position, now })
  )
}

export function settleExpedition({
  book,
  now,
  stage,
  exploring,
  road,
}: {
  book: Book
  now: number
  stage?: CardStage
  exploring: boolean
  road?: Point
}) {
  if (exploring) settleRivalLife(book, now)
  const field = settleField(book, now, stage)
  if (!exploring || book.outside) return field
  return (
    settleBombers(book, now) ||
    (road ? settleRoadAttack({ book, position: road, stage, now }) : '') ||
    field
  )
}
