import { deactivateHatsu } from '../hatsuState.js'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import { risingSunTargets } from '../siteRisingSun'
import {
  type HatsuInteractionHandler,
  controlsOf,
  isRestricted,
  distanceBetween,
  PAIN_PACKER_CLASS,
  packedHits,
  SUN_FLARE_BASE_RADIUS,
  SUN_FLARE_RADIUS_PER_HIT,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'executeSiteTarget'
  | 'floatingCards'
  | 'guideItemFor'
  | 'guideItems'
  | 'guideTitle'
  | 'm'
  | 'profile'
  | 'puppetTarget'
  | 'remember'
  | 'restoreElement'
  | 'schedule'
  | 'selectedElements'
  | 'sequence'
  | 'status'
  | 'studyCount'
  | 'targetLabel'
>

export const auraLevyActions = {
  'aura-levy': (ctx, { target, x, y, label }) => {
    // The wog takes aura and pays in happiness, and the amount depends on how
    // much of the Book was actually read. Asking twice breaks the only taboo.
    const reader = ctx.remember(target)
    if (reader.classList.contains('hatsu-eye-wog-reader')) {
      reader.classList.add('hatsu-tyson-punished')
      reader.style.pointerEvents = 'none'
      reader.style.filter = 'grayscale(1) contrast(.4)'
      ctx.guideItems = ctx.guideItems.filter((item) => item.element !== target)
      ctx.status = ctx.m['aura-levy'].taboo(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.taboo, { alert: true })
      return true
    }
    const read = (target.textContent || '').trim().length
    const happiness = Math.min(100, Math.round(read / 12))
    reader.classList.add('hatsu-eye-wog-reader')
    const levied = reader.querySelector<HTMLElement>('button,input,textarea,select')
    if (levied) {
      ctx.remember(levied)
      levied.style.pointerEvents = 'none'
      levied.setAttribute('aria-disabled', 'true')
    }
    ctx.guideTitle = ctx.m['aura-levy'].guideTitle()
    ctx.guideItems = [
      ...ctx.guideItems,
      ctx.guideItemFor(target, `${label} · ${happiness}%`),
    ].slice(-10)
    ctx.status = ctx.m['aura-levy'].read(label, read, happiness)
    ctx.addPoint({ x, y }, `${happiness}%`)
    return true
  },

  'desire-trap': (ctx, { target, x, y, label }) => {
    // The beast reads the desire and materialises the bait itself. The victim
    // never picks it — they only decide whether to take it.
    const desire = ctx.selectedElements[0]
    if (!desire?.isConnected) {
      const wanted =
        target.querySelector<HTMLAnchorElement>('a[href]') ||
        target.closest<HTMLAnchorElement>('a[href]') ||
        target
      ctx.selectedElements = [wanted]
      ctx.remember(target).classList.add('hatsu-desire')
      ctx.floatingCards = [
        {
          id: ++ctx.sequence,
          x: Math.max(16, Math.min(innerWidth - 320, x + 30)),
          y: Math.max(80, Math.min(innerHeight - 220, y + 24)),
          label: `${ctx.targetLabel(wanted)} — exactly what you wanted`,
          kind: 'projection',
          href: wanted instanceof HTMLAnchorElement ? wanted.href : null,
        },
      ]
      ctx.status = ctx.m['desire-trap'].bait(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.bait(label))
      return true
    }
    ctx.floatingCards = []
    ctx.remember(target).classList.add('hatsu-desire-bait')
    ctx.executeSiteTarget(desire)
    ctx.selectedElements = []
    ctx.status = ctx.m['desire-trap'].sprung(ctx.targetLabel(desire))
    ctx.addPoint({ x, y }, ctx.m.tokens.trapSprung, { alert: true })
    return true
  },

  'diffusive-smoke': (ctx, { target, x, y }) => {
    // Seven metres of smoke from the source and two more from every clone it
    // makes, so it keeps going outward on its own once it is out.
    const SOURCE_RADIUS = 240
    const CLONE_RADIUS = 70
    const breathe = (origin: HTMLElement, radius: number, depth: number) => {
      ctx.remember(origin).classList.add('hatsu-smoke-converted')
      const nearby = Array.from(
        document.querySelectorAll<HTMLElement>('main p, main li, main a, main h2, main h3'),
      ).filter(
        (candidate) =>
          candidate !== origin &&
          !candidate.classList.contains('hatsu-smoke-converted') &&
          distanceBetween(origin, candidate) < radius,
      )
      for (const inhaler of nearby.slice(0, 6)) {
        ctx.remember(inhaler).classList.add('hatsu-smoke-converted')
        // Enough of it and a clone forms above them, emitting in its own radius.
        if (depth < 2)
          ctx.schedule(() => breathe(inhaler, CLONE_RADIUS, depth + 1), 700 * (depth + 1))
      }
      return nearby.length
    }
    const swayed = breathe(target, SOURCE_RADIUS, 0)
    ctx.status = ctx.m['diffusive-smoke'].released(swayed)
    ctx.addPoint({ x, y }, ctx.m.tokens.inhaling(swayed))
    return true
  },

  solicitation: (ctx, { target, x, y, label }) => {
    // A refusal does not end it: a small copy sits on their shoulder and keeps
    // asking. Only one body can be held, and it feeds on that body's own aura.
    if (ctx.puppetTarget?.isConnected && ctx.puppetTarget !== target) {
      ctx.status = ctx.m['solicitation'].alreadyHeld(ctx.targetLabel(ctx.puppetTarget))
      ctx.addPoint({ x, y }, ctx.m.tokens.tooTired, { alert: true })
      return true
    }
    const asked = ctx.selectedElements.filter((element) => element.isConnected)
    if (!asked.includes(target)) {
      ctx.selectedElements = [...asked, target]
      ctx.remember(target).classList.add('hatsu-solicited')
      ctx.status = ctx.m['solicitation'].asked(label)
      ctx.addPoint({ x, y }, label)
      return true
    }
    for (const refuser of asked) {
      if (refuser === target) continue
      ctx.remember(refuser).classList.add('hatsu-solicitation-pestered')
      refuser.dataset.hatsuForgery = '¿'
    }
    const possessed = ctx.remember(target)
    possessed.classList.add('hatsu-possessed')
    possessed.setAttribute('aria-disabled', 'true')
    for (const control of controlsOf(possessed)) {
      ctx.remember(control)
      control.style.pointerEvents = 'none'
    }
    ctx.puppetTarget = possessed
    ctx.status = ctx.m['solicitation'].saidYes(asked.length - 1, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.yes, { alert: true })
    ctx.schedule(() => {
      possessed.classList.remove('hatsu-possessed')
      possessed.removeAttribute('aria-disabled')
      for (const control of controlsOf(possessed)) control.style.pointerEvents = 'auto'
      if (ctx.puppetTarget === possessed) ctx.puppetTarget = null
      ctx.status = ctx.m['solicitation'].exhausted(label)
    }, 8000)
    return true
  },

  'room-isolation': (ctx, { target, x, y, label }) => {
    // Nobody outside is dimmed or stopped. They walk in and find themselves in
    // an empty copy of the room, which is the part that makes it work.
    const room = ctx.selectedElements[0]
    if (!room?.isConnected) {
      ctx.selectedElements = [target]
      const real = ctx.remember(target)
      real.classList.add('hatsu-isolated-room')
      real.style.position = 'relative'
      real.style.zIndex = '25'
      ctx.status = ctx.m['room-isolation'].realRoom(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.protectedRoom)
      return true
    }
    if (room.contains(target) || room === target) {
      ctx.status = ctx.m['room-isolation'].inside(label)
      return true
    }
    const duplicate = ctx.remember(target)
    duplicate.classList.add('hatsu-empty-duplicate')
    duplicate.dataset.hatsuConjured = 'room-1013'
    let emptied = 0
    for (const furniture of Array.from(duplicate.children)) {
      if (!(furniture instanceof HTMLElement)) continue
      ctx.remember(furniture)
      furniture.style.transition = 'opacity .4s ease'
      furniture.style.opacity = '0'
      emptied += 1
    }
    ctx.status = ctx.m['room-isolation'].emptyCopy(label, emptied)
    ctx.addPoint({ x, y }, ctx.m.tokens.emptyCopy)
    return true
  },

  'pain-armour': (ctx, { target, x, y, label }) => {
    // The wrapping neither heals nor deflects: what the click costs the page is
    // sealed inside it and kept. Nothing is handed back until Rising Sun opens
    // it, so the packed elements stay on the page, marked and inert, and are
    // the charge that technique reads.
    const wrapped = ctx.remember(target)
    if (wrapped.classList.contains(PAIN_PACKER_CLASS)) {
      ctx.status = ctx.m['pain-armour'].alreadyPacked(label)
      return true
    }
    const sealed = controlsOf(wrapped).filter((control) => !isRestricted(control))
    for (const control of sealed) {
      ctx.remember(control).setAttribute('aria-disabled', 'true')
      if ('disabled' in control) (control as HTMLButtonElement).disabled = true
      control.style.pointerEvents = 'none'
    }
    wrapped.classList.add(PAIN_PACKER_CLASS)
    const packed = packedHits().length
    ctx.status = ctx.m['pain-armour'].packed(label, sealed.length, packed)
    ctx.addPoint({ x, y }, ctx.m.tokens.packedHits(packed))
    return true
  },

  'sun-flare': (ctx, { target, x, y, label }) => {
    const packed = packedHits()
    if (!packed.length) {
      ctx.status = ctx.m['sun-flare'].nothingPacked(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.nothingPacked, { alert: true })
      return true
    }
    const radius = SUN_FLARE_BASE_RADIUS + packed.length * SUN_FLARE_RADIUS_PER_HIT
    const caught = risingSunTargets(target, { x, y }, radius)
    for (const hit of packed) {
      for (const control of controlsOf(hit)) ctx.restoreElement(control)
      ctx.restoreElement(hit)
    }
    for (const burnt of caught) ctx.remember(burnt).classList.add('hatsu-carbonised')
    ctx.status = ctx.m['sun-flare'].risen({
      label,
      packed: packed.length,
      caught: caught.size,
      opened: packed.length,
    })
    ctx.addPoint({ x, y }, ctx.m.tokens.carbonised(caught.size), {
      flareRadius: radius,
      details: [ctx.m.tokens.noDiscrimination],
    })
    return true
  },

  'postmortem-curse': (ctx, { target, x, y, label }) => {
    // A photograph of the target, a dagger, years of thinking about them, and
    // then the user's own death. How close the ashes are decides whether the
    // target has hours or months — and the technique dies with its user.
    const [victim, relic] = ctx.selectedElements
    if (!victim?.isConnected) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-curse-target')
      ctx.status = ctx.m['postmortem-curse'].target(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.target(label))
      return true
    }
    if (!relic?.isConnected) {
      const isConnected = () =>
        target !== victim &&
        (victim.contains(target) ||
          (Boolean(target.dataset.hatsuCharacter) &&
            target.dataset.hatsuCharacter === victim.dataset.hatsuCharacter) ||
          ctx.targetLabel(target).slice(0, 6) === ctx.targetLabel(victim).slice(0, 6))
      if (!isConnected()) {
        ctx.status = ctx.m['postmortem-curse'].notConnected(ctx.targetLabel(victim), label)
        ctx.addPoint({ x, y }, ctx.m.tokens.notConnected, { alert: true })
        return true
      }
      ctx.selectedElements = [victim, target]
      ctx.remember(target).classList.add('hatsu-curse-relic')
      ctx.studyCount = 0
      ctx.status = ctx.m['postmortem-curse'].relic(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.relic(label))
      return true
    }
    if (target !== relic) {
      ctx.status = ctx.m['postmortem-curse'].wrongObject(label)
      return true
    }
    ctx.studyCount += 1
    ctx.remember(relic).classList.add('hatsu-curse-prepared')
    relic.dataset.hatsuLevel = String(ctx.studyCount)
    const gap = Math.round(distanceBetween(relic, victim))
    if (ctx.studyCount < 5) {
      ctx.status = ctx.m['postmortem-curse'].rite(ctx.targetLabel(victim), ctx.studyCount, gap)
      ctx.addPoint({ x, y }, ctx.m.tokens.rite(ctx.studyCount))
      return true
    }
    const close = gap < 220
    relic.classList.add('hatsu-postmortem-drain')
    relic.style.pointerEvents = 'none'
    relic.style.opacity = '.15'
    ctx.status = ctx.m['postmortem-curse'].completed(ctx.targetLabel(victim), gap, close)
    ctx.addPoint({ x, y }, 'POST-MORTEM', { alert: true })
    ctx.schedule(
      () => {
        ctx.remember(victim).classList.add('hatsu-postmortem-drain')
        victim.style.pointerEvents = 'none'
        ctx.status = ctx.m['postmortem-curse'].noAura(ctx.targetLabel(victim))
        // The last step of the rite is the user's own death, so this goes too.
        deactivateHatsu()
      },
      close ? 1200 : 3400,
    )
    return true
  },

  'postmortem-host-succession': (ctx, { target, x, y, label }) => {
    const host = ctx.remember(target)
    host.classList.add('hatsu-bohemian-host')
    ctx.executeSiteTarget(host)
    ctx.status = `${label} — ${ctx.profile.rule}`
    ctx.addPoint({ x, y }, label, { details: [ctx.profile.cost] })
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
