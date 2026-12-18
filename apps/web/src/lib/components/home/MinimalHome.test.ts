import { render } from 'svelte/server'
import { page } from '$app/stores'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import Home from '../../../routes/+page.svelte'
import { layoutFixture } from '../layoutFixture'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))

describe('Minimal search homepage', () => {
  for (const prefix of ['', '/fr']) {
    it('server-renders the search and voyage without archive cards at ' + (prefix || '/'), () => {
      const url = new URL(prefix || '/', 'https://exploreblackwhale.com')
      ;(page as unknown as Writable<unknown>).set({ url, data: layoutFixture() })
      const { body, head } = render(Home)
      expect(body).toContain('role="search"')
      expect(body).toContain('action="' + prefix + '/results"')
      expect(body).toContain('href="' + prefix + '/discover"')
      expect(body).toContain('la-traversee-affiche.webp')
      expect(body).toContain(prefix ? 'Voir La Traversée' : 'Watch The Crossing')
      expect(body).toContain(prefix ? 'Utiliser un Hatsu' : 'Use a Hatsu')
      expect(body).not.toMatch(/archive-summary|room-gallery|dossier-grid/)
      expect(head).toContain('https://exploreblackwhale.com' + prefix)
      expect(head).toContain('WebSite')
    })
  }
})
