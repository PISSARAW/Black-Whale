import { participantPosition } from './worldActors'
import type { ObjectContext } from '../objects'
import type { Course, FieldState } from './state'
import type { CardStage, Placement } from './stage'

const groups = {
  gate: '000 001 002 005 027 029 057 110 266',
  liquid: '003 004 006 008 14170 15979 15980 21761',
  growth: '009 007 050 21229 21244 21673',
  paper: '010 012 013 023 031 034 093 100 101 102 607',
  machine: '011 020 024 028 036 055 056 058 059 060 061 062 12354 12458',
  apparition:
    '015 016 017 018 019 022 030 035 047 049 051 053 054 092 163 263 527 585 598 673 697 711 10388',
  dose: '032 033 048 064 065 066 067 068 069 070 071 072 077 18232',
  egg: '037 038 039 040 041 042 043 044 045',
  harvest: '046 052 098',
  meal: '063 099 1217 21983 21987',
  jewel: '021 025 073 074 075 076 078 079 080 081 12322 13596',
  impact:
    '014 082 083 084 085 086 087 088 089 090 094 095 21449 25003 25008 13221 13332 13669 16445 18790 21132 23665 23669 23670',
  construct: '091 097',
  rest: '026 17421 17423',
  snake: '096',
} as const

export type MaterialMotion = keyof typeof groups
export const materialMotions = new Map(
  (Object.entries(groups) as [MaterialMotion, string][]).flatMap(([motion, list]) =>
    list.split(' ').map((id) => [id, motion] as const),
  ),
)

export type MaterialPresentation = {
  motion: MaterialMotion
  card?: string
  phase: 'use' | 'equip' | 'finish'
  action: string
  result?: string
  output?: [string, number]
  subject?: string
  to?: Placement
  broken?: boolean
  count?: number
}

export function materialSnapshot({ book, material }: ObjectContext) {
  return {
    stock: { ...book.field.stock },
    state: JSON.stringify([book, material]),
  }
}

function socialDestination({ book, target, stage }: ObjectContext) {
  const local = stage?.locate()
  if (local?.sector) return
  const targetId = target.split('/')[1] ?? target
  const point = targetId ? participantPosition(book, targetId) : undefined
  return point ? { point } : undefined
}

function destination(context: ObjectContext) {
  const { book, target, detail, material } = context
  if (['028', '030', '064', '074', '079', '092'].includes(material.id))
    return socialDestination(context)
  const prop = book.field.props.findLast(
    ({ key }) => key === Number(detail || target) || key === -2_000 - material.key,
  )
  const card = book.pending.findLast(({ id, placement }) => id === '1015' && placement)
  if (material.id === '096') return card?.placement
  if (material.id === '091')
    return book.field.props.find(({ key }) => key === material.key)?.placement
  return prop?.placement
}

export function emitMaterial(
  context: ObjectContext,
  event: {
    action: string
    result?: string
    phase?: MaterialPresentation['phase']
    subject?: string
  },
  where: { from?: Placement; before?: Record<string, number> } = {},
) {
  const { book, material, stage } = context
  const motion = materialMotions.get(material.id)
  if (!stage || !motion) return
  const output =
    where.before &&
    Object.entries(book.field.stock).find(([key, amount]) => amount > (where.before?.[key] ?? 0))
  const { phase = 'use' } = event
  stage.emit('use', material.id, {
    from: where.from,
    item: {
      motion,
      ...event,
      phase,
      output: output && [output[0], output[1] - (where.before?.[output[0]] ?? 0)],
      to: destination(context),
      count: material.id === '022' ? material.uses : undefined,
      broken: book.field.fields[`repair:${material.key}`] === 'cassé',
    },
  })
}

export function equipmentStage({ stage, material }: ObjectContext): CardStage | undefined {
  if (!stage) return
  return {
    ...stage,
    emit(kind, id, presentation) {
      stage.emit(kind, id, {
        ...presentation,
        item: {
          card: material.id,
          motion: 'impact',
          phase: 'use',
          action: material.id,
          to: presentation?.spell?.target,
        },
      })
    },
  }
}

const eggTalents = [
  'athlétisme',
  'arts',
  'politique',
  'musique',
  'pilotage',
  'écriture',
  'jeu',
  'interprétation',
  'gestion',
]

function eggDisplay(field: FieldState, id: string, busy: boolean) {
  const talent = eggTalents[Number(id) - 37]
  if (field.fields[`talent:${talent}`]) return 'hatched'
  if (busy) return 'incubating'
}

function beetleDisplay(field: FieldState, key: number) {
  if (!field.fields[`compagnon:${key}`]) return
  const emergence = Number(field.fields[`lucane:${key}`])
  const elapsed = Date.now() + field.offset - emergence
  return elapsed >= 0 && elapsed < 3_600_000 ? 'swarm' : 'colony'
}

const growthCompanions = new Set(['050', '051'])

export function jobDisplay(field: FieldState, id: string | undefined, key: number) {
  if (!id) return
  const busy = field.jobs.some((job) => job.key === key)
  if (materialMotions.get(id) === 'egg') return eggDisplay(field, id, busy)
  if (id === '047' && field.conditions.repos) return 'sleep'
  if (id === '053') return beetleDisplay(field, key)
  if (growthCompanions.has(id)) return field.fields[`compagnon:${key}`]
  if (id === '052' && field.fields[`quotidien:${key}`]) return 'empty'
  return busy ? 'working' : undefined
}

export function settledJob({ book, stage }: Pick<ObjectContext, 'book' | 'stage'>, job: Course) {
  const material = book.material.find(({ key }) => key === job.key)
  const motion = material && materialMotions.get(material.id)
  if (!stage || !motion) return
  const from =
    job.delivery?.placement ??
    book.field.props.find(({ key }) => key === job.key)?.placement ??
    material.placement
  stage.emit('use', material.id, {
    from,
    item: {
      motion,
      phase: 'finish',
      action: job.label,
      subject: job.value,
      output: job.event.startsWith('stock:') ? [job.event.slice(6), job.amount ?? 1] : undefined,
    },
  })
}
