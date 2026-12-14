import { meet, reward } from '../activities'
import { monsters } from './encounters'
import { radioRatAction } from './radioRat'
import { creatureTrial } from './creatureTrials'
import { genthruRockAction } from './genthruRock'
import { type Book, type Material } from '../book'
import { cardsByNumber } from '../catalogue'
import { materialPlaces } from '../locations'
import {
  dispelWithNecklace,
  equipObject,
  isUsable,
  isWearable,
  objectLabel,
  useObject,
  type ObjectContext,
} from '../objects'
import { sectorEntry } from '../../sectorAtlas'
import { residentAction } from '../../townResidents'
import { followSeaPassage } from './places'
import { effectsOf } from './registry'
import { closeWorldChoice, openWorldChoice, spatialOptions } from './worldChoices'
import { needsLocal, performEffect } from './perform'
import { remainingTime, type FieldProp } from './state'
import { storeInScene } from './stage'
import { settledJob } from './materialPresentation'
import { waitInField, type Action, type Input } from './play'

type FieldContext = Omit<ObjectContext, 'target' | 'detail' | 'material'>
type WorldAction = { label: string; run: () => string | void }

const fieldTargeting: Record<string, { first: string; prompt: string }> = {
  '083': {
    first: 'card',
    prompt: 'Présente une de tes cartes, puis vise-la avec l’Épée de vérité.',
  },
  '084': { first: 'card', prompt: 'Vise la carte présentée pour la toucher avec le collier.' },
  '096': { first: 'card', prompt: 'Présente la carte dont le serpent doit se nourrir.' },
  '030': { first: 'actor', prompt: 'Désigne la personne assise à qui demander cette faveur.' },
  '064': { first: 'actor', prompt: 'Désigne le joueur auquel proposer le philtre.' },
  '074': { first: 'actor', prompt: 'Approche-toi de la personne choisie.' },
  '079': { first: 'actor', prompt: 'Désigne la personne à qui remettre le diamant.' },
  '082': { first: 'actor', prompt: 'Désigne la personne dont le bâton jugera les actes.' },
  '088': { first: 'actor', prompt: 'Désigne le joueur à portée du marteau.' },
  '092': { first: 'actor', prompt: 'Désigne la personne à qui remettre la moitié du billet.' },
  '094': { first: 'actor', prompt: 'Désigne le joueur à portée de l’épée.' },
  '060': { first: 'lost', prompt: 'Désigne un objet déposé depuis au moins un mois.' },
  '036': { first: 'broken', prompt: 'Choisis un objet cassé dans le décor.' },
  '097': { first: 'object', prompt: 'Vise un objet matérialisé dans le décor.' },
  '13332': { first: 'pair', prompt: 'Choisis les deux objets à relier dans le décor.' },
  '711': { first: 'object', prompt: 'Choisis un objet que le rat déplacera.' },
}
export type WorldTarget = {
  source: FieldProp
  first?: FieldProp
  input?: { option: number; label: string; fields: Input[] }
}

export function aimFrom(artifact: FieldProp): WorldTarget | undefined {
  return artifact.id && fieldTargeting[artifact.id] ? { source: artifact } : undefined
}

export function aimPrompt(aim: WorldTarget) {
  return aim.first
    ? 'Choisis le second objet à relier.'
    : (fieldTargeting[aim.source.id ?? '']?.prompt ?? '')
}

type AimResult = { aim?: WorldTarget; error?: string; target?: string; detail?: string }

export function aimAt(book: Book, aim: WorldTarget, target: FieldProp): AimResult {
  if (target.key === aim.source.key || target.key === aim.first?.key) return {}
  const mode = fieldTargeting[aim.source.id ?? '']?.first
  if (mode === 'card') return aimAtCard(target)
  if (mode === 'actor') return chooseActor(target)
  if (mode === 'lost') return aimAtLost(book, target)
  if (target.key < 0) return {}
  return aimAtObject(book, aim, { target, mode })
}

function aimAtLost(book: Book, target: FieldProp): AimResult {
  return book.field.props.some(({ key }) => key === target.key)
    ? { target: String(target.key), detail: '' }
    : { error: 'Désigne un objet déposé dans le monde.' }
}

function chooseActor(artifact: FieldProp) {
  return artifact.actor
    ? { target: artifact.actor, detail: '' }
    : { error: 'Désigne un joueur présent dans la scène.' }
}

function aimAtCard(target: FieldProp) {
  return target.copyKey
    ? { target: String(target.copyKey), detail: '' }
    : { error: 'Présente d’abord une carte en main.' }
}

function aimAtObject(
  book: Book,
  aim: WorldTarget,
  { target, mode }: { target: FieldProp; mode?: string },
) {
  if (mode === 'broken' && book.field.fields[`repair:${target.key}`] !== 'cassé')
    return { error: 'Choisis un objet cassé.' }
  if (!book.material.some(({ key, used }) => key === target.key && !used))
    return { error: 'Choisis un objet matérialisé.' }
  if (mode === 'pair' && !aim.first) return { aim: { ...aim, first: target } }
  if (aim.source.id === '097') return cameraTarget(book, aim, target)
  return { target: String(target.key), detail: String(aim.first?.key ?? '') }
}

function cameraTarget(book: Book, aim: WorldTarget, target: FieldProp) {
  const scale = book.field.fields[`échelle:${aim.source.key}`] ?? '1'
  return { target: scale, detail: String(target.key) }
}

const preferred: Record<string, number> = {
  '002': 0,
  '005': 0,
  '019': 0,
  '036': 0,
  '097': 1,
  '21449': 1,
  '13669': 1,
  '21132': 1,
  '21761': 0,
  '21983': 0,
}

const toggleActions: Record<string, (book: Book, key: number) => boolean> = {
  '019': (book) => Boolean(book.field.conditions.astral),
  '035': (book, key) => Boolean(book.field.fields[`compagnon:${key}`]),
  '080': (book) => Boolean(book.field.conditions.levitation),
  '091': (book) => Boolean(book.field.fields.vehicule),
  '12458': (book, key) => Boolean(book.field.fields[`chrono:${key}`]),
  '049': (book, key) => Boolean(book.field.fields[`compagnon:${key}`]),
  '12322': (book) => Boolean(book.field.conditions.lampe),
  '15979': vesselIsFull,
  '15980': vesselIsFull,
}

function vesselIsFull(book: Book, key: number) {
  return book.field.fields[`récipient:${key}`] === 'Plein'
}

function contextualIndex({ book, material }: ObjectContext) {
  const test = toggleActions[material.id]
  return test ? Number(test(book, material.key)) : (preferred[material.id] ?? 0)
}

function collect(context: FieldContext, artifact: FieldProp): WorldAction {
  const id = artifact.id!
  const imposed = cardsByNumber.get(id)?.category === 'specified'
  const storage =
    imposed && !context.book.specified.some((item) => item.id === id) ? 'specified' : 'free'
  return {
    label: `Ramasser · ${artifact.name}`,
    run: () => storeInScene(context, artifact, storage),
  }
}

function targetAction(artifact: FieldProp, begin: (aim: WorldTarget) => void) {
  const aim = aimFrom(artifact)
  if (!aim) return
  const label =
    {
      '083': 'Éprouver la carte présentée',
      '084': 'Toucher une carte avec le collier',
      '096': 'Nourrir le serpent',
    }[artifact.id as '083' | '084' | '096'] ?? effectForTarget(artifact.id)?.label
  if (label) return { label, run: () => begin(aim) }
}

function effectForTarget(id?: string) {
  return id === '097' ? effectsOf(id)[1] : id ? effectsOf(id)[0] : undefined
}

export function completeAim(
  context: FieldContext,
  aim: WorldTarget,
  input: { target: string; detail: string },
) {
  const sourceKey = aim.source.materialKey ?? aim.source.key
  const material = context.book.material.find(({ key }) => key === sourceKey)
  if (!material) return ''
  const at = { ...context, material, ...input, stage: stageAtArtifact(context, aim.source) }
  if (material.id === '096') return useObject(at)
  if (material.id === '084') {
    const copy = context.book.free.find(({ key }) => key === Number(input.target))
    return copy ? dispelWithNecklace({ ...at, copy }) : 'Place la carte à purifier en poche libre.'
  }
  const effect = aim.input ? effectsOf(material.id)[aim.input.option] : effectForTarget(material.id)
  return effect ? performEffect(at, effect) : ''
}

function stageAtArtifact(context: FieldContext, artifact: FieldProp) {
  if (!context.stage) return
  const { stage } = context
  const placement = artifact.placement ?? { point: artifact.point, sector: stage.locate().sector }
  return {
    ...stage,
    locate: (reach?: number) =>
      reach === undefined ? { ...placement, point: { ...placement.point } } : stage.locate(reach),
  }
}

function materialContext(
  context: FieldContext,
  material: Material,
  artifact: FieldProp,
): ObjectContext {
  return { ...context, material, target: '', detail: '', stage: stageAtArtifact(context, artifact) }
}

function actionAt(context: ObjectContext, effect: Action | undefined) {
  if (!effect || effect.fields?.length) return
  if (
    needsLocal(context.material.id, effect) &&
    materialPlaces[context.material.id] !== context.site
  )
    return
  return { label: effect.label, run: () => performEffect(context, effect) }
}

function enter(context: ObjectContext, id: string | undefined) {
  if (!id || id === context.site) return
  const name = sectorEntry(id)?.name
  if (name) return { label: `Entrer · ${name}`, run: () => context.visitSite(id) }
}

function primaryAction(
  context: ObjectContext,
  artifact: FieldProp,
  begin: (aim: WorldTarget) => void,
) {
  const { material } = context
  const id = material.id
  if (artifact.station === 'cure') return actionAt(context, effectsOf('084')[0])
  if (artifact.station === 'return') return actionAt(context, effectsOf('005')[1])
  if (id !== '002' && id !== '057') {
    const entrance = enter(context, materialPlaces[id])
    if (entrance) return entrance
  }
  return handsOnAction(context, artifact, begin)
}

const sceneInputs: Record<string, { target: string; detail: string }> = {
  '021': { target: 'Paroi', detail: 'Profonde' },
  '056': { target: '', detail: 'Photo' },
  '093': { target: '', detail: '' },
  '12354': { target: '', detail: '' },
}

function useInPlace(context: ObjectContext, effect: Action | undefined) {
  const values = sceneInputs[context.material.id]
  if (!effect || !values) return
  if (
    needsLocal(context.material.id, effect) &&
    materialPlaces[context.material.id] !== context.site
  )
    return
  if (context.material.id === '021' && context.book.field.conditions.rayons)
    return {
      label: 'Retirer les lunettes à rayons X',
      run: () => {
        delete context.book.field.conditions.rayons
        return 'Les lunettes sont retirées.'
      },
    }
  return { label: effect.label, run: () => performEffect({ ...context, ...values }, effect) }
}

function handsOnAction(
  context: ObjectContext,
  artifact: FieldProp,
  begin: (aim: WorldTarget) => void,
) {
  const { material } = context
  const id = material.id
  const waiting = waitHere(context)
  if (waiting) return waiting
  if (isWearable(id) && !context.book.equipped.includes(id))
    return { label: `Équiper · ${artifact.name}`, run: () => equipObject(context) }
  if (isUsable(id) && id !== '096')
    return { label: objectLabel(id)!, run: () => useObject(context) }
  const targeted = targetAction(artifact, begin)
  if (targeted) return targeted
  return handsOnEffect(context, artifact, begin)
}

function handsOnEffect(
  context: ObjectContext,
  artifact: FieldProp,
  begin: (aim: WorldTarget) => void,
) {
  const option = contextualIndex(context)
  const effect = effectsOf(context.material.id)[option]
  if (spatialOptions(effect))
    return { label: effect!.label, run: () => openWorldChoice(context, option) }
  return (
    useInPlace(context, effect) ??
    actionAt(context, effect) ??
    inputOnObject({ context, effect, option, artifact }, begin)
  )
}

function inputOnObject(
  {
    context,
    effect,
    option,
    artifact,
  }: {
    context: ObjectContext
    effect?: Action
    option: number
    artifact: FieldProp
  },
  begin: (aim: WorldTarget) => void,
) {
  if (!effect?.fields?.length) return
  if (
    needsLocal(context.material.id, effect) &&
    materialPlaces[context.material.id] !== context.site
  )
    return
  const input = { option, label: effect.label, fields: effect.fields }
  return { label: effect.label, run: () => begin({ source: artifact, input }) }
}

function waitHere(context: ObjectContext) {
  const job = context.book.field.jobs.find(({ key }) => key === context.material.key)
  if (!job) return
  const remaining = () => job.due - context.book.field.offset - Date.now()
  return {
    label: `Attendre ici · ${remainingTime(remaining())}`,
    run: () => {
      const result = waitInField(context.book, remaining())
      if (result && !context.book.field.jobs.includes(job)) settledJob(context, job)
      return result
    },
  }
}

function actorAction(context: FieldContext, artifact: FieldProp): WorldAction | undefined {
  if (artifact.actor)
    return {
      label: `Aborder · ${artifact.name}`,
      run: () => meet(context.book, artifact.actor!),
    }
  if (!artifact.wild) return
  if (artifact.id === '711') return radioRatAction(context, artifact)
  const creature = monsters.find(({ id }) => id === artifact.id)
  if (!creature) return
  return { label: creature.response, run: () => acquireAtArtifact(context, artifact, creature.id) }
}

function acquireAtArtifact(context: FieldContext, artifact: FieldProp, id: string) {
  const now = Date.now()
  const result = reward(context.book, id, now)
  if (!result.startsWith(id)) return result
  const pending = context.book.pending.at(-1)!
  pending.placement = artifact.placement ?? { point: { ...artifact.point } }
  context.stage?.emit('gain', id, { from: pending.placement })
  return result
}

function immediateArtifactAction(
  context: FieldContext,
  artifact: FieldProp,
): WorldAction | undefined {
  const { id } = artifact
  if (artifact.source === 'genthru:corde')
    return {
      label: 'Actionner la corde · Faire tomber le gros rocher',
      run: () => genthruRockAction(context),
    }
  if (artifact.station === 'gather' && id)
    return {
      label: `Convertir · ${artifact.name}`,
      run: () => acquireAtArtifact(context, artifact, id),
    }
  if (artifact.copyKey)
    return {
      label: `Reprendre · ${artifact.name}`,
      run: () => {
        context.book.field.props = context.book.field.props.filter(
          ({ key }) => key !== artifact.key,
        )
        return 'La carte est rangée.'
      },
    }
  const pending = context.book.pending.find(({ key }) => key === artifact.key)
  if (pending) return collect(context, artifact)
}

export function actionForArtifact(
  context: FieldContext,
  artifact: FieldProp,
  begin: (aim: WorldTarget) => void,
) {
  if (context.book.outside) return
  const encounter =
    residentAction(context.book, artifact, context.position) ??
    creatureTrial(context, artifact, () => acquireAtArtifact(context, artifact, artifact.id!))
  if (encounter) return encounter
  if (artifact.actor || artifact.wild) return actorAction(context, artifact)
  const immediate = immediateArtifactAction(context, artifact)
  if (immediate) return immediate
  const key = artifact.materialKey ?? artifact.key
  const material = context.book.material.find((item) =>
    artifact.passage ? item.id === '002' && !item.used : item.key === key && !item.used,
  )
  if (!material) return
  const at = materialContext(context, material, artifact)
  const choice = artifact.choice
  if (choice)
    return {
      label: `Choisir · ${artifact.name}`,
      run() {
        const effect = effectsOf(at.material.id)[choice.option]
        if (!effect) return ''
        closeWorldChoice(at.book)
        return performEffect({ ...at, target: choice.value }, effect)
      },
    }
  if (artifact.passage)
    return {
      label: `Emprunter · ${artifact.passage}`,
      run: () => followSeaPassage({ ...at, target: artifact.passage! }),
    }
  return primaryAction(at, artifact, begin)
}

const secondary: Record<string, number> = {
  '000': 1,
  '007': 1,
  '013': 1,
  '021': 0,
  '023': 1,
  '024': 1,
  '051': 1,
  '052': 1,
  '056': 0,
  '059': 1,
  '076': 1,
  '078': 1,
  '091': 0,
  '093': 0,
  '12458': 0,
}

const alternateLabels: Record<string, string> = {
  '021': 'Choisir la matière et la profondeur',
  '056': 'Choisir la date et le tirage',
  '093': 'Chercher un souvenir',
}

function secondaryEffect(id: string, option: number) {
  const effect = effectsOf(id)[option]
  const label = alternateLabels[id]
  return label && effect ? { ...effect, label } : effect
}

export function alternateArtifact(
  context: FieldContext,
  artifact: FieldProp,
  begin: (aim: WorldTarget) => void,
) {
  const material = context.book.material.find(
    ({ key, used }) => key === (artifact.materialKey ?? artifact.key) && !used,
  )
  if (!material || context.book.outside) return
  const at = materialContext(context, material, artifact)
  if (material.id === '097') return changeScale(at)
  const option = secondary[material.id]
  if (option === undefined || !alternateAvailable(at)) return
  const effect = secondaryEffect(material.id, option)
  if (spatialOptions(effect)) return { label: effect.label, run: () => openWorldChoice(at, option) }
  return actionAt(at, effect) ?? inputOnObject({ context: at, effect, option, artifact }, begin)
}

function alternateAvailable({ book, material }: ObjectContext) {
  const field = book.field
  const job = field.jobs.find(({ key }) => material.key === key)
  if (material.id === '007') return job && job.due - Date.now() - field.offset > 7 * 86_400_000
  if (material.id === '024') return Boolean(field.fields[`documentaire:${material.key}`])
  if (material.id === '051') return (material.uses ?? 0) >= 3
  if (['076', '078'].includes(material.id)) return Boolean(material.uses)
  if (material.id === '091') return Boolean(field.fields.vehicule)
  if (material.id === '12458') return Boolean(field.fields[`chrono:${material.key}`])
  return true
}

function changeScale({ book, material }: ObjectContext) {
  const key = `échelle:${material.key}`
  const choices = ['0.5', '1', '2']
  const next = choices[(choices.indexOf(book.field.fields[key] ?? '1') + 1) % choices.length]
  return {
    label: `Échelle de la photo · ×${book.field.fields[key] ?? '1'}`,
    run() {
      book.field.fields[key] = next
      return `Le réglage de l’objectif passe à ×${next}.`
    },
  }
}
