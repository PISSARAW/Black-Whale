import { setAmbientMuffled } from '$lib/audio/ambient.js'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  RESTRICTED_SELECTOR,
  controlsOf,
  isRestricted,
  liftRestriction,
  counterOn,
  isNenMade,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'birdDispatches'
  | 'capturedTechniques'
  | 'cursor'
  | 'executeSiteTarget'
  | 'm'
  | 'profile'
  | 'profilesFromTarget'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'sensesStage'
  | 'sequence'
  | 'status'
  | 'storeElement'
  | 'storedItems'
  | 'targetLabel'
  | 'trainingOrigin'
  | 'trainingTarget'
>

export const staffActions = {
  staff: (ctx, { target, x, y, label }) => {
    // The one thing known about it is that Saiyu sets its length at will, so
    // that is what it does: every thrust reaches one body further out.
    const reach = counterOn(ctx.remember(target))
    target.classList.add('hatsu-staff-pinned')
    const row = Array.from(target.parentElement?.children || []).filter(
      (sibling): sibling is HTMLElement => sibling instanceof HTMLElement,
    )
    const index = row.indexOf(target)
    const struck = row
      .slice(Math.max(0, index - reach), index + reach + 1)
      .filter((body) => body !== target)
    for (const hit of struck) {
      ctx.remember(hit)
      hit.style.transition = 'transform .35s ease'
      ctx.applyTransform(hit, `translateX(${(row.indexOf(hit) < index ? -1 : 1) * reach * 14}px)`)
      hit.style.pointerEvents = 'none'
    }
    ctx.status = ctx.m['staff'].reached(struck.length, reach, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.reach(reach))
    return true
  },

  senses: (ctx, { x, y }) => {
    ctx.sensesStage = (ctx.sensesStage + 1) % 4
    document.body.classList.toggle('hatsu-no-sight', ctx.sensesStage >= 1)
    document.body.classList.toggle('hatsu-no-hearing', ctx.sensesStage >= 2)
    document.body.classList.toggle('hatsu-no-speech', ctx.sensesStage >= 3)
    // Sealed hearing drowns the voyage theme rather than stopping it: the
    // visitor keeps their own audio setting, they just cannot hear through it.
    setAmbientMuffled(ctx.sensesStage >= 2)
    if (ctx.sensesStage >= 2) {
      document.querySelectorAll<HTMLMediaElement>('audio,video').forEach((media) => media.pause())
    }
    ctx.status = ctx.m['senses'].stage(ctx.sensesStage)
    ctx.addPoint({ x, y }, ['解', '見', '聞', '言'][ctx.sensesStage])
    return true
  },

  vacuum: (ctx, { target, x, y, label }) => {
    // Blinky refuses anything alive and anything made of Nen — which is exactly
    // how Shizuku spots a trap — but it will draw a foreign substance back out
    // of a living body, and Shizuku has to name aloud what she is taking.
    if (target.closest('[data-hatsu-character]')) {
      const foreign = Array.from(target.classList).filter((name) => name.startsWith('hatsu-'))
      for (const substance of foreign) target.classList.remove(substance)
      if (foreign.length) target.style.pointerEvents = 'auto'
      ctx.status = ctx.m['vacuum'].alive(foreign.length, label)
      ctx.addPoint({ x, y }, foreign.length ? ctx.m.tokens.cleaned : ctx.m.tokens.alive, {
        alert: !foreign.length,
      })
      return true
    }
    if (isNenMade(target) || target.dataset.hatsuFake) {
      ctx.status = ctx.m['vacuum'].nenTrap(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.nenTrap, { alert: true })
      return true
    }
    ctx.storeElement(target, label, 'vacuum')
    ctx.status = ctx.m['vacuum'].swallowed(label, ctx.storedItems.length)
    ctx.addPoint({ x, y }, label)
    return true
  },

  snakes: (ctx, { target, x, y, label }) => {
    // The marionette hides the user among ten, and only one of the ten can be
    // taken. Dropping it without taking anyone turns the curse back around.
    const field = ctx.selectedElements.filter((element) => element.isConnected)
    if (!field.includes(target)) {
      if (field.length >= 10) {
        ctx.status = ctx.m['snakes'].outOfRange(label)
        ctx.addPoint({ x, y }, ctx.m.tokens.outOfRange, { alert: true })
        return true
      }
      ctx.selectedElements = [...field, target]
      ctx.remember(target).classList.add('hatsu-suspect')
      ctx.status = ctx.m['snakes'].building(field.length + 1)
      ctx.addPoint({ x, y }, `${field.length + 1}`)
      return true
    }
    if (field.length < 10) {
      ctx.status = ctx.m['snakes'].alreadySuspect(label, field.length)
      return true
    }
    if (field.some((suspect) => suspect.classList.contains('hatsu-snake-victim'))) {
      ctx.status = ctx.m['snakes'].spent()
      ctx.addPoint({ x, y }, ctx.m.tokens.spent, { alert: true })
      return true
    }
    ctx.remember(target).classList.add('hatsu-snake-victim')
    target.style.pointerEvents = 'none'
    ctx.status = ctx.m['snakes'].drained(label)
    ctx.addPoint({ x, y }, label, { alert: true })
    return true
  },

  'training-shot': (ctx, { target, x, y, label }) => {
    ctx.trainingTarget = target
    ctx.trainingOrigin = { x: ctx.cursor.x, y: ctx.cursor.y }
    const trainee = ctx.remember(target)
    trainee.classList.add('hatsu-zetsu-test')
    trainee.style.pointerEvents = 'none'
    ctx.status = ctx.m['training-shot'].sealed()
    ctx.addPoint({ x, y }, label)
    ctx.schedule(() => {
      if (!ctx.trainingTarget) return
      ctx.trainingTarget.classList.add('hatsu-training-hit')
      ctx.trainingTarget.style.pointerEvents = 'auto'
      ctx.status = ctx.m['training-shot'].held(label)
      ctx.trainingTarget = null
    }, 3000)
    return true
  },

  serpent: (ctx, { target, x, y, label }) => {
    // A coil tightens; it does not toggle. Three turns and the arm lets go in
    // one motion, which is the only way anything gets out of it.
    const element = ctx.remember(target)
    const coils = counterOn(element)
    if (coils > 3) {
      element.dataset.hatsuLevel = '0'
      element.classList.remove('hatsu-serpent-bound')
      element.removeAttribute('aria-disabled')
      element.style.removeProperty('max-width')
      for (const control of controlsOf(element)) control.style.pointerEvents = 'auto'
      ctx.status = ctx.m['serpent'].released(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.freed(label))
      return true
    }
    element.classList.add('hatsu-serpent-bound')
    element.style.transition = 'max-width .4s ease'
    element.style.maxWidth = `${100 - coils * 18}%`
    if (coils >= 2) {
      element.setAttribute('aria-disabled', 'true')
      for (const control of controlsOf(element)) {
        ctx.remember(control)
        control.style.pointerEvents = 'none'
      }
    }
    ctx.status = ctx.m['serpent'].coiling({
      fullyBound: coils >= 3,
      pinned: coils >= 2,
      coils,
      label,
    })
    ctx.addPoint({ x, y }, ctx.m.tokens.coil(coils))
    return true
  },

  flock: (ctx, { target, x, y, label }) => {
    const link = target.closest<HTMLAnchorElement>('a')
    ctx.birdDispatches = [
      ...ctx.birdDispatches.slice(-7),
      { id: ++ctx.sequence, label, href: link?.href || null },
    ]
    ctx.remember(target).classList.add('hatsu-bird-dispatched')
    ctx.status = ctx.m['flock'].dispatched(ctx.birdDispatches.length, label)
    ctx.addPoint({ x, y }, label)
    return true
  },

  relay: (ctx, { target, x, y, label }) => {
    const element = ctx.remember(target)
    const stage = Math.min(3, Number(element.dataset.hatsuLevel || 0) + 1)
    element.dataset.hatsuLevel = String(stage)
    element.classList.add('hatsu-relay-cargo')
    element.style.transition = 'transform .65s ease, opacity .4s'
    ctx.applyTransform(
      element,
      `translateX(${stage * (innerWidth < 700 ? 28 : 75)}px) scale(${1 - stage * 0.08})`,
    )
    element.style.opacity = String(1 - stage * 0.15)
    if (stage === 3) ctx.storeElement(element, label, 'relay')
    ctx.status = ctx.m['relay'].staged(label, stage === 3, stage)
    ctx.addPoint({ x, y }, ctx.m.tokens.relay(stage))
    return true
  },

  healing: (ctx, { target, x, y, label }) => {
    // Enhancement drawn through the cross closes wounds. It has nothing to say
    // to something that is not wounded, and it takes two passes to finish one.
    const wounded = isRestricted(target)
      ? target
      : target.querySelector<HTMLElement>(RESTRICTED_SELECTOR)
    if (!wounded) {
      ctx.status = ctx.m['healing'].unhurt(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.unhurt, { alert: true })
      return true
    }
    const stage = counterOn(ctx.remember(wounded))
    wounded.classList.add('hatsu-holy-healed')
    wounded.style.transition = 'opacity .4s ease'
    wounded.style.opacity = String(Math.min(1, 0.3 + stage * 0.35))
    if (stage >= 2) liftRestriction(wounded)
    ctx.status = ctx.m['healing'].mending(stage >= 2, ctx.targetLabel(wounded))
    ctx.addPoint({ x, y }, stage >= 2 ? ctx.m.tokens.healed(label) : ctx.m.tokens.mending(stage))
    return true
  },

  'heart-vow': (ctx, { target, x, y, label }) => {
    // The chain goes into one heart and the rules are declared onto that same
    // subject — two per stake at most. Touching anything else is the violation.
    const subject = ctx.selectedElements[0]
    if (!subject?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-vow-subject')
      target.dataset.hatsuLevel = '0'
      ctx.status = ctx.m['heart-vow'].staked(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.heart(label))
      return true
    }
    if (target === subject) {
      const clauses = counterOn(subject)
      if (clauses > 2) {
        subject.dataset.hatsuLevel = '2'
        ctx.status = ctx.m['heart-vow'].twoRules(label)
        return true
      }
      subject.classList.add('hatsu-vow-clause')
      ctx.status = ctx.m['heart-vow'].declared(clauses, label)
      ctx.addPoint({ x, y }, ctx.m.tokens.rule(clauses))
      return true
    }
    ctx.remember(subject)
    subject.style.pointerEvents = 'none'
    subject.setAttribute('aria-disabled', 'true')
    subject.classList.add('hatsu-vow-enforced')
    ctx.remember(target).classList.add('hatsu-vow-violation')
    ctx.status = ctx.m['heart-vow'].broken(ctx.targetLabel(subject), label)
    ctx.addPoint({ x, y }, ctx.m.tokens.stake, { alert: true })
    return true
  },

  'ability-loan': (ctx, { target, x, y, label }) => {
    // The dolphin cannot steal anything. It reads what Steal Chain already took,
    // hands it to one recipient — a non-user has their nodes forced open by it —
    // and the loan is spent after a single use.
    if (!ctx.capturedTechniques.length) {
      ctx.status = ctx.m['ability-loan'].empty()
      ctx.addPoint({ x, y }, ctx.m.tokens.empty, { alert: true })
      return true
    }
    const [loaned] = ctx.capturedTechniques
    if (!ctx.selectedElements.length) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-dolphin-analyzed')
      ctx.status = ctx.m['ability-loan'].readOut(loaned.name, loaned.rule)
      ctx.addPoint({ x, y }, loaned.name, { details: [loaned.rule, loaned.cost] })
      return true
    }
    const recipient = ctx.remember(target)
    recipient.classList.add('hatsu-dolphin-recipient')
    const awakened = !ctx.profilesFromTarget(target).length
    if (awakened) recipient.classList.add('hatsu-nodes-opened')
    ctx.executeSiteTarget(recipient)
    ctx.capturedTechniques = []
    ctx.selectedElements = []
    ctx.status = ctx.m['ability-loan'].spent(loaned.name, label, awakened)
    ctx.addPoint({ x, y }, ctx.m.tokens.spentAbility(loaned.name))
    return true
  },

  'ability-lending': (ctx, { target, x, y, label }) => {
    const recipient = ctx.remember(target)
    recipient.classList.add('hatsu-stand-by-me-recipient')
    ctx.executeSiteTarget(recipient)
    ctx.status = `${label} — ${ctx.profile.rule}`
    ctx.addPoint({ x, y }, label)
    return true
  },

  contract: (ctx, { target, x, y, label }) => {
    // Moonlight Act cuts both ways: honoured terms are rewarded, a breach costs
    // a week of Zetsu, and both parties have to have read the terms first.
    const signed = ctx.selectedElements.filter((party) => party.isConnected)
    if (signed.length < 2 && !signed.includes(target)) {
      ctx.selectedElements = [...signed, target]
      ctx.remember(target).classList.add('hatsu-contract-signatory')
      ctx.status = ctx.m['contract'].signed(signed.length === 0, label)
      ctx.addPoint({ x, y }, ctx.m.tokens.sign(signed.length + 1))
      return true
    }
    if (signed.includes(target)) {
      for (const party of signed) {
        const rewarded = ctx.remember(party)
        rewarded.classList.add('hatsu-contract-rewarded')
        liftRestriction(rewarded)
        for (const control of controlsOf(rewarded)) {
          ctx.remember(control)
          liftRestriction(control)
        }
      }
      ctx.status = ctx.m['contract'].honoured()
      ctx.addPoint({ x, y }, ctx.m.tokens.reward)
      return true
    }
    const breacher = ctx.remember(signed[1])
    breacher.classList.add('hatsu-contract-zetsu')
    breacher.style.pointerEvents = 'none'
    breacher.style.filter = 'grayscale(1)'
    ctx.status = ctx.m['contract'].breached(ctx.targetLabel(breacher), label)
    ctx.addPoint({ x, y }, ctx.m.tokens.zetsu, { alert: true })
    ctx.schedule(() => {
      breacher.classList.remove('hatsu-contract-zetsu')
      breacher.style.pointerEvents = 'auto'
      breacher.style.removeProperty('filter')
      ctx.status = ctx.m['contract'].served(ctx.targetLabel(breacher))
    }, 7000)
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
