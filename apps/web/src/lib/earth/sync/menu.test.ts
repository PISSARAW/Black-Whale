import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import Chronicle from '../history/Chronicle.svelte'
import Controls from '../life/Controls.svelte'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))
it.each([true, false])(
  'renders the controls and a limited edition chronicle in French=%s',
  (fr) => {
    const atlas = catalogue(39, fr),
      data = bundle(atlas, 39)
    const panel = render(Controls, { props: { atlas } }).body
    expect(panel).toContain(fr ? 'Monde vivant' : 'Living world')
    const page = render(Chronicle, {
      props: { rows: data.history!, atlas, viewer: undefined, places: data.places, city: () => {} },
      context: new Map([['earth-evidence', { fr, refs: {} }]]),
    }).body
    expect(page).toContain(fr ? 'Lire les scènes' : 'Play scenes')
    expect(page).not.toContain('Ch. 359')
    expect(page).not.toContain('Ch. 420')
  },
)
