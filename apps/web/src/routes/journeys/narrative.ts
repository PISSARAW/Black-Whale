import type { Stage } from './journeyReader'

export function previewTitle(stage: Stage) {
  return stage.note.preview ?? stage.title
}

export function comparison(stage: Stage, observer?: string) {
  if (!observer || stage.masked) return
  const alternate = stage.people.filter((p) => p.id !== observer && stage.note.personal[p.id])
  const witness = stage.cast.people.find((p) => p.witness)?.witness
  return alternate.find((p) => p.id === witness) ?? alternate[0]
}

export function narrative(stage: Stage, observer?: string) {
  if (!observer) return stage.text
  return stage.note.narration[observer] ?? stage.text
}
