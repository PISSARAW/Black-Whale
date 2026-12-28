import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import { catalogue } from '../catalogue.server'
import Panel from './Panel.svelte'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))

it.each([true, false])('keeps the export preview lazy for fr=%s', (fr) => {
  const html = render(Panel, { props: { atlas: catalogue(null, fr) } }).body
  expect(html).toContain(fr ? 'Exporter et imprimer' : 'Export &amp; print')
  expect(html).not.toContain('data:image')
})
