import type { Config } from './sources'

export class InputError extends Error {}
const maxLength = 60000
export function sections(raw: string) {
  const text = raw.replace(/\s+/gu, ' ').trim()
  if (!text || text.length > maxLength)
    throw new InputError('Le texte doit contenir entre 1 et 60 000 caractères.')
  const result: string[] = []
  let start = 0
  while (start < text.length) {
    const limit = start + 3000
    const space = text.lastIndexOf(' ', limit)
    const cut = space >= start + 2500 ? space : limit
    const end = limit >= text.length ? text.length : cut
    result.push(text.slice(start, end))
    if (end === text.length) break
    start = end - 200
  }
  return result
}

export function captions(raw: string) {
  const lines = raw
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .split('\n')
  const result: string[] = []
  let cue = false
  for (const line of lines) {
    if (line.includes('-->')) {
      cue = true
      continue
    }
    if (!line.trim()) {
      cue = false
      continue
    }
    if (!cue) continue
    const text = line.replace(/<[^>]*>/g, '').trim()
    if (text && text !== result.at(-1)) result.push(text)
  }
  return result.join(' ')
}

async function read(url: string, init: RequestInit) {
  const response = await fetch(url, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(180000),
  })
  if (!response.ok || !response.body)
    throw new InputError('Accès à la transcription refusé ou service indisponible.')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) return text + decoder.decode()
    text += decoder.decode(value, { stream: true })
    if (text.length > 1000000) {
      await reader.cancel()
      throw new InputError('Réponse de transcription trop longue.')
    }
  }
}

type Track = { id: string; snippet: { language: string; status: string; videoId: string } }
async function youtube(key: string, env: Config) {
  const video = key.match(/^YouTube:([\w-]{11})$/)?.[1]
  if (!video || !env.THEORY_YOUTUBE_OAUTH_TOKEN) throw new InputError('Accès YouTube OAuth requis.')
  const headers = { Authorization: 'Bearer ' + env.THEORY_YOUTUBE_OAUTH_TOKEN }
  const root = 'https://youtube.googleapis.com/youtube/v3/captions'
  const response = await read(root + '?part=snippet&videoId=' + video, { headers })
  const { items } = JSON.parse(response) as { items: Track[] }
  const available = items.filter(
    (t) => t.snippet.videoId === video && t.snippet.status === 'serving',
  )
  const track =
    available.find((t) => t.snippet.language === 'fr') ??
    available.find((t) => t.snippet.language === 'en') ??
    available[0]
  if (!track) throw new InputError('Pas de piste YouTube accessible. Importez un fichier autorisé.')
  return captions(await read(root + '/' + encodeURIComponent(track.id) + '?tfmt=srt', { headers }))
}

async function transcribe(file: File, env: Config) {
  const endpoint = env.THEORY_WHISPER_URL
  if (!endpoint || !/^https?:\/\//.test(endpoint))
    throw new InputError('Service de transcription audio non configuré.')
  const ext = file.name.match(/\.(mp3|wav|m4a|mp4|ogg|flac|webm)$/i)?.[1]
  if (!ext || file.size > 24000000)
    throw new InputError('Format non accepté ou fichier supérieur à 24 Mo.')
  const body = new FormData()
  body.set('file', file, 'media.' + ext)
  body.set('model', env.THEORY_WHISPER_MODEL || 'whisper-1')
  body.set('response_format', 'json')
  const headers = new Headers()
  if (env.THEORY_WHISPER_TOKEN) headers.set('Authorization', 'Bearer ' + env.THEORY_WHISPER_TOKEN)
  const { text } = JSON.parse(await read(endpoint, { method: 'POST', headers, body }))
  if (typeof text !== 'string') throw new InputError('Transcription audio invalide.')
  return text
}

async function uploaded(file: File, env: Config) {
  const ext = file.name.split('.').at(-1)?.toLowerCase()
  if (!['txt', 'srt', 'vtt'].includes(ext ?? ''))
    return { source: 'Transcription audio', text: await transcribe(file, env) }
  if (file.size > 1000000) throw new InputError('Fichier texte supérieur à 1 Mo.')
  const raw = await file.text()
  return { source: 'Fichier importé', text: ext === 'txt' ? raw : captions(raw) }
}

export async function transcript(form: FormData, key: string, env: Config) {
  if (form.get('authorized') !== 'yes') throw new InputError('Autorisation requise.')
  if (form.get('mode') === 'youtube')
    return { source: 'Sous-titres YouTube', text: await youtube(key, env) }
  const file = form.get('media')
  if (file && typeof file !== 'string' && file.size) return uploaded(file, env)
  return { source: 'Texte fourni', text: String(form.get('content') ?? '') }
}
