import { canBindSpider } from '../cast'
import { deactivateHatsu } from '../hatsuState.js'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  RESTRICTED_SELECTOR,
  controlsOf,
  isRestricted,
  liftRestriction,
  counterOn,
  distanceBetween,
  kinOf,
  isNenMade,
  SMALL_HOST_AREA,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'capturedTechniques'
  | 'cardIndex'
  | 'crossGameTarget'
  | 'dowsingSignal'
  | 'executeSiteTarget'
  | 'floatingCards'
  | 'm'
  | 'profilesFromTarget'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'sequence'
  | 'status'
  | 'studyCount'
  | 'targetLabel'
  | 'tribunalCards'
>

export const disguiseActions = {
  disguise: (ctx, { target, x, y, label }) => {
    const element = ctx.remember(target)
    const texture = (Number(element.dataset.hatsuLevel || 0) + 1) % 4
    const forgery = ctx.m.tokens.forgeries[texture]
    element.dataset.hatsuLevel = String(texture)
    element.dataset.hatsuForgery = forgery
    element.classList.add('hatsu-texture-surprise')
    element.style.setProperty('--texture-index', String(texture))
    element.setAttribute('aria-label', ctx.m.tokens.forgeryAria(forgery))
    ctx.status = ctx.m['disguise'].forged(label, forgery)
    ctx.addPoint({ x, y }, label)
    return true
  },

  scarlet: (ctx, { target, x, y }) => {
    // Emperor Time is not a repair job on one element: it raises Force and
    // Accuracy to 100% in every category at once, and bills an hour of life per
    // second it stays on. So it sweeps a whole scope, and it keeps the tab.
    const scope = target.closest<HTMLElement>('section, article, main') || target
    const sealed = [scope, ...scope.querySelectorAll<HTMLElement>(RESTRICTED_SELECTOR)]
    let freed = 0
    for (const element of sealed) {
      if (!isRestricted(element)) continue
      ctx.remember(element).classList.add('hatsu-full-efficiency')
      liftRestriction(element)
      freed += 1
    }
    for (const details of scope.querySelectorAll('details')) {
      if (!(details instanceof HTMLDetailsElement) || details.open) continue
      ctx.remember(details)
      details.open = true
      freed += 1
    }
    ctx.studyCount += 1
    const life = ctx.studyCount * 3
    ctx.status = ctx.m['scarlet'].swept(ctx.targetLabel(scope), freed, life)
    ctx.addPoint({ x, y }, `100% · −${life}h`, { alert: !freed })
    return true
  },

  'chain-rule': (ctx, { target, x, y, label }) => {
    // The syringe asks no questions and sets no conditions: it drains the aura,
    // takes one ability with it, and the owner stays in Zetsu until it is given
    // back. Stealth Dolphin is what does something with what it took.
    const techniques = ctx.profilesFromTarget(target)
    if (!techniques.length) {
      ctx.status = ctx.m['chain-rule'].nothingToTake(label)
      ctx.addPoint({ x, y }, label, { alert: true })
      return true
    }
    const drained = ctx.remember(target)
    drained.classList.add('hatsu-aura-drained')
    drained.style.filter = 'saturate(.25)'
    ctx.capturedTechniques = techniques.slice(0, 1)
    drained.setAttribute('aria-disabled', 'true')
    for (const control of controlsOf(drained)) {
      ctx.remember(control)
      control.style.pointerEvents = 'none'
    }
    ctx.status = ctx.m['chain-rule'].drained(ctx.capturedTechniques[0].name, label)
    ctx.addPoint({ x, y }, label, { details: techniques.map((technique) => technique.name) })
    return true
  },

  'chain-bind': (ctx, { target, x, y, label }) => {
    const name = target.dataset.hatsuCharacterName || label
    const factions = target.dataset.hatsuFactions?.split('|') ?? []
    if (!canBindSpider(factions.includes('spider'))) {
      ctx.remember(target).classList.add('hatsu-invalid-chain-target')
      ctx.status = ctx.m['chain-bind'].vowViolated(name)
      ctx.addPoint({ x, y }, ctx.m.tokens.fatalVow, { alert: true })
      ctx.schedule(() => deactivateHatsu(), 1400)
    } else {
      ctx.remember(target).classList.add('hatsu-chain-jailed')
      target.style.pointerEvents = 'none'
      ctx.status = ctx.m['chain-bind'].bound(name)
      ctx.addPoint({ x, y }, name)
    }
    return true
  },

  dowsing: (ctx, { target, x, y, label }) => {
    const uncertainty = /unknown|suspect|probable|unconfirmed|possibly|alleged/i.test(
      `${label} ${target.textContent || ''}`,
    )
    ctx.dowsingSignal = uncertainty
      ? 92
      : Math.min(88, 35 + target.querySelectorAll('a,button').length * 12)
    ctx.remember(target).classList.add(uncertainty ? 'hatsu-dowsing-alert' : 'hatsu-dowsing-found')
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    target.focus({ preventScroll: true })
    ctx.status = ctx.m['dowsing'].probed(uncertainty, label, ctx.dowsingSignal)
    ctx.addPoint({ x, y }, label, { alert: uncertainty, details: [`Signal ${ctx.dowsingSignal}%`] })
    return true
  },

  enhance: (ctx, { target, x, y, label }) => {
    // Enhancement makes what is already there bigger and harder. It never opens
    // anything that was closed — that is somebody else's category.
    const element = ctx.remember(target)
    const level = Math.min(5, counterOn(element))
    element.dataset.hatsuLevel = String(level)
    element.classList.add('hatsu-reinforced')
    // The scale is on `.hatsu-reinforced` itself, keyed off this variable.
    element.style.setProperty('--reinforcement', String(level))
    if (level === 5) {
      for (const neighbour of Array.from(element.parentElement?.children || [])) {
        if (!(neighbour instanceof HTMLElement) || neighbour === element) continue
        ctx.remember(neighbour).classList.add('hatsu-reinforced-spill')
      }
    }
    ctx.status = ctx.m['enhance'].reinforced(level === 5, label, level)
    ctx.addPoint({ x, y }, ctx.m.tokens.ren(level))
    return true
  },

  growth: (ctx, { target, x, y, label }) => {
    const element = ctx.remember(target)
    const living = Boolean(target.closest('[data-hatsu-character]'))
    const increment = living ? 1 : 2
    const level = Math.min(10, Number(element.dataset.hatsuLevel || 0) + increment)
    element.dataset.hatsuLevel = String(level)
    element.classList.add('hatsu-erigeron-grown')
    ctx.applyTransform(element, `scale(${1 + level * 0.035})`)
    element.style.filter = `saturate(${1 + level * 0.08}) brightness(${1 + level * 0.025})`
    const details = target.closest('details') || target.querySelector('details')
    if (details instanceof HTMLDetailsElement) {
      ctx.remember(details)
      details.open = true
    }
    const dormant = target.querySelector<HTMLElement>('[hidden], [aria-hidden="true"]')
    if (dormant) {
      ctx.remember(dormant)
      dormant.hidden = false
      dormant.removeAttribute('aria-hidden')
    }
    ctx.status = ctx.m['growth'].grown(living, label, level)
    ctx.addPoint({ x, y }, ctx.m.tokens.grow(level))
    return true
  },

  vehicle: (ctx, { target, x, y, label }) => {
    if (ctx.selectedElements.includes(target) && ctx.selectedElements.length >= 2) {
      const fuel = ctx.selectedElements.length * 20
      ctx.selectedElements.forEach((passenger, index) => {
        ctx.remember(passenger)
        passenger.style.transition = 'transform 1s cubic-bezier(.2,.8,.2,1), filter .9s ease'
        // The fuel is the passengers' own aura, so they arrive spent.
        passenger.style.filter = 'saturate(.35) brightness(.85)'
        ctx.applyTransform(
          passenger,
          `translateX(${Math.min(innerWidth * 0.45, 360)}px) translateY(${index * 4}px) scale(.82)`,
        )
      })
      ctx.status = ctx.m['vehicle'].launched(ctx.selectedElements.length, fuel)
    } else if (ctx.selectedElements.length < 5 && !ctx.selectedElements.includes(target)) {
      ctx.selectedElements = [...ctx.selectedElements, target]
      ctx.remember(target).classList.add('hatsu-passenger')
      ctx.status = ctx.m['vehicle'].boarding(ctx.selectedElements.length)
      ctx.addPoint({ x, y }, label)
    } else if (ctx.selectedElements.includes(target)) {
      ctx.status = ctx.m['vehicle'].alreadyAboard(label)
    } else {
      ctx.status = ctx.m['vehicle'].full(label)
    }
    return true
  },

  scout: (ctx, { target, x, y, label }) => {
    // The aura ball can only take hold of a small living thing — a hamster is
    // the ceiling — and it slides off anything that was made out of aura.
    if (isNenMade(target)) {
      ctx.status = ctx.m['scout'].conjured(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.conjured, { alert: true })
      return true
    }
    const rect = target.getBoundingClientRect()
    const size = Math.round(rect.width * rect.height)
    if (size > SMALL_HOST_AREA) {
      ctx.status = ctx.m['scout'].tooBig(Math.round(size / SMALL_HOST_AREA), label)
      ctx.addPoint({ x, y }, ctx.m.tokens.tooBig, { alert: true })
      return true
    }
    ctx.floatingCards = [
      {
        id: ++ctx.sequence,
        x: Math.min(innerWidth - 270, x + 25),
        y: Math.min(innerHeight - 160, y + 20),
        label: `${label} · ${target.querySelectorAll('a').length} paths · ${target.querySelectorAll('[data-hatsu-character]').length} auras`,
        kind: 'projection',
      },
    ]
    ctx.remember(target).classList.add('hatsu-little-eye-host')
    ctx.status = ctx.m['scout'].taken(size)
    ctx.addPoint({ x, y }, label)
    return true
  },

  tribunal: (ctx, { target, x, y, label }) => {
    // Blue admits to the court, Yellow puts the defendant under its control,
    // the reversed Yellow boxes them in — briefly, it wears off — and Red
    // dismisses them, which means out of the court, not off the page.
    if (ctx.crossGameTarget !== target) {
      ctx.crossGameTarget = target
      ctx.cardIndex = 0
    }
    const element = ctx.remember(target)
    if (ctx.cardIndex === 0) {
      element.classList.add('hatsu-cross-blue')
      ctx.status = ctx.m['tribunal'].blue(label)
      ctx.cardIndex = 1
    } else if (ctx.cardIndex === 1) {
      element.classList.add('hatsu-cross-warning')
      ctx.executeSiteTarget(element)
      ctx.status = ctx.m['tribunal'].yellow(label)
      ctx.cardIndex = 2
    } else if (ctx.cardIndex === 2) {
      element.classList.add('hatsu-cross-restrained')
      element.setAttribute('aria-disabled', 'true')
      for (const control of controlsOf(element)) {
        ctx.remember(control)
        control.style.pointerEvents = 'none'
      }
      ctx.status = ctx.m['tribunal'].yellowReversed(label)
      ctx.cardIndex = 3
      // Restraint wears off quickly and can simply be issued again.
      ctx.schedule(() => {
        element.classList.remove('hatsu-cross-restrained')
        element.removeAttribute('aria-disabled')
        for (const control of controlsOf(element)) control.style.pointerEvents = 'auto'
        if (ctx.crossGameTarget === element) ctx.cardIndex = 1
        ctx.status = ctx.m['tribunal'].released(label)
      }, 3200)
    } else {
      element.classList.add('hatsu-cross-expelled')
      element.style.opacity = '.3'
      element.style.pointerEvents = 'none'
      ctx.crossGameTarget = null
      ctx.cardIndex = 0
      ctx.status = ctx.m['tribunal'].red(label)
    }
    ctx.addPoint({ x, y }, ctx.tribunalCards[Math.min(3, ctx.cardIndex)])
    return true
  },

  curse: (ctx, { target, x, y, label }) => {
    // Beyond chose the victim decades ago and chose the sacrifice himself, in
    // the same moment. Nobody picks the carrier, the mark cannot be seen without
    // Gyo, and he left no signature on it that points back at him.
    if (!ctx.selectedElements.length) {
      // "Among its own": the sacrifice is a different passenger of the victim's
      // own camp, chosen at the same moment and left somewhere else entirely.
      // Hiding it inside the victim, as this did, left Gyo nothing to search.
      const kin = kinOf(target)
      if (!kin.length) {
        ctx.status = ctx.m['curse'].noKin(label)
        ctx.addPoint({ x, y }, ctx.m.tokens.noTrace, { alert: true })
        return true
      }
      const sacrifice = kin[label.length % kin.length]
      ctx.selectedElements = [target, sacrifice]
      ctx.remember(target).classList.add('hatsu-curse-victim')
      // The mark shows nothing: no class, only the bookkeeping Gyo answers to.
      ctx.remember(sacrifice).dataset.hatsuLevel = 'cursed'
      ctx.status = ctx.m['curse'].victim(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.victim(label))
      return true
    }
    const [victim, sacrifice] = ctx.selectedElements
    if (target !== sacrifice) {
      // Gyo: the mark is invisible, so all the search returns is how close the
      // aura felt — which is what makes finding it worth doing.
      const near = distanceBetween(target, sacrifice) < 160
      ctx.remember(target).classList.add(near ? 'hatsu-beyond-cursed' : 'hatsu-gyo-empty')
      ctx.status = ctx.m['curse'].searched(near, label)
      ctx.addPoint({ x, y }, near ? ctx.m.tokens.markFound : ctx.m.tokens.noTrace, { alert: !near })
      return true
    }
    ctx.remember(sacrifice).classList.add('hatsu-sacrifice-dead')
    ctx.remember(victim).classList.add('hatsu-curse-triggered')
    victim.style.pointerEvents = 'none'
    // The victim is somewhere else on the ship, which is the whole point of the
    // technique: it has to be shown dying at that distance.
    victim.scrollIntoView({ behavior: 'smooth', block: 'center' })
    ctx.status = ctx.m['curse'].spent(ctx.targetLabel(victim))
    ctx.addPoint({ x, y }, 'POST-MORTEM', { alert: true })
    return true
  },

  blast: (ctx, { target, x, y, label }) => {
    ctx.remember(target).classList.add('hatsu-air-blown')
    ctx.status = ctx.m['blast'].fired(0, label)
    ctx.addPoint({ x, y }, label)
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
