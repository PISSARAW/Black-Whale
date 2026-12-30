import { moment } from './investigation'
import type { Editor } from './editor.svelte'

export function sequence(editor: Editor) {
  const events = editor.plan.layers.flatMap((layer, i) =>
    editor.visible(i)
      ? layer.pins
          .filter((p) => editor.matches(p))
          .map((pin) => ({ pin, date: moment(pin, editor.dateOf(pin)) }))
      : [],
  )
  events.sort((a, b) => a.date - b.date)
  return { events, dates: [...new Set(events.map((item) => item.date))] }
}
