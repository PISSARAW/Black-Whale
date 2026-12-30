import { describe, it, expect, vi } from 'vitest'
import { converse } from './reader.server'
import { decks } from './plan.server'
import { append } from '../journal'
import { reconstruction, type Context } from '../dialogue'

vi.mock('$env/dynamic/private', () => ({ env: {} }))
const ask = (message: string, previous: Context = {}, limit = 420) =>
  converse({ message, previous, locale: 'fr', limit, allowInference: () => false })
describe('Sillage assistant', () => {
  it('uses the last named subject and its date for a follow-up', async () => {
    const first = await ask('Où était Kurapika au chapitre 360 ?')
    expect(first.context).toMatchObject({ subject: 'Kurapika', chapter: 360 })
    expect(first.evidence[0]).toMatchObject({ chapter: 360, pin: { deck: 'tier-1' } })
    expect(first.evidence[0].pin?.x).toBeUndefined()
    const next = await ask('Et ses pouvoirs ?', first.context)
    expect(next.evidence.some((c) => c.text.includes('Emperor Time'))).toBe(true)
    expect(next.evidence.every((c) => c.chapter <= 360)).toBe(true)
    expect(next.evidence.some((c) => c.text.includes('Steal Chain'))).toBe(false)
  })
  it('does not trust a submitted context above the cookie limit', async () => {
    const previous = { chapter: 420, subject: 'Kurapika', kind: 'position' }
    expect(
      (await ask('Que sait-il ?', previous, 360)).evidence.every((c) => c.chapter <= 360),
    ).toBe(true)
    const future = await ask('Résume le chapitre 409', previous, 360)
    expect(future.text).toContain('360')
    expect(future.evidence).toEqual([])
    expect(future.context).toEqual({})
    expect(await decks(340)).toEqual([])
    expect(await decks(360)).toHaveLength(5)
  })
  it('links documented events back to the corresponding scene', async () => {
    const { evidence } = await ask('Que se passe-t-il au chapitre 383 ?')
    expect(evidence.length).toBeGreaterThan(0)
    expect(reconstruction(evidence[0])).toContain('event=' + evidence[0].href.split('/').pop())
    expect(evidence.every((c) => c.chapter === 383)).toBe(true)
  })
  it('keeps drink orders and conversation separate from factual evidence', async () => {
    const context = { chapter: 360, subject: 'Kurapika', kind: 'position' }
    const reply = await ask('Que me conseilles-tu à boire ?', context)
    expect(reply.prompts).toHaveLength(3)
    const drink = await ask(reply.prompts[0], reply.context)
    expect(drink).toMatchObject({ context, drink: 'mint', evidence: [] })
    const log = append([], 'one', { question: 'Une boisson', reply })
    expect(append(log, 'one', { question: 'Lagon', reply: drink })[0].turns).toHaveLength(2)
  })
  it('links the bartender’s lines and requests to gestures without interrupting the investigation', async () => {
    const current = { subject: 'Kurapika', chapter: 360, kind: 'position' }
    expect((await ask('Bonjour Élias !')).gesture).toBe('welcome')
    const intro = await ask('Et toi, tu es qui ?', current)
    expect(intro).toMatchObject({ gesture: 'adjust', evidence: [], context: current })
    const story = await ask(intro.prompts[1], intro.context)
    expect(story.gesture).toBe('polish')
    expect((await ask(story.prompts[0], story.context)).gesture).toBe('toast')
    expect((await ask(story.prompts[1], story.context)).drink).toBe('amber')
    expect((await ask('Fais-moi un signe de la main.')).gesture).toBe('welcome')
    expect((await ask('Essuie le comptoir.')).gesture).toBe('polish')
    expect((await ask('Ajuste tes lunettes.')).gesture).toBe('adjust')
  })
  it('does not present a guessed position as fact', async () => {
    expect((await ask('Où se trouve Xyzzyzy ?')).evidence).toEqual([])
  })
})
