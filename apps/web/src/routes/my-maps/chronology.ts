import type { Editor } from './editor.svelte'
import type { Pin } from './atlas'

export function sequence(editor: Editor) {
  const events = editor.plan.layers.flatMap((layer, i) =>
    editor.visible(i)
      ? layer.pins
          .filter((p) => editor.matches(p))
          .map((pin) => ({ pin, date: editor.dateOf(pin) }))
      : [],
  )
  events.sort((a, b) => a.date - b.date)
  return { events, dates: [...new Set(events.map((item) => item.date))] }
}

export function movements(events: { pin: Pin; date: number }[], time: number) {
  const last = new Map<string, Pin>()
  const result = new Map<string, { from: Pin; to: Pin }>()
  for (const { pin, date } of events) {
    if (date > time) break
    if (!pin.character) continue
    if (date < time) last.set(pin.character, pin)
    else {
      const from = last.get(pin.character)
      if (from?.deck === pin.deck && (from.x !== pin.x || from.y !== pin.y))
        result.set(pin.character, { from, to: pin })
    }
  }
  return [...result.values()]
}
