import { trackEvent } from '$lib/analytics/client'
const key = 'black-whale:questions:1'
type Book = {
  stars: string[]
  recent: string[]
  counts: Record<string, number>
  votes: Record<string, boolean>
}
function fresh(): Book {
  return { stars: [], recent: [], counts: {}, votes: {} }
}
function read(): Book {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!Array.isArray(saved?.stars) || !Array.isArray(saved?.recent)) return fresh()
    return { ...fresh(), ...saved, counts: saved.counts ?? {}, votes: saved.votes ?? {} }
  } catch {
    return fresh()
  }
}
export class Notebook {
  book = $state<Book>(fresh())
  temporary = $state(false)
  connect() {
    this.book = read()
    const sync = (e: StorageEvent) => {
      if (e.key === key || !e.key) this.book = read()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }
  private persist() {
    try {
      localStorage.setItem(key, JSON.stringify(this.book))
    } catch {
      this.temporary = true
    }
  }
  favorite(href: string) {
    const paths = this.book.stars
    this.book.stars = paths.includes(href) ? paths.filter((p) => p !== href) : [href, ...paths]
    this.persist()
  }
  visit(href: string) {
    this.book.recent = [href, ...this.book.recent.filter((path) => path !== href)].slice(0, 40)
    this.book.counts[href] = (this.book.counts[href] ?? 0) + 1
    this.persist()
  }
  clear() {
    this.book.recent = []
    this.book.counts = {}
    this.persist()
  }
  vote(href: string, useful: boolean) {
    if (this.book.votes[href] === useful) return
    this.book.votes[href] = useful
    this.persist()
    const [topic, id] = href.split('/').pop()!.split('#')
    trackEvent('question_feedback', { topic, id, useful })
  }
}
