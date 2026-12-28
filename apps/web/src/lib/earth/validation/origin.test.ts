import { it, expect } from 'vitest'
import { edition } from './edition'
import { documentBody } from '../export/print'
import { register } from '../export/register'
it.each([true, false])(
  'separates manga register, adaptations and simulated sectors, French %s',
  (fr) => {
    const { atlas } = edition(null, fr)
    const rows = register(atlas, { scope: 'world' })
    expect(rows.filter((r) => r.origin === 'simulation')).toHaveLength(11)
    expect(rows.filter((r) => r.origin === 'game')).toHaveLength(8)
    const html = documentBody(atlas, { scope: 'world' }, false)
    expect(html).toContain(fr ? 'Jeu vidéo' : 'Video game')
    expect(html).not.toContain('<td>0</td>')
  },
)
