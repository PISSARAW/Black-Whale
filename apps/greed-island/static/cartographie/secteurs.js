import { groups, modelForEntry, terrain } from './secteurs-definitions.js'
import { placeLabels } from './secteurs-etiquettes.js'

const response = await fetch('./secteurs.json')
if (!response.ok) throw new Error('Atlas indisponible')
const atlas = await response.json()
const root = document.getElementById('gi-local-atlas')
const select = root.querySelector('#gia-place')
const model = root.querySelector('#gia-model')
const play = root.querySelector('#gia-play')
const raccord = root.querySelector('#gia-raccord')
const evidence = root.querySelector('#gia-preuve')
const evidenceLink = root.querySelector('#gia-voir-preuves')
const proofList = root.querySelector('#gia-preuves')
const world = new Set(atlas.world)
const map = root.querySelector('.gia-map')
const legend = root.querySelector('.gia-legend')
const layer = root.querySelector('#gia-labels')
const ink = root.querySelector('#gia-terrain')
const lines = root.querySelector('#gia-lines')
const sources = root.querySelector('#gia-sources')
const title = root.querySelector('#gia-current')
const context = root.querySelector('#gia-context')
const note = root.querySelector('#gia-note')
const boardNote = root.querySelector('#gia-board-note')
const description = root.querySelector('#gia-description')

function fillSelector() {
  const names = Object.values(atlas.entries)
  for (const [label, keys] of groups) {
    const group = document.createElement('optgroup')
    group.label = label
    const ids = keys.split(' ')
    const rows = names.filter((entry) => ids.includes(entry.board))
    rows.sort((a, b) => ids.indexOf(a.board) - ids.indexOf(b.board))
    for (const row of rows) group.append(new Option(row.name, row.id))
    if (group.children.length) select.append(group)
  }
}
function drawPath(parent, cls, shape) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  p.setAttribute('class', cls)
  p.setAttribute('d', shape)
  parent.append(p)
}
let labels = []
const videoScopes = {
  scene: 'Plan du lieu ou du trajet',
  mention: 'Mention ou carte à l’écran',
  control: 'Contrôle de séquence',
}
function renderEvidence(proofs) {
  proofList.replaceChildren()
  for (const { source, reference, observation, url, scope } of proofs) {
    const row = document.createElement('li')
    const label = document.createElement(url ? 'a' : 'strong')
    label.textContent = source + ' · ' + reference
    if (url) {
      label.href = url
      label.target = '_blank'
      label.rel = 'noopener noreferrer'
    }
    row.append(label)
    if (videoScopes[scope]) {
      const status = document.createElement('span')
      status.className = 'text-muted'
      status.textContent = ' · ' + videoScopes[scope]
      row.append(status)
    }
    row.append(document.createTextNode('. ' + observation))
    proofList.append(row)
  }
}
function renderReview(review, linked) {
  raccord.hidden = evidence.hidden = evidenceLink.hidden = !review
  if (review) {
    const inferred = linked && review.decision === 'atlas'
    const status = inferred
      ? 'Monde continu · implantation proposée'
      : linked
        ? 'Monde continu'
        : 'Atlas · position indéterminée'
    const location = linked && !inferred && review.anchor ? ' · ' + review.anchor : ''
    raccord.textContent = status + location + '. ' + review.reason
    renderEvidence(review.evidence)
  }
}
function renderLinks(entry) {
  const modelId = modelForEntry[entry.id]
  model.hidden = !modelId
  if (modelId) model.href = '../lieux?lieu=' + encodeURIComponent(modelId)
  play.href = '../?secteur=' + encodeURIComponent(entry.id)
  const review = atlas.review[entry.id]
  const linked = world.has(entry.id)
  play.textContent = linked ? 'Rejoindre dans le monde continu' : 'Explorer ce secteur en 3D'
  renderReview(review, linked)
}
function renderContext(entry, plan) {
  title.textContent = entry.name
  map.classList.toggle('single', plan.terrain === 'single')
  legend.classList.toggle('single', plan.terrain === 'single')
  const qualified = Number(entry.id) >= 93 && Number(entry.id) !== 95
  context.textContent = [
    plan.title === entry.name ? '' : plan.title,
    qualified
      ? 'Lieu décrit par une carte'
      : entry.board === 'lake'
        ? 'Nord en haut · Schéma sans échelle'
        : 'Schéma sans échelle ni orientation fixée',
  ]
    .filter(Boolean)
    .join(' · ')
  note.textContent = entry.note
  boardNote.textContent = plan.note
  description.textContent =
    plan.note + ' Repères visibles. ' + plan.nodes.map((node) => node[0]).join(', ') + '.'
}
function drawNode([name, x, y, kind, ids, anchor], entry) {
  const mark = document.createElement('div'),
    dot = document.createElement('span'),
    el = document.createElement('span')
  const selected = ids.includes(entry.id)
  mark.className = 'gia-plot-node'
  mark.style.left = x + '%'
  mark.style.top = y + '%'
  dot.className = 'gia-dot ' + kind + (selected ? ' selected' : '')
  el.className = 'gia-plot-label text-small' + (selected ? ' selected' : '')
  el.textContent = name
  mark.append(dot)
  layer.append(mark, el)
  labels.push({ x, y, el, anchor, selected })
}
function renderBoard(entry, plan) {
  ink.replaceChildren()
  lines.replaceChildren()
  layer.replaceChildren()
  sources.replaceChildren()
  labels = []
  for (const [cls, shape] of terrain[plan.terrain]) drawPath(ink, cls, shape)
  for (const [a, b, style] of plan.edges) {
    const [, x, y] = plan.nodes[a],
      [, xx, yy] = plan.nodes[b]
    drawPath(lines, 'gia-route ' + style, 'M' + x + ' ' + y + ' L' + xx + ' ' + yy)
  }
  for (const node of plan.nodes) drawNode(node, entry)
  labels.sort((a, b) => Number(b.selected) - Number(a.selected))
  placeLabels(map, labels)
}
function renderSources(entry) {
  for (const [name, url] of entry.links) {
    const item = document.createElement('li'),
      a = document.createElement('a')
    a.textContent = name
    a.href = url
    a.rel = 'noopener noreferrer'
    a.target = '_blank'
    item.append(a)
    sources.append(item)
  }
}
function render(entry) {
  const plan = atlas.boards[entry.board]
  renderLinks(entry)
  renderContext(entry, plan)
  renderBoard(entry, plan)
  renderSources(entry)
}
fillSelector()
const requestedModel = new URLSearchParams(location.search).get('lieu')
select.value = atlas.entries[requestedModel]
  ? requestedModel
  : Object.keys(modelForEntry).find((id) => modelForEntry[id] === requestedModel) || '23'
render(atlas.entries[select.value])
const resize = new ResizeObserver(() => placeLabels(map, labels))
resize.observe(map)
select.addEventListener('change', () => render(atlas.entries[select.value]))
