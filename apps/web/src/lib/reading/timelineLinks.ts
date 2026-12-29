// Carry only the reader's view, never an arbitrary return URL or a destination on another site.
const keys = ['story', 'chapter', 'compare', 'shared', 'order', 'follow', 'filter', 'q']

function readingParams(source: URLSearchParams) {
  const view = new URLSearchParams()
  for (const key of keys) {
    const value = source.get(key)
    if (value) view.set(key, value)
  }
  return view
}

export function timelineContext(search: string, id?: string | null) {
  const view = readingParams(new URLSearchParams(search))
  if (!id || !view.size) return ''
  view.set('scene', id)
  return '&timeline=' + encodeURIComponent(view.toString())
}

export function returnToTimeline(params: URLSearchParams, id: string) {
  const context = new URLSearchParams(params.get('timeline') ?? '')
  // A different scene selected on the map may not be in the original comparison.
  const view = context.get('scene') === id ? readingParams(context).toString() : ''
  return '/timeline' + (view ? '?' + view : '') + '#event-' + encodeURIComponent(id)
}
