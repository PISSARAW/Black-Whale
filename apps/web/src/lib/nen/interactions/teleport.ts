import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  counterOn,
  distanceBetween,
  isNenMade,
  STAMP_LIMIT,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'dialBest'
  | 'guideItemFor'
  | 'guideItems'
  | 'guideTitle'
  | 'm'
  | 'moveByRects'
  | 'points'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'status'
  | 'studyCount'
  | 'studyTarget'
  | 'targetLabel'
>

export const teleportActions = {
  teleport: (ctx, { target, x, y, label }) => {
    // Chrollo moved Nobunaga without touching him, without looking at him, and
    // without choosing where he went. There is no second target to pick.
    const element = ctx.remember(target)
    const elsewhere = Array.from(
      document.querySelectorAll<HTMLElement>('main section, main article, main li'),
    ).filter((candidate) => candidate !== target && !candidate.contains(target))
    if (!elsewhere.length) {
      ctx.status = ctx.m['teleport'].nowhere(label)
      return true
    }
    const landing = elsewhere[(ctx.points.length * 7 + label.length) % elsewhere.length]
    const from = element.getBoundingClientRect()
    const to = landing.getBoundingClientRect()
    element.style.transition = 'opacity .12s linear'
    element.style.opacity = '.1'
    ctx.applyTransform(element, `translate(${to.left - from.left}px, ${to.top - from.top}px)`)
    ctx.schedule(() => {
      element.style.opacity = '1'
    }, 130)
    ctx.status = ctx.m['teleport'].moved(ctx.targetLabel(landing), label)
    ctx.addPoint({ x, y }, label)
    return true
  },

  polarity: (ctx, { target, x, y, label }) => {
    // A mark can be charged after it is placed, and the pair only goes off when
    // the two marks actually touch. Fully charged, it takes the neighbours too.
    function markOrCharge() {
      const marked = ctx.selectedElements.includes(target)
      if (!marked && ctx.selectedElements.length < 2) {
        ctx.selectedElements = [...ctx.selectedElements, target]
        const sun = ctx.selectedElements.length === 1
        ctx.remember(target).classList.add(sun ? 'hatsu-sun-mark' : 'hatsu-moon-mark')
        target.dataset.hatsuLevel = '1'
        ctx.status = ctx.m['polarity'].marked(sun, label)
        ctx.addPoint({ x, y }, sun ? `☀ ${label}` : `☾ ${label}`)
        return true
      }
      if (marked && ctx.selectedElements.length < 2) {
        const charge = counterOn(target)
        ctx.applyTransform(target, `scale(${1 + charge * 0.02})`)
        ctx.status = ctx.m['polarity'].charging(charge, label)
        ctx.addPoint({ x, y }, ctx.m.tokens.chargeLevel(charge))
        return true
      }
      return false
    }
    if (markOrCharge()) return true
    const [sun, moon] = ctx.selectedElements
    const charge = Math.max(
      Number(sun.dataset.hatsuLevel || 1),
      Number(moon.dataset.hatsuLevel || 1),
    )
    const gap = distanceBetween(sun, moon)
    if (gap > 220) {
      ctx.moveByRects(sun, moon)
      ctx.status = ctx.m['polarity'].closing(Math.round(gap))
      ctx.addPoint({ x, y }, ctx.m.tokens.closing)
      return true
    }
    const caught =
      charge >= 4 ? [sun, moon, ...Array.from(moon.parentElement?.children || [])] : [sun, moon]
    let killed = 0
    for (const body of caught) {
      if (!(body instanceof HTMLElement)) continue
      ctx.remember(body).classList.add('hatsu-polarity-detonate')
      body.style.pointerEvents = 'none'
      killed += 1
    }
    ctx.status = ctx.m['polarity'].detonated(charge >= 4, killed, charge)
    ctx.addPoint({ x, y }, ctx.m.tokens.detonation, { alert: true })
    return true
  },

  command: (ctx, { target, x, y, label }) => {
    // A puppet has to have a head and has to be lifeless. Corpses are refused
    // outright; Nen copies of them are not. And the orders stay simple.
    //
    // The click lands on the innermost thing under the pointer — a paragraph, a
    // line, a heading — and none of those carry a head of their own. The puppet
    // is the block that owns them, which is the body the stamp is put on.
    const HEADS = 'h1,h2,h3,h4,h5,h6,summary,legend,dt'
    const BODIES = 'article, section, li, details, figure, aside, blockquote'
    // Climb until a block with a head is found: the first block above a line of
    // prose is often a bare wrapper, and stopping there refused everything.
    function findPuppet() {
      let puppet = target.matches(HEADS) ? (target.parentElement ?? target) : target
      let head = target.matches(HEADS) ? target : null
      while (!head) {
        const body = puppet.closest<HTMLElement>(BODIES)
        if (!body) break
        head = body.querySelector<HTMLElement>(HEADS)
        puppet = body
        if (head) break
        if (!body.parentElement) break
        puppet = body.parentElement
      }
      if (!head) puppet = target.closest<HTMLElement>(BODIES) ?? target
      return { puppet, head }
    }
    const { puppet, head } = findPuppet()
    const stamped = ctx.selectedElements.filter((body) => body.isConnected)
    const lockedOf = (bodies: HTMLElement[]) =>
      bodies.filter((body) => body.classList.contains('hatsu-puppet-locked'))

    // Twenty puppets is far too many to speak to as a crowd, so a second click
    // on a head that already wears the 人 locks it instead of stamping it
    // again: the lock is who the next order is addressed to, and nothing else.
    //
    // Anywhere inside a puppet counts as that puppet. Blocks nest — a list
    // inside a section, a figure inside an article — so the climb above lands
    // on a different body depending on which line was under the pointer, and a
    // visitor clicking the same thing twice was stamping something new the
    // second time rather than locking what they had just stamped.
    const already =
      stamped.find((body) => body === puppet) ??
      stamped.filter((body) => body.contains(target)).sort((a, b) => (a.contains(b) ? 1 : -1))[0]
    if (already) {
      const locked = already.classList.toggle('hatsu-puppet-locked')
      ctx.status = ctx.m['command'].lockedToggle(
        ctx.targetLabel(already),
        locked,
        lockedOf(stamped).length,
      )
      ctx.addPoint({ x, y }, locked ? ctx.m.tokens.locked : ctx.m.tokens.unlocked)
      return true
    }

    // The lock is what tells stamping from ordering, because nothing else can.
    //
    // A page is blocks inside blocks: click a line of prose and the body that
    // owns it nearly always has a heading, so every click looks like one more
    // puppet and the order never comes. So the lock does double duty — turn one
    // and the crowd is closed: the next click on anything else is where they are
    // being sent. Unlock them all and the stamp goes back to taking heads.
    const locked = lockedOf(stamped)

    // A head nobody has stamped yet, and room left on the stamp: this is one
    // more puppet rather than a place to send the ones already standing.
    function stampPuppet() {
      if (!locked.length && head && stamped.length < STAMP_LIMIT) {
        const conjured = isNenMade(puppet) || Boolean(puppet.dataset.hatsuFake)
        // Alive means a passenger, not a control and not a room with people in
        // it. Chrollo puppeteers objects, and a block of the archive is an object
        // however many links hang off it or passengers stand inside it.
        const living = puppet.matches('[data-hatsu-character]')
        if (living && !conjured) {
          ctx.status = ctx.m['command'].alive(label)
          ctx.addPoint({ x, y }, ctx.m.tokens.alive, { alert: true })
          return true
        }
        ctx.selectedElements = [...stamped, puppet]
        ctx.remember(head).classList.add('hatsu-stamped-head')
        head.dataset.hatsuForgery = '人'
        ctx.remember(puppet).classList.add('hatsu-stamped')
        ctx.status = ctx.m['command'].stamped(stamped.length + 1, ctx.targetLabel(puppet))
        ctx.addPoint({ x, y }, ctx.targetLabel(puppet))
        return true
      }
      return false
    }
    if (stampPuppet()) return true

    // Nothing stamped yet and nothing here to stamp: the stamp has not started.
    if (!head && stamped.length === 0) {
      ctx.status = ctx.m['command'].noHead(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.noHead, { alert: true })
      return true
    }

    // Everything left is the order, and the order goes to the locked ones only.
    // Given with none locked it is spoken to nobody, which is the whole point
    // of the lock: twenty puppets do not all move because one click missed.
    if (!locked.length) {
      ctx.status = ctx.m['command'].noPuppetsLocked(stamped.length)
      ctx.addPoint({ x, y }, ctx.m.tokens.noLock, { alert: true })
      return true
    }

    const destination = target.getBoundingClientRect()
    for (const obedient of locked) {
      const rect = obedient.getBoundingClientRect()
      ctx.remember(obedient)
      obedient.style.transition = 'transform .7s ease'
      ctx.applyTransform(
        obedient,
        `translate(${destination.left - rect.left}px, ${destination.top - rect.top}px) scale(.72)`,
      )
    }
    ctx.status = ctx.m['command'].order(label, locked.length)
    ctx.addPoint({ x, y }, ctx.m.tokens.order(label))
    return true
  },

  'identity-swap': (ctx, { target, x, y, label }) => {
    // The left hand takes a likeness, the right hand gives one, both hands
    // exchange them. Only appearances move — nothing about what they do.
    if (!ctx.selectedElements.length) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-left-hand')
      ctx.status = ctx.m['identity-swap'].leftHand(label)
      ctx.addPoint({ x, y }, `↓ ${label}`)
      return true
    }
    const model = ctx.selectedElements[0]
    if (model === target) {
      ctx.status = ctx.m['identity-swap'].ownFace(label)
      return true
    }
    const modelLabel = ctx.targetLabel(model)
    const modelStyle = getComputedStyle(model)
    const targetStyle = getComputedStyle(target)
    const dressed = ctx.remember(target)
    const undressed = ctx.remember(model)
    for (const property of [
      'background',
      'color',
      'border',
      'borderRadius',
      'fontFamily',
    ] as const) {
      const carried = modelStyle[property]
      dressed.style[property] = carried
      undressed.style[property] = targetStyle[property]
    }
    model.setAttribute('aria-label', label)
    target.setAttribute('aria-label', modelLabel)
    dressed.classList.add('hatsu-right-hand')
    ctx.selectedElements = [model, target]
    ctx.status = ctx.m['identity-swap'].swapped(modelLabel, label)
    ctx.addPoint({ x, y }, `↕ ${label}`)
    return true
  },

  divination: (ctx, { target, x, y, label }) => {
    // The dial never points at anyone. It says whether they are in range, and
    // then refuses to be called again until you have moved somewhere else.
    const area = ctx.targetLabel(target.closest<HTMLElement>('section, article, main') || target)
    if (ctx.studyTarget === area) {
      ctx.status = ctx.m['divination'].sameArea()
      ctx.addPoint({ x, y }, ctx.m.tokens.refused, { alert: true })
      return true
    }
    ctx.studyCount += 1
    if (ctx.studyCount > 4) {
      ctx.status = ctx.m['divination'].noCalls()
      ctx.addPoint({ x, y }, ctx.m.tokens.noCalls, { alert: true })
      return true
    }
    ctx.studyTarget = area
    const affinity = 50 + Math.abs(Math.round(Math.sin((x + y + label.length) * 0.01) * 50))
    const digits = String(Math.abs(Math.round(Math.sin(label.length * 0.017) * 1e14)))
      .padStart(6, '0')
      .slice(0, 6 + (label.length % 15))
    const band =
      affinity > 80
        ? 'somewhere in this very area'
        : affinity > 62
          ? 'within range, but too far to place'
          : 'far outside range'
    const item = ctx.guideItemFor(target, label)
    if (!ctx.dialBest || affinity > ctx.dialBest.score) ctx.dialBest = { score: affinity, item }
    ctx.guideTitle = ctx.m['divination'].guideTitle(ctx.studyCount)
    ctx.guideItems = ctx.dialBest ? [ctx.dialBest.item] : []
    ctx.status = ctx.m['divination'].reading(digits, band, affinity)
    ctx.addPoint({ x, y }, `${affinity}%`, { details: [digits, band] })
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
