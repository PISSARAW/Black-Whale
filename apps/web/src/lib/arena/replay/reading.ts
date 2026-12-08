import { admitsFighters, type FightReadingLimit } from '../../fighting/readingLimit'
import type { ArenaReplay, ReplayCommand } from './types'

function admitsCommand(action: ReplayCommand, limit: FightReadingLimit) {
  if (action.type === 'FIGHTING_MOVE') return admitsFighters(limit.fighters, [action.fighterId])
  if (action.type === 'HATSU' || action.type === 'PREPARE_HATSU')
    return (
      limit.hatsus == null ||
      (action.hatsuId !== undefined && limit.hatsus.includes(action.hatsuId))
    )
  return true
}

export function arenaReplayIsReadable(replay: ArenaReplay, limit: FightReadingLimit) {
  if (limit.chapter === null) return true
  const fighters = [replay.match.fighterId, replay.match.opponentFighterId].flatMap((id) =>
    id ? [id] : [],
  )
  return (
    admitsFighters(limit.fighters, fighters) &&
    replay.commands.every(({ action }) => admitsCommand(action, limit))
  )
}
