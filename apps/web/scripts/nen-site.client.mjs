import { page } from '$app/stores'
import { mount, unmount, flushSync } from 'svelte'
import { activeHatsu } from '$lib/nen/hatsuState'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { nenSurface, usesSiteEffects } from '$lib/nen/surface'
import Effects from '$lib/nen/GlobalHatsuEffects.svelte'
const fixtures = [
  '<button>Objet</button>',
  '<button data-hatsu-character="kurapika">Kurapika</button>',
  '<button data-hatsu-character="phinks" data-hatsu-factions="spider">Phinks</button>',
  '<button data-hatsu-pass>Pass</button>',
  '<nav><button>Retour</button></nav>',
]
function attempt(profile, fixture, path) {
  const main = document.createElement('main')
  main.innerHTML = fixture
  document.body.append(main)
  const button = main.querySelector('button')
  const app = mount(Effects, { target: document.body, props: { surface: nenSurface(path) } })
  activeHatsu.set(profile)
  flushSync()
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 8, clientY: 8 })
  button.dispatchEvent(event)
  flushSync()
  const pass =
    !usesSiteEffects(nenSurface(path), profile) ||
    button.hasAttribute('data-hatsu-pass') ||
    fixture.startsWith('<nav')
  if (pass && event.defaultPrevented)
    throw Error(profile.id + ' blocked ' + fixture + ' on ' + path)
  activeHatsu.set(null)
  flushSync()
  unmount(app)
  main.remove()
}
export function siteChecks() {
  let count = 0
  for (const path of ['/fr/ship', '/characters', '/tour', '/arena']) {
    page.set({ url: new URL(path, location.href), data: { localizedContent: {} } })
    if (path === '/fr/ship') transitions()
    for (const profile of HATSU_PROFILES)
      for (const fixture of fixtures) {
        attempt(profile, fixture, path)
        count++
      }
  }
  return count
}
function sequence(kind, exercise) {
  const main = document.createElement('main')
  main.innerHTML = fixtures.slice(0, 3).join('')
  document.body.append(main)
  const app = mount(Effects, { target: document.body, props: { surface: 'map' } })
  activeHatsu.set(HATSU_PROFILES.find((p) => p.kind === kind))
  flushSync()
  const buttons = [...main.querySelectorAll('button')]
  function click(index) {
    buttons[index].click()
    flushSync()
    return buttons[index]
  }
  exercise(click, buttons)
  activeHatsu.set(null)
  flushSync()
  unmount(app)
  main.remove()
}
function transitions() {
  sequence('bookmark', (click, buttons) => {
    click(0)
    click(0)
    click(1)
    click(2)
    if (buttons.map((b) => b.classList.contains('hatsu-bookmarked')).join() !== 'true,true,false')
      throw Error('Bookmark limit')
  })
  sequence('coin-growth', (click, buttons) => {
    if (click(1).dataset.hatsuLevel !== '1' || click(1).dataset.hatsuLevel !== '10')
      throw Error('Coin retention')
    if (click(2).dataset.hatsuLevel !== '1' || buttons[1].dataset.hatsuLevel !== '0')
      throw Error('Coin transfer')
  })
  sequence('chain-bind', (click) => {
    if (!click(1).classList.contains('hatsu-invalid-chain-target')) throw Error('Jail vow')
  })
  sequence('chain-bind', (click) => {
    if (!click(2).classList.contains('hatsu-chain-jailed')) throw Error('Spider escaped')
  })
}
