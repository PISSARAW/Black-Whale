import { readPoem } from '@black-whale/ability-modules'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  RESTRICTED_SELECTOR,
  controlsOf,
  isRestricted,
  liftRestriction,
  counterOn,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'cardIndex'
  | 'm'
  | 'parallelFutureVisible'
  | 'points'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'sequence'
  | 'status'
  | 'stolenTarget'
  | 'targetLabel'
>

export const surveillanceActions = {
  surveillance: (ctx, { target, x, y, label }) => {
    ctx.selectedElements.forEach((element) => element.classList.remove('hatsu-secret-window'))
    ctx.selectedElements = [target]
    ctx.remember(target).classList.add('hatsu-secret-window')
    const change = target.dataset.hatsuNextChange || 'stable'
    const alert = change === 'dead' || change === 'moved'
    ctx.points = [{ x, y, label, id: ++ctx.sequence, alert, details: [`Next chapter: ${change}`] }]
    ctx.status = ctx.m['surveillance'].recorded(change === 'dead', change === 'moved', label)
    return true
  },

  future: (ctx, { target, x, y, label }) => {
    ctx.addPoint({ x, y }, ctx.m.tokens.predicted(label))
    ctx.remember(target).classList.add('hatsu-future-afterimage')
    ctx.status = ctx.m['future'].predicted(ctx.parallelFutureVisible, label, ctx.points.length)
    return true
  },

  resurrection: (ctx, { target, x, y, label }) => {
    const killer = target
    ctx.remember(killer).classList.add('hatsu-camilla-killer')
    ctx.status = ctx.m['resurrection'].killed(label)
    ctx.addPoint({ x, y }, label)
    ctx.schedule(() => {
      ctx.remember(killer).classList.add('hatsu-cat-crushed')
      killer.style.pointerEvents = 'none'
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' })
      ctx.status = ctx.m['resurrection'].absorbed(label)
    }, 900)
    return true
  },

  poetry: (ctx, { target, x, y, label }) => {
    // The effect depends on the
    // word of invocation in it: "light" purifies, fire burns. A seasonal word
    // makes it stronger, and a poem with neither stays a piece of paper.
    ctx.addPoint({ x, y }, label)
    ctx.cardIndex += 1
    if (ctx.cardIndex < 3) {
      ctx.remember(target).classList.add('hatsu-haiku-line')
      ctx.status = ctx.m['poetry'].line(ctx.cardIndex)
      return true
    }
    ctx.cardIndex = 0
    const poem = ctx.points
      .slice(-3)
      .map((point) => point.label)
      .join(' / ')
    const { enhanced: seasonal, invocation } = readPoem(poem)
    document.body.classList.add('hatsu-haiku-weather')
    if (invocation === 'purification') {
      const purified = target.closest<HTMLElement>('section, article') || target
      let cleared = 0
      for (const sealed of [
        purified,
        ...purified.querySelectorAll<HTMLElement>(RESTRICTED_SELECTOR),
      ]) {
        if (!isRestricted(sealed)) continue
        ctx.remember(sealed)
        liftRestriction(sealed)
        cleared += 1
      }
      ctx.status = ctx.m['poetry'].light({
        target: ctx.targetLabel(purified),
        verse: poem,
        cleared,
        seasonal,
      })
      ctx.addPoint({ x, y }, seasonal ? ctx.m.tokens.lightSeasonal : ctx.m.tokens.light)
      return true
    }
    if (invocation === 'fire') {
      const burnt = ctx.remember(target)
      burnt.classList.add('hatsu-haiku-burnt')
      burnt.style.pointerEvents = 'none'
      burnt.style.opacity = seasonal ? '.1' : '.3'
      ctx.status = ctx.m['poetry'].fire(poem, label, seasonal)
      ctx.addPoint({ x, y }, seasonal ? ctx.m.tokens.fireSeasonal : ctx.m.tokens.fire, {
        alert: true,
      })
      return true
    }
    ctx.remember(target).classList.add('hatsu-haiku-weak')
    ctx.status = ctx.m['poetry'].inert(poem)
    ctx.addPoint({ x, y }, ctx.m.tokens.noInvocation, { alert: true })
    return true
  },

  restoration: (ctx, { target, x, y, label }) => {
    if (ctx.selectedElements.length) return true
    ctx.selectedElements = [target]
    ctx.status = ctx.m['restoration'].restored(0, label)
    ctx.schedule(() => {
      ctx.selectedElements = []
      if (!target.isConnected) return
      ctx.remember(target).classList.add('hatsu-restored')
      ctx.status = ctx.m['restoration'].restored(1, label)
      ctx.addPoint({ x, y }, ctx.m.tokens.rested(1))
    }, 3000)
    return true
  },

  transformation: (ctx, { target, x, y, label }) => {
    // The small body is a real trade: it hides how strong she is by actually
    // being weaker. Reverting gives all of it back, and then some.
    const element = ctx.remember(target)
    const small = element.classList.toggle('hatsu-transformed-body')
    element.style.transition = 'transform .45s ease'
    ctx.applyTransform(element, small ? 'scale(.74)' : 'scale(1.05)')
    const controls = controlsOf(element)
    // One control still works small: the disguise has to remain convincing.
    for (const control of controls.slice(small ? 1 : 0)) {
      ctx.remember(control)
      control.style.pointerEvents = small ? 'none' : 'auto'
      control.style.opacity = small ? '.4' : '1'
    }
    ctx.status = ctx.m['transformation'].toggled({
      active: small,
      disabled: Math.max(0, controls.length - 1),
      total: controls.length,
      label,
    })
    ctx.addPoint({ x, y }, small ? ctx.m.tokens.small(label) : ctx.m.tokens.trueForm(label))
    return true
  },

  rhythm: (ctx, { target, x, y, label }) => {
    // Prologue is not a rhythm game. The piece conjures warrior attire and a
    // spear: what it dresses gains reach, and stops being easy to reach.
    const armed = ctx.remember(target)
    armed.classList.add('hatsu-prologue-armed')
    armed.dataset.hatsuConjured = 'prologue'
    document.body.classList.add('hatsu-rhythm')
    const reach = Array.from(target.parentElement?.children || [])
      .filter(
        (sibling): sibling is HTMLElement => sibling instanceof HTMLElement && sibling !== target,
      )
      .slice(0, 3)
    for (const struck of reach) {
      ctx.remember(struck).classList.add('hatsu-spear-reach')
      struck.style.transition = 'transform .35s ease'
      ctx.applyTransform(struck, 'translateX(-10px)')
    }
    ctx.status = ctx.m['rhythm'].armed(reach.length, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.armed(label))
    return true
  },

  impact: (ctx, { target, x, y, label }) => {
    // Once the dance is finished the sphere does not drop, it chases — and the
    // only thing that saves you is being out of earshot of the music.
    const element = ctx.remember(target)
    element.classList.add('hatsu-jupiter-impact')
    document.body.classList.add('hatsu-rhythm')
    let pass = 0
    const pursue = () => {
      if (!element.isConnected) return
      const rect = element.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > innerHeight) {
        ctx.status = ctx.m['impact'].escaped(label)
        return
      }
      pass += 1
      element.style.transition = 'transform .45s cubic-bezier(.3,.9,.2,1), max-height .45s ease'
      ctx.applyTransform(element, `scale(${1 - pass * 0.13})`)
      if (pass >= 4) {
        element.style.maxHeight = '0'
        element.style.minHeight = '0'
        element.style.overflow = 'hidden'
        element.style.opacity = '.08'
        ctx.status = ctx.m['impact'].caught(label)
        return
      }
      ctx.status = ctx.m['impact'].chasing(label, pass)
      ctx.schedule(pursue, 700)
    }
    ctx.status = ctx.m['impact'].conjured(label)
    ctx.addPoint({ x, y }, label)
    ctx.schedule(pursue, 500)
    return true
  },

  mimicry: (ctx, { target, x, y, label }) => {
    // He can hold a face only as long as he spent with it. Watching longer buys
    // more time; there is no size limit, and the form drops on its own.
    const model = ctx.selectedElements[0]
    if (!model || model === target) {
      if (!model) ctx.selectedElements = [target]
      const studied = ctx.remember(ctx.selectedElements[0])
      const spoken = counterOn(studied)
      studied.classList.add('hatsu-model')
      ctx.status = ctx.m['mimicry'].studied(spoken * 2, label)
      ctx.addPoint({ x, y }, `${spoken * 2}s`)
      return true
    }
    const budget = Number(model.dataset.hatsuLevel || 1) * 2000
    const source = getComputedStyle(model)
    const shape = model.getBoundingClientRect()
    const transformed = ctx.remember(target)
    // Copying the model's colours changed nothing: everything in the archive is
    // already the same colour. What tells two things apart here is their size
    // and what they say, so that is what the form takes — the target ends up the
    // model's shape, wearing the model's name.
    transformed.style.width = `${Math.round(shape.width)}px`
    transformed.style.height = `${Math.round(shape.height)}px`
    transformed.style.overflow = 'hidden'
    transformed.style.boxSizing = 'border-box'
    transformed.style.transition = 'width .4s ease, height .4s ease'
    transformed.style.background = source.backgroundColor
    transformed.style.color = source.color
    transformed.style.borderRadius = source.borderRadius
    transformed.style.fontFamily = source.fontFamily
    transformed.dataset.hatsuForgery = ctx.targetLabel(model).slice(0, 24)
    transformed.classList.add('hatsu-metamorphosen')
    ctx.selectedElements = [model, transformed]
    ctx.status = ctx.m['mimicry'].copied(ctx.targetLabel(model), label, budget / 1000)
    ctx.addPoint({ x, y }, label)
    ctx.schedule(() => {
      transformed.classList.remove('hatsu-metamorphosen')
      delete transformed.dataset.hatsuForgery
      for (const property of [
        'background',
        'color',
        'border-radius',
        'font-family',
        'width',
        'height',
        'overflow',
        'box-sizing',
      ])
        transformed.style.removeProperty(property)
      ctx.status = ctx.m['mimicry'].expired(ctx.targetLabel(model), label)
    }, budget)
    return true
  },

  theft: (ctx, { target, x, y }) => {
    const control = target.closest<HTMLElement>('a, button')
    if (!control) {
      ctx.status = ctx.m['theft'].needsControl()
      return true
    }
    ctx.stolenTarget = control
    ctx.remember(control)
    control.style.opacity = '.22'
    control.style.pointerEvents = 'none'
    control.classList.add('hatsu-stolen')
    ctx.status = ctx.m['theft'].sealed(ctx.targetLabel(control))
    ctx.addPoint({ x, y }, ctx.targetLabel(control))
    return true
  },

  bookmark: (ctx, { target, x, y, label }) => {
    // The bookmark is the loophole in Skill Hunter: it keeps one page usable
    // while the book is open on another, which is what gets him two at once.
    const held = ctx.selectedElements.filter((element) => element.isConnected)
    if (held.includes(target)) {
      ctx.status = ctx.m['bookmark'].alreadyHeld(label)
      return true
    }
    if (held.length >= 2) {
      ctx.status = ctx.m['bookmark'].twoOnly(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.twoOnly, { alert: true })
      return true
    }
    ctx.selectedElements = [...held, target]
    ctx.remember(target)
    target.style.position = 'sticky'
    target.style.top = `${5 + held.length * 5}rem`
    target.style.zIndex = String(35 - held.length)
    target.classList.add('hatsu-bookmarked')
    ctx.status = ctx.m['bookmark'].pinned(
      held.length === 0,
      held[0] ? ctx.targetLabel(held[0]) : '',
      label,
    )
    ctx.addPoint({ x, y }, label)
    return true
  },

  devour: (ctx, { target, x, y, label }) => {
    // The fish only lives behind closed doors, and its victim keeps standing:
    // no pain, no bleeding, nothing visibly wrong, right up until it is gone.
    const room = target.closest<HTMLElement>('section, article, li') || target
    if (room.querySelector('a[href]')) {
      ctx.status = ctx.m['devour'].notSealed(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.notSealed, { alert: true })
      return true
    }
    const element = ctx.remember(target)
    const bites = counterOn(element)
    element.classList.add('hatsu-devoured')
    element.style.setProperty('--devoured', String(Math.min(1, bites / 4)))
    if (bites >= 4) {
      element.style.color = 'transparent'
      element.style.textShadow = 'none'
      ctx.status = ctx.m['devour'].eaten(label)
    } else ctx.status = ctx.m['devour'].biting(label, bites)
    ctx.addPoint({ x, y }, ctx.m.tokens.bite(bites))
    return true
  },

  pocket: (ctx, { target, x, y, label }) => {
    // The cloth takes nothing away. It wraps, it shrinks, and it lets the same
    // thing back out at full size, unharmed — people included.
    const element = ctx.remember(target)
    const wrapped = element.classList.toggle('hatsu-fun-fun-wrapped')
    element.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'
    element.style.transformOrigin = 'left top'
    ctx.applyTransform(element, wrapped ? 'scale(.16) rotate(-6deg)' : 'scale(1)')
    ctx.status = ctx.m['pocket'].wrapped(wrapped, label)
    ctx.addPoint({ x, y }, wrapped ? ctx.m.tokens.wrapped(label) : ctx.m.tokens.released(label))
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
