import { canPayAura } from '../../../../packages/nen-engine/src/cast'
import { canUseHatsu } from '../../../../packages/nen-engine/src/techniques'
import type { Expedition } from './island'
import {
  advanceIslandNen,
  createIslandNen,
  heldNen,
  nenTechnique,
  type IslandNen,
  type NenControl,
} from './islandNen'
import { castHatsu, characterHatsu, type Hatsu, type HatsuResult } from './nenHatsu'

type Options = {
  readExpedition: () => Expedition
  readHeading: () => number
  readCharacter: () => string
  onState: (state: IslandNen) => void
  onMessage: (message: string) => void
  onSong: () => void
  prepareHatsu: (hatsu: Hatsu) => HatsuResult | undefined
}

const keys = new Set(['v', 'c', 'i', 'k', 'l'])

export function makeNenSession(options: Options) {
  const keyboard = new Set<string>()
  const manual = new Set<NenControl>()
  let state = createIslandNen()
  let lastTime = 0
  let messageUntil = 0

  function apply(next: IslandNen) {
    if (next === state) return
    state = next
    options.onState(next)
  }

  function active() {
    return new Set([...manual, ...heldNen(keyboard)])
  }

  function sync() {
    const technique = nenTechnique(state.technique, active(), state.exhausted)
    if (technique !== state.technique) {
      apply({ ...state, technique, cast: canUseHatsu(technique) ? state.cast : undefined })
    }
  }

  function message(text: string) {
    messageUntil = performance.now() + 4500
    options.onMessage(text)
  }

  function useHatsu() {
    if (state.cast) return message('Un Hatsu est déjà en cours.')
    if (!canUseHatsu(state.technique))
      return message('Il faut sortir du Zetsu pour utiliser ton Hatsu.')
    const hatsu = characterHatsu(options.readCharacter())
    if (!hatsu) return
    if (state.exhausted || !canPayAura({ aura: state.aura, cost: hatsu.cost }))
      return message('Ta réserve d’aura est trop basse.')
    const result =
      options.prepareHatsu(hatsu) ??
      castHatsu(hatsu, options.readExpedition(), options.readHeading())
    message(result.message)
    if (!result.cast) return
    apply({ ...state, aura: state.aura - hatsu.cost, cast: result.cast })
    if (hatsu.kind === 'song') options.onSong()
  }

  function clear() {
    keyboard.clear()
    manual.clear()
    sync()
  }

  return {
    keydown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      if (!keys.has(key)) return false
      if ((key === 'i' || key === 'k') && !keyboard.has('v')) return false
      event.preventDefault()
      if (event.repeat || keyboard.has(key)) return true
      keyboard.add(key)
      if (key === 'l') useHatsu()
      else sync()
      return true
    },
    keyup(event: KeyboardEvent) {
      if (keyboard.delete(event.key.toLowerCase())) sync()
    },
    toggle(control: NenControl) {
      if (manual.has(control)) manual.delete(control)
      else {
        manual.delete('zetsu')
        if (control === 'zetsu') manual.clear()
        manual.add(control)
      }
      sync()
    },
    useHatsu,
    reportImpact: message,
    interruptHatsu() {
      if (state.cast) apply({ ...state, cast: undefined })
    },
    mount() {
      lastTime = performance.now()
      const timer = window.setInterval(() => {
        if (document.hidden) return
        const now = performance.now()
        const seconds = Math.min((now - lastTime) / 1000, 0.18)
        lastTime = now
        if (messageUntil && now >= messageUntil) {
          options.onMessage('')
          messageUntil = 0
        }
        apply(
          advanceIslandNen(state, {
            seconds,
            position: options.readExpedition().position,
            held: active(),
          }),
        )
      }, 65)
      window.addEventListener('blur', clear)
      document.addEventListener('visibilitychange', clear)
      return () => {
        window.clearInterval(timer)
        window.removeEventListener('blur', clear)
        document.removeEventListener('visibilitychange', clear)
      }
    },
  }
}
