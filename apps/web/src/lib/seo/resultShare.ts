import { absoluteUrl, SITE_NAME } from './config'

export function resultShare(summary: string, path: string, note: string) {
  const url = absoluteUrl(path)
  const text = [note.trim(), summary].filter(Boolean).join('\n')
  const message = text + '\n' + url
  return {
    native: { title: SITE_NAME, text, url },
    message,
    x: 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text, url }),
    whatsapp: 'https://wa.me/?' + new URLSearchParams({ text: message }),
  }
}

export async function sendResult(
  payload: ReturnType<typeof resultShare>,
  device: Navigator,
  native: boolean,
) {
  if (native && device.share) {
    try {
      await device.share(payload.native)
      return 'shared'
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await device.clipboard.writeText(payload.message)
    return 'copied'
  } catch {
    return 'manual'
  }
}

type Model = { source: string; stance: number; response: number; steps: number; omitted: string }

export function scenarioQuery(chapter: number, model: Model) {
  return (
    '?' +
    new URLSearchParams({
      chapter: String(chapter),
      source: model.source,
      stance: model.stance > 0 ? 'for' : 'against',
      response: String(model.response),
      steps: String(model.steps),
      omit: model.omitted,
    })
  )
}
