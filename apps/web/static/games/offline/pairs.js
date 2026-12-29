const get = (id) => document.getElementById(id)
const en = new URLSearchParams(location.search).get('lang') === 'en'
const text = (fr, english) => (en ? english : fr)
document.documentElement.lang = en ? 'en' : 'fr'
document.querySelector('h1').textContent = text('Jeu de paires', 'Match the covers')
document.title = 'Black Whale · ' + document.querySelector('h1').textContent
get('home').textContent = text('← Bibliothèque', '← Library')
get('home').href = text('/fr', '/en') + '/tour/modes?view=library'
get('info').textContent = text(
  'Relie les six paires en un minimum de coups.',
  'Match six pairs in as few moves as possible.',
)
get('restart').textContent = text('Rejouer', 'Play again')
get('hint').textContent = text(
  'Ajoute cette page à tes favoris pour la rouvrir sans réseau.',
  'Bookmark this page to reopen it offline.',
)
const titles = {
  free: text('Visite libre', 'Free tour'),
  arena: text('Arène', 'Arena'),
  hunt: text('Traque', 'Hunt'),
  meteor: 'Meteor City',
  strategy: text('Stratégie', 'Strategy'),
  island: 'Greed Island',
}
const key = 'black-whale:pairs:best'
let moves = 0,
  pairs = 0,
  first = null,
  timer = null,
  best = 0
try {
  best = Number(localStorage.getItem(key)) || 0
} catch {
  best = 0
}
function score() {
  const result = pairs === 6 ? text('Gagné ! ', 'You win! ') : ''
  get('score').textContent =
    result + moves + text(' coups', ' moves') + (best ? text(' · Record ', ' · Best ') + best : '')
}
function hide(button) {
  button.replaceChildren()
  button.setAttribute('aria-label', text('Carte ', 'Card ') + button.dataset.index)
}
function match(a, b) {
  a.classList.add('found')
  b.classList.add('found')
  a.disabled = b.disabled = true
  pairs++
  if (pairs === 6 && (!best || moves < best)) {
    best = moves
    try {
      localStorage.setItem(key, String(best))
    } catch {
      return
    }
  }
}
function flip(button, id) {
  if (timer || button === first || button.disabled) return
  const img = new Image()
  img.alt = titles[id]
  img.src = '/games/art/' + id + '.svg'
  button.append(img)
  button.setAttribute('aria-label', titles[id])
  if (!first) {
    first = button
    return
  }
  moves++
  const previous = first
  first = null
  if (previous.dataset.card === id) match(previous, button)
  else
    timer = setTimeout(() => {
      hide(previous)
      hide(button)
      timer = null
    }, 900)
  score()
}
function start() {
  clearTimeout(timer)
  timer = null
  first = null
  pairs = moves = 0
  get('board').replaceChildren()
  const deck = Object.keys(titles).flatMap((id) => [id, id])
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  deck.forEach((id, index) => {
    const button = document.createElement('button')
    button.dataset.index = String(index + 1)
    button.dataset.card = id
    hide(button)
    button.onclick = () => flip(button, id)
    get('board').append(button)
  })
  score()
}
get('restart').onclick = start
start()
