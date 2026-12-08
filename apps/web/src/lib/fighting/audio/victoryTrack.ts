import type { VictoryFrame } from '../victory/playback'

const TRACK_GAIN: Readonly<Record<string, number>> = {
  feitan: 0.65,
  hisoka: 0.9,
  melody: 0.9,
  terebellum: 1.17,
  kalluto: 1.15,
  theta: 1.14,
}

function victoryTrackId(frame: VictoryFrame, fallback: boolean, language: 'fr' | 'en') {
  if (fallback) return frame.fighter
  if (frame.variant) return frame.variant
  if (frame.fighter === 'tserriednich' && frame.finishingShot !== undefined)
    return 'tserriednich-shot'
  if (frame.fighter === 'lynch') {
    const opponent = frame.lynchOpponent ? `-${frame.lynchOpponent}` : ''
    return `lynch${opponent}${language === 'en' ? '-en' : ''}`
  }
  if (frame.fighter === 'basho' && language === 'en') return 'basho-en'
  return frame.fighter
}

export function victoryTrack(frame: VictoryFrame, fallback = false, language: 'fr' | 'en' = 'fr') {
  const id = victoryTrackId(frame, fallback, language)
  return { url: `/clash-victories/${id}.m4a`, gain: TRACK_GAIN[id] ?? 1 }
}
