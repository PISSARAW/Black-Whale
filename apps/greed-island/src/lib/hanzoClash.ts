import { env } from '$env/dynamic/public'
import { challengeRange, duelCentre } from './duel'
import { distance } from './terrain'
import { restoreExpedition, type Expedition } from './island'

const clashFighters: Record<string, string> = {
  'biscuit-krueger': 'biscuit',
  'gon-freecss': 'gon',
  kurapika: 'kurapika',
  'leorio-paradinight': 'leorio',
  melody: 'melody',
}

const resultMessages = {
  player: 'Tu remportes le duel de Clash contre Hanzo.',
  opponent: 'Hanzo remporte le duel de Clash. Tu peux le défier à nouveau.',
  draw: 'Le duel de Clash contre Hanzo se termine sur une égalité.',
  left: 'Tu as quitté le duel de Clash contre Hanzo.',
}
const storageKey = 'greed-island:hanzo-clash'

function clashOrigin() {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  return (
    env.PUBLIC_CLASH_ORIGIN ?? (local ? 'http://localhost:3000' : 'https://exploreblackwhale.com')
  )
}

export function launchHanzoClash(expedition: Expedition, character: string): boolean {
  if (
    !Object.hasOwn(clashFighters, character) ||
    distance(expedition.position, duelCentre) > challengeRange
  )
    return false
  try {
    const ticket = crypto.randomUUID()
    const url = new URL('/fr/fighting/island-duel', clashOrigin())
    url.search = new URLSearchParams({
      fighter: clashFighters[character]!,
      ticket,
      origin: location.origin,
    }).toString()
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({ ticket, snapshot: JSON.stringify({ ...expedition, character }) }),
    )
    location.assign(url)
    return true
  } catch {
    return false
  }
}

export function takeHanzoReturn(url: URL) {
  try {
    const pending = sessionStorage.getItem(storageKey)
    if (!pending) return
    sessionStorage.removeItem(storageKey)
    const { ticket, snapshot } = JSON.parse(pending)
    const requested = url.searchParams.get('hanzo-duel')
    if (typeof snapshot !== 'string' || (requested && requested !== ticket)) return
    const result = url.searchParams.get('clash-result') ?? 'left'
    return {
      expedition: restoreExpedition(snapshot, false),
      message: Object.hasOwn(resultMessages, result)
        ? resultMessages[result as keyof typeof resultMessages]
        : resultMessages.left,
    }
  } catch {
    return undefined
  }
}
