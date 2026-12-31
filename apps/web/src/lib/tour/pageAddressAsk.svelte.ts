/**
 * A question typed on the address card, and the topic it was routed to.
 *
 * The phrases in `cast/askRouting.ts` are tried here first, so most questions
 * never leave the browser. Only what they miss goes to `/tour/ask`, and every
 * failure there — offline, no model, a reply that is not a topic —
 * is read as `none`: the card then points back at its six questions.
 *
 * Holds a topic, never a line. The line is the catalogue's, already in the
 * interview the card is showing.
 * A busy reply is kept separate so the visitor can retry the same question.
 */
import { interpretTour } from './interpretation'
import { get } from 'svelte/store'
import { tourFutureSeconds } from '$lib/nen/hatsuState'
import { matchTopic, readTopic, worthRouting, type AskedTopic } from './cast/askRouting'

export class AddressAsk {
  /** What the visitor typed last, as they typed it. */
  asked = $state('')
  /** The topic it was routed to, or null while nothing has been asked. */
  topic = $state<AskedTopic | null>(null)
  pending = $state(false)
  busy = $state(false)

  #request: AbortController | null = null

  /** Route a question. An empty line clears the card back to its six questions. */
  ask(query: string, locale: string): void {
    this.clear()
    const text = query.trim()
    if (!text) return
    this.asked = text
    if (!worthRouting(text)) {
      this.topic = 'none'
      return
    }
    const phrased = matchTopic(text)
    if (phrased) {
      this.topic = phrased
      return
    }
    if (get(tourFutureSeconds) !== null) {
      this.topic = 'none'
      return
    }
    this.pending = true
    void this.#send(text, locale)
  }

  /** Forget the question: a new body, or the card put away. */
  clear(): void {
    this.#request?.abort()
    this.#request = null
    this.busy = false
    this.asked = ''
    this.topic = null
    this.pending = false
  }

  async #send(query: string, locale: string): Promise<void> {
    const request = new AbortController()
    this.#request = request
    let topic: AskedTopic = 'none'
    try {
      const payload = await interpretTour('/tour/ask', { query, locale }, request.signal)
      if (this.#request !== request) return
      this.busy = payload.reason === 'busy'
      topic = readTopic(payload.topic)
    } catch {
      // Aborted, offline or not JSON: all of them mean the archive has no line for it.
    }
    if (this.#request !== request) return
    this.#request = null
    this.topic = topic
    this.pending = false
  }
}
