import type { RecordRow } from './records.server'
const origins: Record<string, string> = {
  'Examen · Anime 1999': 'anime',
  'Jeux vidéo': 'game',
  'Phantom Rouge': 'film',
  'Le passé d’Hisoka': 'spinOff',
}
export function origin(row: RecordRow) {
  if (['kurapika-1', 'Souvenirs de Kurapika'].includes(row.reading)) return 'special'
  return origins[row.group] ?? 'register'
}
// No free text, referrer parameters or offsite paths in reader-limited editions.
export function citation(row: RecordRow, cap: number | null) {
  if (cap !== null) return undefined
  try {
    const u = new URL(row.source)
    if (u.protocol !== 'https:' || u.username || u.password) return undefined
    return { host: u.hostname, url: u.href }
  } catch {
    return undefined
  }
}
