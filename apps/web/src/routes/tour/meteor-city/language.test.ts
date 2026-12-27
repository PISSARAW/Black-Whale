import { cemeteryViews } from './memorial'
import { expect, it, vi } from 'vitest'
import { Scene } from 'three'
import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
import { names, viewpoints } from './placeNames'
import { tourSpeech } from './tourSpeech'
import { exchanges } from './exchanges'
import { lines } from './conversationLines'
import { voiceKey } from './voiceKey'

const say = vi.hoisted(() => vi.fn())
vi.mock('./dialogueAudio', () => ({
  createDialogueAudio: () => ({ say, busy: () => true, dispose: vi.fn() }),
}))

it('provides English names for every location and camera shot', () => {
  for (const place of LOCATIONS) {
    expect(names[place.id]).toBeTruthy()
    const shots = place.id === 'cimetiere' ? cemeteryViews : place.shots
    expect(viewpoints[place.id]).toHaveLength(shots.length)
    expect(viewpoints[place.id].every(Boolean)).toBe(true)
  }
})

it('switches spoken lines, replies and walking dialogue with the subtitles', () => {
  const canvas = { parentElement: new EventTarget() } as HTMLCanvasElement
  const speech = tourSpeech(new Scene(), canvas, vi.fn())
  const id = 'pakunoda'
  speech.encounter({ id, talking: true })
  expect(say).toHaveBeenLastCalledWith({ id, text: lines[id][0], language: 'fr' })
  speech.language('en')
  expect(say).toHaveBeenLastCalledWith({ id, text: lines[id][3], language: 'en' })
  speech.reply(id, 2)
  expect(say).toHaveBeenLastCalledWith({ id, text: lines[id][5], language: 'en' })
  speech.encounter(null)
  speech.embody(id)
  const scene = exchanges.foret[0]
  speech.caption({ speaker: 'you', lines: scene, index: 2 })
  expect(say).toHaveBeenLastCalledWith({ id, text: scene.en[2], language: 'en' })
  speech.language('fr')
  expect(say).toHaveBeenLastCalledWith({ id, text: scene.fr[2], language: 'fr' })
  speech.dispose()
})

it('keeps English audio keys unique for distinct lines', () => {
  const phrases = new Set([
    ...Object.values(exchanges)
      .flat()
      .flatMap((scene) => scene.en),
    ...Object.values(lines).flatMap((values) => values.slice(3)),
  ])
  expect(new Set([...phrases].map(voiceKey)).size).toBe(phrases.size)
})
