import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  RESTRICTED_SELECTOR,
  controlsOf,
  liftRestriction,
  counterOn,
  isNenMade,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'followGuide'
  | 'guideItemFor'
  | 'guideItems'
  | 'guideTitle'
  | 'm'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'sequence'
  | 'status'
  | 'studyCount'
  | 'studyTarget'
  | 'targetLabel'
>

export const truthPunchActions = {
  'truth-punch': (ctx, { target, x, y, label }) => {
    // Ask, then hit. Keep the question the same and every further blow makes the
    // body expand on what it already said; change target and it starts over.
    if (ctx.studyTarget !== label) {
      ctx.studyTarget = label
      ctx.studyCount = 0
    }
    ctx.studyCount += 1
    const element = ctx.remember(target)
    element.classList.remove('hatsu-truth-punched')
    void element.offsetWidth
    element.classList.add('hatsu-truth-punched')
    const routes = target.querySelectorAll('a[href]').length
    const answer = [`${routes} routes`]
    if (ctx.studyCount >= 2) answer.push(`${controlsOf(target).length} controls`)
    if (ctx.studyCount >= 3)
      answer.push(
        `hidden=${target.hidden}`,
        `${(target.textContent || '').trim().length} characters it did not volunteer`,
      )
    ctx.addPoint({ x, y }, label, { details: answer })
    ctx.status = ctx.m['truth-punch'].answered(ctx.studyCount === 1, ctx.studyCount, label)
    return true
  },

  'blood-search': (ctx, { target, x, y, label }) => {
    // The drops search on their own once they are out, they have their own eyes,
    // and their aura runs out after half an hour or so — findings included.
    ctx.remember(target).classList.add('hatsu-blood-searched')
    const drop = ++ctx.sequence
    const traces = Array.from(
      target.querySelectorAll<HTMLElement>('a[href],[data-hatsu-character]'),
    ).slice(0, 4)
    ctx.guideTitle = ctx.m['blood-search'].guideTitle()
    ctx.status = ctx.m['blood-search'].released(label)
    ctx.addPoint({ x, y }, ctx.m.tokens.drop(drop))
    traces.forEach((trace, index) =>
      ctx.schedule(
        () => {
          if (!trace.isConnected) return
          ctx.remember(trace).classList.add('hatsu-blood-trace')
          ctx.guideItems = [...ctx.guideItems, ctx.guideItemFor(trace, ctx.targetLabel(trace))]
          ctx.status = ctx.m['blood-search'].found(ctx.targetLabel(trace), drop)
        },
        600 + index * 700,
      ),
    )
    ctx.schedule(() => {
      ctx.guideItems = ctx.guideItems.slice(traces.length)
      ctx.status = ctx.m['blood-search'].dried(drop)
    }, 12000)
    return true
  },

  'legal-defense': (ctx, { target, x, y, label }) => {
    // The guards cannot hurt the intruder and the intruder's attacks do nothing
    // back. Nobody is thrown out of anywhere; everyone is simply stuck.
    const hideout = ctx.selectedElements[0]
    if (!hideout?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-lsdf-hideout')
      ctx.status = ctx.m['legal-defense'].declared(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.hideout(label))
      return true
    }
    if (!hideout.contains(target)) {
      ctx.status = ctx.m['legal-defense'].outside(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.noJurisdiction, { alert: true })
      return true
    }
    const guarded = ctx.remember(target)
    const level = counterOn(guarded)
    guarded.classList.add('hatsu-lsdf-defendant')
    guarded.dataset.hatsuForgery = ctx.m.tokens.level(level)
    guarded.dataset.hatsuConjured = 'lsdf'
    guarded.style.pointerEvents = 'none'
    guarded.setAttribute('aria-disabled', 'true')
    ctx.status = ctx.m['legal-defense'].guarded(level, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.guardLevel(level))
    return true
  },

  'damage-transfer': (ctx, { target, x, y, label }) => {
    // The left hand has to already be resting on something when the blow lands.
    // If it is not, the left hand is what breaks. There is no trigger to pull.
    const sink = ctx.selectedElements[0]
    if (!sink?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-damage-recipient')
      ctx.status = ctx.m['damage-transfer'].resting(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.sink(label))
      return true
    }
    if (target === sink) {
      ctx.remember(sink)
      sink.style.maxHeight = '0'
      sink.style.opacity = '.08'
      sink.style.overflow = 'hidden'
      sink.style.pointerEvents = 'none'
      ctx.selectedElements = []
      ctx.status = ctx.m['damage-transfer'].noSink(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.leftHand, { alert: true })
      return true
    }
    const load = counterOn(ctx.remember(sink))
    ctx.remember(target).classList.add('hatsu-damage-source')
    sink.style.transition = 'transform .3s ease, opacity .3s ease'
    sink.style.opacity = String(Math.max(0.1, 1 - load * 0.22))
    ctx.applyTransform(sink, `translateY(${load * 4}px) scale(${Math.max(0.6, 1 - load * 0.07)})`)
    if (load >= 4) {
      sink.style.pointerEvents = 'none'
      sink.setAttribute('aria-disabled', 'true')
    }
    ctx.status = ctx.m['damage-transfer'].transferred({
      sink: ctx.targetLabel(sink),
      exhausted: load >= 4,
      label,
      load,
    })
    ctx.addPoint({ x, y }, `→ ${load}`)
    return true
  },

  'door-network': (ctx, { target, x, y, label }) => {
    // A land mine, not a corridor. Stepping into the armed frame moves you,
    // stepping back out of it does nothing, and it only ever moves people.
    if (isNenMade(target) || target.dataset.hatsuFake) {
      ctx.status = ctx.m['door-network'].nenConstruct(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.notMoved, { alert: true })
      return true
    }
    const trap = ctx.selectedElements[0]
    if (!trap?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-hideout-door')
      ctx.status = ctx.m['door-network'].trapArmed(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.trapDoor)
      return true
    }
    const back = ctx.selectedElements[1]
    if (!back?.isConnected) {
      ctx.selectedElements = [trap, target]
      ctx.remember(target).classList.add('hatsu-hideout-return')
      ctx.status = ctx.m['door-network'].returnArmed(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.returnDoor)
      return true
    }
    const entered = (door: HTMLElement) => door === target || door.contains(target)
    const inTrap = entered(trap)
    const inReturn = entered(back)
    const outside = () => !inTrap && !inReturn
    if (outside()) {
      ctx.status = ctx.m['door-network'].notADoor(label)
      return true
    }
    const destination = inTrap ? back : trap
    ctx.followGuide(ctx.guideItemFor(destination, ctx.targetLabel(destination)))
    ctx.status = ctx.m['door-network'].crossed(ctx.targetLabel(destination), label)
    ctx.addPoint({ x, y }, inTrap ? ctx.m.tokens.intoHideout : ctx.m.tokens.backToRoom)
    return true
  },

  'weapon-body': (ctx, { target, x, y, label }) => {
    // A demolition worker's right hand: a hammer flattens, a drill opens what
    // was shut, an axe takes the thing off. Each touch is the next tool.
    const element = ctx.remember(target)
    const tool = counterOn(element) % 3
    element.classList.add('hatsu-body-weapon')
    if (tool === 1) {
      element.style.transition = 'transform .3s ease'
      ctx.applyTransform(element, 'scaleY(.55)')
      ctx.status = ctx.m['weapon-body'].hammer(label)
      ctx.addPoint({ x, y }, `槌 ${label}`)
      return true
    }
    if (tool === 2) {
      const shut = element.querySelector<HTMLElement>(RESTRICTED_SELECTOR)
      if (shut) {
        ctx.remember(shut)
        liftRestriction(shut)
      }
      ctx.status = ctx.m['weapon-body'].drill(shut, label)
      ctx.addPoint({ x, y }, `錐 ${label}`, { alert: !shut })
      return true
    }
    const limb = element.lastElementChild
    if (limb instanceof HTMLElement) {
      ctx.remember(limb).classList.add('hatsu-body-weapon-severed')
      limb.style.opacity = '0'
      limb.style.pointerEvents = 'none'
    }
    ctx.status = ctx.m['weapon-body'].axe(
      limb instanceof HTMLElement,
      limb instanceof HTMLElement ? ctx.targetLabel(limb) : '',
      label,
    )
    ctx.addPoint({ x, y }, `斧 ${label}`)
    return true
  },

  'coercive-beast': () => false,

  'coin-growth': (ctx, { target, x, y, label }) => {
    const holder = ctx.selectedElements[0]
    if (holder === target) {
      const value = 10
      target.dataset.hatsuLevel = String(value)
      target.dataset.hatsuForgery = `₵ ${value}`
      ctx.status = ctx.m['coin-growth'].kept(label, value)
      ctx.addPoint({ x, y }, `₵ ${value}`)
      return true
    }
    if (holder?.isConnected) {
      ctx.remember(holder)
      holder.classList.remove('hatsu-guardian-coin', 'hatsu-coin-awakened')
      holder.dataset.hatsuLevel = '0'
      delete holder.dataset.hatsuForgery
    }
    ctx.selectedElements = [target]
    ctx.remember(target).classList.add('hatsu-guardian-coin')
    target.dataset.hatsuLevel = '1'
    target.dataset.hatsuForgery = '₵ 1'
    ctx.status = ctx.m['coin-growth'].transferred(
      holder?.isConnected,
      holder ? ctx.targetLabel(holder) : '',
      label,
    )
    ctx.addPoint({ x, y }, '₵ 1')
    return true
  },

  'lie-marks': (ctx, { target, x, y, label }) => {
    // The beast only cuts what it judges to be a lie. Answer straight and it
    // pulls its face back without leaving a mark on you.
    const link = target.closest<HTMLAnchorElement>('a[href]')
    const claimed = (target.getAttribute('aria-label') || target.textContent || '')
      .trim()
      .toLowerCase()
    const lying =
      /unknown|unconfirmed|alleged|probable|suspect|rumou?r|presumed/i.test(claimed) ||
      Boolean(link && claimed.length > 3 && !link.href.toLowerCase().includes(claimed.slice(0, 4)))
    if (!lying) {
      ctx.remember(target).classList.add('hatsu-lie-honest')
      ctx.status = ctx.m['lie-marks'].truthful(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.trueAnswer)
      return true
    }
    const liar = ctx.remember(target)
    const lies = Math.min(3, counterOn(liar))
    liar.dataset.hatsuLevel = String(lies)
    liar.classList.add('hatsu-lie-mark')
    if (lies === 3) {
      liar.style.pointerEvents = 'none'
      liar.setAttribute('aria-disabled', 'true')
      liar.style.filter = 'grayscale(1) blur(2px)'
    }
    ctx.status = ctx.m['lie-marks'].marked(lies - 1, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.lie(lies), { alert: lies === 3 })
    return true
  },

  'drug-synthesis': (ctx, { target, x, y, label }) => {
    // The beast concocts whatever the collaboration allows. Two partners of the
    // same nature give a usable compound; mismatched ones give an inert batch.
    const first = ctx.selectedElements[0]
    if (!first?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-research-partner')
      ctx.status = ctx.m['drug-synthesis'].partner(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.partner(label))
      return true
    }
    if (first === target) {
      ctx.status = ctx.m['drug-synthesis'].selfPartner(label)
      return true
    }
    ctx.remember(target).classList.add('hatsu-research-partner')
    const pair = [first, target]
    const routes = pair.every((party) => party.querySelector('a[href]') || party.closest('a[href]'))
    const material = pair.every((party) => (party.textContent || '').trim().length > 80)
    function synthesize() {
      if (routes) {
        ctx.guideTitle = ctx.m['drug-synthesis'].guideTitle()
        ctx.guideItems = pair.map((party) => ctx.guideItemFor(party, ctx.targetLabel(party)))
        ctx.status = ctx.m['drug-synthesis'].routes(ctx.targetLabel(first), label)
      } else if (material) {
        for (const party of pair) {
          const withheld = party.querySelector<HTMLElement>(RESTRICTED_SELECTOR)
          if (!withheld) continue
          ctx.remember(withheld)
          liftRestriction(withheld)
        }
        ctx.status = ctx.m['drug-synthesis'].material()
      } else {
        ctx.remember(target).classList.add('hatsu-synthesis-failed')
        ctx.status = ctx.m['drug-synthesis'].inert(ctx.targetLabel(first), label)
      }
      ctx.selectedElements = []
    }
    synthesize()
    ctx.addPoint(
      { x, y },
      routes ? ctx.m.tokens.route : material ? ctx.m.tokens.reveal : ctx.m.tokens.inert,
      {
        alert: !routes && !material,
      },
    )
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
