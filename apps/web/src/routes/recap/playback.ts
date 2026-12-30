import type { Reel } from './reel.svelte'

// A voiced passage finishes on the utterance boundary. The silent cut follows the clock.
export function play(book: Reel) {
  const id = book.id
  const speed = book.speed
  const duration = book.interval
  const spoken = book.sound
  const line = book.caption
  let frozen = false,
    voice: SpeechSynthesisUtterance | undefined
  let prev = performance.now(),
    acted = false
  const tick = window.setInterval(() => {
    if (frozen || book.id !== id) return
    const now = performance.now()
    book.elapsed = Math.min(duration, book.elapsed + (Math.min(now - prev, 400) * speed) / 1000)
    prev = now
    if (book.elapsed >= duration && !voice) book.advance()
  }, 100)
  function fail() {
    if (frozen) return
    book.audioError = true
    book.sound = false
  }
  if (spoken) {
    try {
      voice = new SpeechSynthesisUtterance(line)
      voice.lang = book.fr ? 'fr-FR' : 'en-US'
      voice.rate = speed
      voice.onstart = () => {
        acted = true
      }
      voice.onerror = fail
      voice.onend = () => {
        if (!frozen && book.id === id) book.advance()
      }
      window.speechSynthesis.speak(voice)
    } catch {
      fail()
    }
  }
  const fallback = setTimeout(() => {
    if (voice && !acted) fail()
  }, 5000)
  return () => {
    frozen = true
    clearInterval(tick)
    clearTimeout(fallback)
    if (voice) window.speechSynthesis?.cancel()
  }
}
export function swipe(node: HTMLElement, book: Reel) {
  let x = 0,
    y = 0
  function begin(e: TouchEvent) {
    x = e.touches[0]!.clientX
    y = e.touches[0]!.clientY
  }
  function finish(e: TouchEvent) {
    const t = e.changedTouches[0]!
    if (book.inspect || Math.abs(t.clientY - y) > 48) return
    if (Math.abs(t.clientX - x) > 60) book.step(t.clientX < x ? 1 : -1)
  }
  node.addEventListener('touchstart', begin, { passive: true })
  node.addEventListener('touchend', finish)
  return {
    destroy() {
      node.removeEventListener('touchstart', begin)
      node.removeEventListener('touchend', finish)
    },
  }
}
