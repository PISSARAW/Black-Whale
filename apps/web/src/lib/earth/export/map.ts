import type { Atlas } from '../types'
import { course } from '../styles/expedition'
import { projection, sheet, type Selection } from './sheet'
import { escapeText, line, markers, terrain, type Project } from './vector'
function crossing(a: Atlas, project: Project) {
  const route = course(a)
  if (!route) return ''
  const [x, y] = project(route.ship)
  return (
    '<polyline points="' +
    line(route.points, project) +
    '" stroke="#ffce78" fill="none" stroke-dasharray="9 6" stroke-width="3"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="10" stroke="#8affed" stroke-width="4" fill="none"/>'
  )
}
export function heading(a: Atlas, s: Selection) {
  const titles = a.fr
    ? {
        world: 'Monde',
        human: 'Monde humain',
        countries: 'Pays',
        favorites: 'Favoris',
        trail: 'Parcours',
      }
    : {
        world: 'World',
        human: 'Human world',
        countries: 'Countries',
        favorites: 'Favorites',
        trail: 'Trail',
      }
  return (
    'Hunter Earth · ' +
    titles[s.scope] +
    ' · ' +
    (a.limit == null ? (a.fr ? 'Intégrale' : 'Full edition') : 'Ch. ' + a.limit)
  )
}
export function vector(a: Atlas, s: Selection, route: boolean) {
  const pins = sheet(a, s),
    project = projection(a, s, pins)
  const track = route && s.scope === 'world' ? crossing(a, project) : ''
  const legend = a.fr
    ? 'Reconstitution hypothétique · Noms espacés pour la lisibilité'
    : 'Hypothetical reconstruction · Selected labels for readability'
  const note = track
    ? a.fr
      ? ' · Traversée et position du navire estimées'
      : ' · Estimated crossing and ship position'
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" font-family="sans-serif">
<rect width="1600" height="900" fill="#10344a"/>
${terrain(a, project)}${track}${markers(pins, project, s.numbering)}
<path d="M0 0H1600V45H0Z M0 850H1600V900H0Z" fill="#081e2f"/>
<text x="26" y="31" font-size="24" fill="#99eedc">${escapeText(heading(a, s))}</text>
<text x="26" y="882" font-size="19" fill="#ffda94">${legend + note}</text>
<text x="1570" y="882" font-size="17" text-anchor="end" fill="#ceeeee">Explore Black Whale</text></svg>`
}
