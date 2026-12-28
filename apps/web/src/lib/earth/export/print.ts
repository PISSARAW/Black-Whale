import type { Atlas } from '../types'
import { term } from '../survey/legend'
import { heading, vector } from './map'
import { sheet, type Selection } from './sheet'
import { escapeText } from './vector'
export function documentBody(a: Atlas, s: Selection, route: boolean) {
  const title = escapeText(heading(a, s))
  const rows = sheet(a, s)
    .map(
      (p, i) =>
        '<tr><td>' +
        (i + 1) +
        '</td><td>' +
        escapeText(p.label) +
        '</td><td>' +
        escapeText(p.id) +
        '</td><td>' +
        (p.chapter || '—') +
        '</td><td>' +
        escapeText(term(p.survey?.origin ?? 'simulation', a.fr)) +
        '</td><td>' +
        escapeText(term(p.survey?.precision ?? (a.fr ? 'Estimation' : 'Estimate'), a.fr)) +
        '</td></tr>',
    )
    .join('')
  const extra =
    s.scope === 'world' && a.outer
      ? '<section>' + vector(a, { scope: 'human', numbering: sheet(a, s) }, false) + '</section>'
      : ''
  return `<!doctype html><html lang="${a.fr ? 'fr' : 'en'}"><meta charset="utf-8"><title>${title}</title><style>
@page{size:A4 landscape;margin:12mm}body{font:11pt sans-serif;color:#10273a}section{break-after:page}svg{width:100%;height:auto;print-color-adjust:exact}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:5pt;border-bottom:1px solid #90acaf}tr{break-inside:avoid}
</style><body><section>${vector(a, s, route)}</section>${extra}<h1>${title}</h1>
<p>${a.fr ? 'Numéros des cartes · Chapitre de visibilité · Positions indicatives' : 'Map numbers · Visibility chapter · Illustrative positions'}</p>
<table><thead><tr><th>#</th><th>${a.fr ? 'Lieu' : 'Place'}</th><th>ID</th><th>Ch.</th><th>Source</th><th>${a.fr ? 'Précision' : 'Precision'}</th></tr></thead><tbody>${rows}</tbody></table></body></html>`
}
export function printAtlas(a: Atlas, s: Selection, route: boolean) {
  const html = documentBody(a, s, route)
  const win = window.open('', '_blank')
  if (!win) throw Error('Popup blocked')
  win.opener = null
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.focus()
  win.print()
}
