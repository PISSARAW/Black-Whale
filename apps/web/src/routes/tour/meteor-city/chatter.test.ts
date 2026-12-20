import { expect, it } from 'vitest'
import { createChatter, type Caption, type Context } from './chatter'
import { exchanges } from './exchanges'
import { starts } from './walking'

function setup() {
  const events: (Caption | null)[] = []
  const chat = createChatter((line) => events.push(line))
  const v: Context = {
    time: 0,
    position: { x: 0, z: 16 },
    place: 'decharge',
    speakers: ['uvogin', 'franklin-bordeau'],
    motion: { airborne: false, grip: null, feet: 0, ground: 0, velocity: 0 },
    fast: false,
  }
  function tick(time: number) {
    v.time = time
    chat.tick(v)
    return events.at(-1)
  }
  tick(0)
  return { chat, v, tick, events }
}
it('covers every district in both languages and alternates lines on return', () => {
  const { tick, v } = setup()
  for (const place of Object.keys(starts)) {
    expect(exchanges[place].length).toBeGreaterThan(1)
    for (const scene of exchanges[place]) expect(scene.fr.length + scene.en.length).toBe(8)
  }
  expect(tick(1000)?.lines).toBe(exchanges.decharge[0])
  v.place = 'foret'
  expect(tick(1200)).toBeNull()
  expect(tick(2300)?.lines).toBe(exchanges.foret[0])
  v.place = 'decharge'
  tick(2400)
  expect(tick(3400)?.lines).toBe(exchanges.decharge[1])
})
it('lets a nearby child answer, then leaves a pause', () => {
  const { tick, chat } = setup()
  expect(tick(1100)?.speaker).toBe('uvogin')
  expect(chat.participating('franklin-bordeau')).toBe(true)
  expect(tick(6000)).toMatchObject({ speaker: 'franklin-bordeau', index: 1 })
  expect(tick(9500)).toBeNull()
  expect(chat.participating('uvogin')).toBe(false)
  expect(tick(30000)).toBeNull()
})
it('gives the player the floor and lets the original speaker respond', () => {
  const { tick, chat, events } = setup()
  tick(1100)
  chat.answer(1500)
  expect(events.at(-1)).toMatchObject({ speaker: 'you', index: 2 })
  expect(tick(3800)).toMatchObject({ speaker: 'uvogin', index: 3 })
  chat.reset()
  expect(events.at(-1)).toBeNull()
})
it('prefers a climb to the preceding sprint and jump without interrupting dialogue', () => {
  const { tick, v } = setup()
  const first = tick(1100)
  v.position.z++
  v.fast = true
  tick(1300)
  v.motion.airborne = true
  v.motion.velocity = 3
  tick(1400)
  v.motion.grip = {
    start: { x: 0, z: 17, height: 0 },
    end: { x: 1, z: 17, height: 1 },
    elapsed: 0,
    duration: 1,
  }
  expect(tick(1600)).toBe(first)
  tick(6000)
  tick(9400)
  expect(tick(9950)?.lines).toBe(exchanges.heap[0])
})
it('stays quiet out of earshot and cancels when a speaker leaves', () => {
  const { tick, v } = setup()
  v.speakers = []
  expect(tick(1000)).toBeUndefined()
  v.speakers = ['uvogin']
  expect(tick(2000)?.speaker).toBe('uvogin')
  v.speakers = []
  expect(tick(2300)).toBeNull()
})
it('waits for the spoken line to finish before the next speaker takes over', () => {
  const { v } = setup()
  let playing = true
  const events: (Caption | null)[] = []
  const chat = createChatter(
    (line) => events.push(line),
    () => playing,
  )
  chat.tick(v)
  chat.tick({ ...v, time: 1050 })
  chat.tick({ ...v, time: 6000 })
  expect(events).toHaveLength(1)
  playing = false
  chat.tick({ ...v, time: 6100 })
  expect(events.at(-1)?.index).toBe(1)
})
