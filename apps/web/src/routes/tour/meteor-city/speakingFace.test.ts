import { expect, it } from 'vitest'
import { disposeBanquetDetails } from '$lib/tour/banquetDetailBuilder'
import { children } from './players'
import { childFigure } from './thirdPerson'
import { expression, speakingFace } from './speakingFace'
import { voiceKey } from './voiceKey'
import { exchanges } from './exchanges'
import { lines } from './conversationLines'

it.each(children)(
  'animates the mouth, eyes and brows of %s and restores the resting face',
  (id) => {
    const { root } = childFigure(id).cast.model
    const mouth = root.getObjectByName('face-mouth')!
    const brow = root.getObjectByName('face-brow-left')!
    const eye = root.getObjectByName('face-eye-right')!
    const base = [brow.position.y, eye.scale.y]
    const draw = speakingFace(root)
    draw(expression('Tu viens ?'), { time: 0.2, open: 0.85, round: 0.25 })
    const lips = root.getObjectByName('speech-opening')!
    expect(lips?.visible).toBe(true)
    expect(mouth.visible).toBe(false)
    expect(brow.position.y).toBeGreaterThan(base[0])
    expect(eye.scale.y).toBeGreaterThan(base[1])
    draw('neutral', null)
    expect([brow.position.y, eye.scale.y]).toEqual(base)
    expect(mouth.visible).toBe(true)
    expect(lips.visible).toBe(false)
    disposeBanquetDetails(root)
  },
)
it('uses distinct clip keys for every French line', () => {
  const phrases = new Set([
    ...Object.values(exchanges)
      .flat()
      .flatMap((scene) => scene.fr),
    ...Object.values(lines).flatMap((values) => values.slice(0, 3)),
  ])
  expect(new Set([...phrases].map(voiceKey)).size).toBe(phrases.size)
})
