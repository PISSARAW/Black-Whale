import { belowLimit, changeBalance, convert, freeCapacity, storageTime, type Book } from '../book'
import { titleOf } from '../catalogue'
import { waitInField } from '../effects/play'
import type { CardStage } from '../effects/stage'
import { gameTime, type FieldProp } from '../effects/state'
import { questsById } from './catalogue'
import { runExercise } from './exercises'
import { forestCard, forestChallengeAt, forestLead } from './sorenForest'
import type { PilotLeg, Quest } from './steps'

export type QuestProgress = {
  index: number
  due?: number
  rewardKey?: number
  journeys?: PilotLeg[]
}
export type ProgressAtSite = { progress?: QuestProgress; step?: Quest['steps'][number] }

export function restoreQuests(input: Record<string, unknown>) {
  const progress: Record<string, QuestProgress> = {}
  for (const [id, value] of Object.entries(input)) {
    const quest = questsById.get(id)
    if (!quest || !value || typeof value !== 'object') continue
    const saved = value as Partial<QuestProgress>
    if (
      typeof saved.index !== 'number' ||
      !Number.isInteger(saved.index) ||
      saved.index < 0 ||
      saved.index > quest.steps.length
    )
      continue
    const state: QuestProgress = { index: saved.index }
    const restoreTimers = () => {
      const current = quest.steps[state.index]
      if (
        (current?.kind === 'wait' || current?.deadline) &&
        Number.isSafeInteger(saved.due) &&
        saved.due! > 0
      ) {
        state.due = saved.due
      }
      if (
        state.index === quest.steps.length &&
        Number.isSafeInteger(saved.rewardKey) &&
        saved.rewardKey! > 0
      ) {
        state.rewardKey = saved.rewardKey
      }
    }
    restoreTimers()
    const restoreManifest = () => {
      if (id === '041' && Array.isArray(saved.journeys))
        state.journeys = [
          ...new Set(saved.journeys.filter((leg) => leg === 'accompanied' || leg === 'return')),
        ]
    }
    restoreManifest()
    progress[id] = state
  }
  return progress
}

export function questProgress(book: Book, quest: Quest): ProgressAtSite {
  const progress = book.quests[quest.id]
  return { progress, step: quest.steps[progress?.index ?? 0] }
}

export function questAt(book: Book, quest: Quest, site: string) {
  const { progress, step } = questProgress(book, quest)
  if (step) return step.site === site
  return (
    quest.steps.at(-1)?.site === site &&
    (!progress?.rewardKey || Boolean(expiredReward(book, quest)))
  )
}

export function beginQuest(book: Book, quest: Quest, site: string) {
  if (book.outside || quest.steps[0].site !== site || book.quests[quest.id]) return ''
  book.quests[quest.id] = { index: 0 }
  return `Quête ouverte · ${titleOf(quest.id)}.`
}

export function recordPilotJourney(
  book: Book,
  spell: string,
  { from, target, followers = 0 }: { from: string | undefined; target: string; followers?: number },
) {
  const progress = book.quests['041']
  if (!progress) return
  const accompanied =
    progress.index === 2 && spell === '1039' && from === '12' && target === '18' && followers > 0
  const returned = progress.index === 3 && spell === '1009' && from === '18' && target === '13'
  const recordLeg = () => {
    if (accompanied || returned) {
      const leg: PilotLeg = accompanied ? 'accompanied' : 'return'
      progress.journeys = [...new Set([...(progress.journeys ?? []), leg])]
    }
  }
  recordLeg()
}

export function clearQuestMarkers(book: Book) {
  book.field.props = book.field.props.filter(({ quest }) => !quest)
}

function nextStep(book: Book, quest: Quest, { now, message }: { now: number; message?: string }) {
  const state = book.quests[quest.id]
  state.index++
  const next = quest.steps[state.index]
  const duration = next?.kind === 'wait' ? next.duration : next?.deadline?.duration
  state.due = duration === undefined ? undefined : gameTime(book.field, now) + duration
  clearQuestMarkers(book)
  const status = next ? 'Étape validée.' : 'Épreuve terminée. La carte peut être convertie.'
  return message ? `${message} ${status}` : status
}

export function solveQuestChoice(
  book: Book,
  quest: Quest,
  {
    site,
    index,
    option,
    now,
    stage,
  }: { site: string; index: number; option: number; now: number; stage?: CardStage },
) {
  const { progress, step } = questProgress(book, quest)
  if (book.outside || progress?.index !== index || step?.site !== site || step.kind !== 'choice')
    return ''
  const expired = checkDeadline(book, progress, { step, now })
  if (expired) return expired
  if (!step.options[option]?.correct)
    return 'Cet indice ne correspond pas. Tu peux reprendre l’essai.'
  return completeStep(book, quest, { step, now, stage })
}

export function doQuestAction(
  book: Book,
  quest: Quest,
  { site, index, now, stage }: { site: string; index: number; now: number; stage?: CardStage },
) {
  const { progress, step } = questProgress(book, quest)
  if (book.outside || progress?.index !== index || step?.site !== site || step.kind !== 'action')
    return ''
  const forestWarning = () => {
    if (quest.id === forestCard && forestChallengeAt(book, site))
      return 'Soren a trouvé le seuil avant toi. Retrouve-le pour voir son exemplaire.'
  }
  const proof = step.proof
  const missingJourney = () => {
    if (proof && 'journey' in proof && !progress.journeys?.includes(proof.journey))
      return 'Le trajet demandé ne figure pas encore au manifeste.'
  }
  const missingItem = () => {
    if (
      proof &&
      'id' in proof &&
      (!book.material.some(({ id, used, expired }) => id === proof.id && !used && !expired) ||
        (proof.form === 'equipped' && !book.equipped.includes(proof.id)))
    ) {
      return `Matérialise ${titleOf(proof.id)} avec Gain${proof.form === 'equipped' ? ', puis équipe cet objet' : ''}.`
    }
  }
  const finishAction = () => {
    if (step.cost && !changeBalance(book, -step.cost))
      return `Il faut ${step.cost} J et assez de poches pour la monnaie rendue.`
    const followsSoren = quest.id === forestCard && index === 0 && forestLead(book) === site
    const result = completeStep(book, quest, { step, now, stage })
    return followsSoren
      ? `${result} L’ancien t’apprend que Soren lui a demandé le même indice.`
      : result
  }
  return forestWarning() ?? missingJourney() ?? missingItem() ?? finishAction()
}

function checkDeadline(
  book: Book,
  progress: QuestProgress,
  { step, now }: { step: Quest['steps'][number]; now: number },
) {
  if (!step.deadline || progress.due === undefined || progress.due > gameTime(book.field, now))
    return ''
  progress.index = step.deadline.restart
  progress.due = undefined
  clearQuestMarkers(book)
  return 'Le délai est écoulé. Reviens au poste de départ de l’épreuve.'
}

function completeStep(
  book: Book,
  quest: Quest,
  { step, now, stage }: { step: Quest['steps'][number]; now: number; stage?: CardStage },
) {
  const result = step.exercise
    ? runExercise(book, step.exercise, { id: quest.id, site: step.site, now, stage })
    : undefined
  if (result && !result.ok) return result.message
  return nextStep(book, quest, { now, message: result?.message })
}

export function waitForQuest(
  book: Book,
  quest: Quest,
  { site, index, now }: { site: string; index: number; now: number },
) {
  const { progress, step } = questProgress(book, quest)
  if (book.outside || progress?.index !== index || step?.site !== site || step.kind !== 'wait')
    return ''
  progress.due ??= gameTime(book.field, now) + step.duration
  const remaining = progress.due - gameTime(book.field, now)
  if (remaining > 0) waitInField(book, remaining)
  return nextStep(book, quest, { now })
}

export function recordQuestPrize(
  book: Book,
  id: string,
  { kind, key }: { kind: 'slots' | 'contest'; key: number },
) {
  const quest = questsById.get(id)
  if (
    !quest ||
    quest.steps.length !== 1 ||
    quest.steps[0].kind !== kind ||
    book.quests[id]?.rewardKey ||
    !book.pending.some((copy) => copy.id === id && copy.key === key)
  )
    return
  book.quests[id] = { index: 1, rewardKey: key }
}

function expiredReward(book: Book, quest: Quest) {
  const key = book.quests[quest.id]?.rewardKey
  return book.material.find(
    (copy) => copy.key === key && copy.id === quest.id && copy.expired && !copy.used,
  )
}

export function claimQuest(book: Book, quest: Quest, { site, now }: { site: string; now: number }) {
  const { progress, step } = questProgress(book, quest)
  if (book.outside || !progress || step || quest.steps.at(-1)?.site !== site) return ''
  const expired = expiredReward(book, quest)
  if (progress.rewardKey && !expired) return 'Cette récompense a déjà été convertie.'
  const issueReward = () => {
    if (expired) {
      if (!belowLimit(book, quest.id) || book.pending.length >= freeCapacity)
        return 'Conversion impossible. Vérifie le plafond et les cartes en main.'
      book.material = book.material.filter(({ key }) => key !== expired.key)
      book.pending.push({ id: expired.id, key: expired.key, expires: now + storageTime })
    } else {
      if (!convert(book, quest.id, now))
        return 'Conversion impossible. Vérifie le plafond et les cartes en main.'
      progress.rewardKey = book.pending.at(-1)!.key
    }
    return `${quest.id} · ${titleOf(quest.id)}. Range la carte dans les 60 secondes.`
  }
  return issueReward()
}

export function placeQuestMarkers(
  book: Book,
  quest: Quest,
  { site, stage }: { site: string; stage: CardStage },
) {
  const { progress, step } = questProgress(book, quest)
  if (book.outside || !progress || step?.kind !== 'choice' || step.site !== site) return
  clearQuestMarkers(book)
  const markers: FieldProp[] = step.options.map(({ label }, option) => {
    const placement = stage.locate(2 + option * 1.35)
    return {
      key: -40_000 - Number(quest.id) * 10 - option,
      id: quest.id,
      form: 'document',
      placement,
      point: placement.point,
      name: label,
      size: 0.6,
      quest: { id: quest.id, site, index: progress.index, option },
    }
  })
  book.field.props.push(...markers)
}

export function readQuestMarker(
  book: Book,
  marker: NonNullable<FieldProp['quest']>,
  { site, now, stage }: { site: string | undefined; now: number; stage?: CardStage },
) {
  const quest = questsById.get(marker.id)
  if (!quest || site !== marker.site) return 'Ce repère appartient à une étape dans un autre lieu.'
  return solveQuestChoice(book, quest, {
    site,
    index: marker.index,
    option: marker.option,
    now,
    stage,
  })
}
