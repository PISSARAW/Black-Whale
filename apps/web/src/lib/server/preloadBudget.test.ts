import { expect, it } from 'vitest'
import { boundLinkHeader, preloadBudget } from './preloadBudget'

it('bounds preload hints per request even on a large game page', () => {
  const paths = Array.from({ length: 252 }, (_, i) => '/_app/immutable/chunks/module-' + i + '.js')
  const allow = preloadBudget()
  expect(allow({ type: 'css', path: '/app.css' })).toBe(true)
  const hints = paths
    .filter((path) => allow({ type: 'js', path }))
    .map((path) => '<' + path + '>; rel="modulepreload"; nopush')
  expect(hints.length).toBeGreaterThan(0)
  expect(hints.join(', ').length).toBeLessThan(8192)
  expect(preloadBudget()({ type: 'js', path: paths[0] })).toBe(true)
})
it('preserves ordinary links and security headers when the final response grows', () => {
  const essential = '<https://example.test/a,b>; rel="canonical"'
  const headers = new Headers({ link: essential + ', </a.js>; rel="modulepreload"; nopush' })
  boundLinkHeader(headers)
  expect(headers.get('link')).toContain('modulepreload')
  headers.set('content-security-policy', 'a'.repeat(14300))
  boundLinkHeader(headers)
  expect(headers.get('link')).toBe(essential)
  expect(headers.get('content-security-policy')).toHaveLength(14300)
})
