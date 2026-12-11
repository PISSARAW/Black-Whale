import type { EncounterFrame } from './nenEncounter'

export function sceneTiming(view: EncounterFrame, now: number, reduced: boolean) {
  const time = reduced ? 0 : now * 0.001
  const age = view.reaction ? (now - view.reaction.at) / 1000 : Infinity
  const active = view.started !== undefined
  const reacting = age < 1.15
  const impact = reacting ? (reduced ? 0.85 : Math.sin(Math.PI * Math.min(1, age / 1.15))) : 0
  const ready = active && !reacting
  const opening = reacting ? impact : ready ? 0.38 : 0
  return { time, age, active, reacting, impact, ready, opening }
}

type Timing = ReturnType<typeof sceneTiming>

export function sceneFrame(view: EncounterFrame, timing: Timing, lesson: string) {
  const { active, reacting } = timing
  const punching = ['ko', 'jajanken', 'renforcement', 'shu'].includes(lesson)
  const tracking = ['repere-gyo', 'creatures'].includes(lesson)
  const spell = tracking || ['gyo', 'transformation'].includes(lesson)
  const reading = lesson === 'gyo' && view.number !== undefined
  const inv = lesson === 'emission' && (active || reacting)
  const plainer = ['rope', 'binolt'].includes(lesson) || inv
  return { ...timing, punching, tracking, spell, reading, inv, plainer }
}

export type SceneFrame = ReturnType<typeof sceneFrame>
