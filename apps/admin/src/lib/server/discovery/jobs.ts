import { fail } from '@sveltejs/kit'
import type { TheoryCandidate } from '@black-whale/database'
import { analysisConfig } from './analysis'
import { horizon } from './archive'
import { fullAnalysis } from './longAnalysis'
import { InputError, transcript } from './transcript'

type State = { key: string; running: boolean; message: string }
let last: State | undefined

export function progress(key: string) {
  return last?.key === key ? { ...last } : null
}

type Job = { row: TheoryCandidate; chapter: number; form: FormData }
export function enqueue(job: Job, save: (row: TheoryCandidate, data: string) => Promise<boolean>) {
  const { row, chapter, form } = job
  const key = row.key
  const config = analysisConfig(process.env)
  if (last?.running) return fail(409, { key, issue: 'Une analyse intégrale est déjà en cours.' })
  if (
    !config ||
    row.state === 'dismissed' ||
    !chapter ||
    horizon(String(chapter)) !== chapter ||
    form.get('authorized') !== 'yes'
  )
    return fail(400, { key, issue: 'Vérifiez le modèle, le chapitre et votre autorisation.' })
  const state: State = { key, running: true, message: 'Lecture de la source…' }
  last = state
  const update = (message: string) => {
    state.message = message
  }
  // Keep the full source in this worker only. Commit once, after all passages succeed.
  void transcript(form, key, process.env)
    .then((input) => fullAnalysis(input, { config, chapter, progress: update }))
    .then((data) => save(row, data))
    .then((saved) =>
      update(saved ? 'Analyse terminée.' : 'Piste modifiée entre-temps. Résultat ignoré.'),
    )
    .catch((error: unknown) =>
      update(
        error instanceof InputError
          ? error.message
          : 'Analyse interrompue ou réponse invérifiable. Brouillon précédent conservé.',
      ),
    )
    .finally(() => {
      state.running = false
      setTimeout(() => {
        if (last === state) last = undefined
      }, 600000).unref()
    })
  return { ok: true }
}
