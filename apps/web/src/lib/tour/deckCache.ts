import type { QualityTier } from './quality'

/** One shared capacity for normal, reveal and altered decks. Active views may exceed it. */
export class DeckCache<T extends object> {
  private readonly entries = new Map<string, T>()
  private readonly limit: number
  private dirty = false

  constructor(
    quality: QualityTier,
    private release: (deck: T) => void,
  ) {
    this.limit = quality === 'low' ? 4 : 7
  }
  get size() {
    return this.entries.size
  }
  peek(key: string) {
    return this.entries.get(key)
  }
  read(key: string, build: () => T) {
    const deck = this.entries.get(key) ?? build()
    this.entries.delete(key)
    this.entries.set(key, deck)
    this.dirty = this.entries.size > this.limit
    return deck
  }
  /** Wait until all cameras have chosen their decks, then reclaim at most one per frame. */
  sweep(held: (deck: T) => boolean) {
    if (!this.dirty) return
    for (const [key, deck] of this.entries) {
      if (held(deck)) continue
      this.entries.delete(key)
      this.release(deck)
      this.dirty = this.entries.size > this.limit
      return
    }
  }
  dispose() {
    for (const deck of this.entries.values()) this.release(deck)
    this.entries.clear()
    this.dirty = false
  }
}

export function intactDeck(id: string) {
  return id + '::::::'
}
