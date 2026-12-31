import { playHatsuNote } from '$lib/audio/ambient.js'
import { deactivateHatsu } from '../hatsuState.js'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  RESTRICTED_SELECTOR,
  liftRestriction,
  counterOn,
  distanceBetween,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'executeSiteTarget'
  | 'infectionLevel'
  | 'm'
  | 'points'
  | 'profilesFromTarget'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'status'
  | 'storeElement'
  | 'studyCount'
  | 'studyTarget'
  | 'targetLabel'
  | 'windupPower'
>

export const shredActions = {
  shred: (ctx, { event, target, x, y, label }) => {
    // One piece of confetti sticks somewhere precise. Every volley after that
    // gathers up and comes back to that same spot, whatever you aim at.
    const anchor = ctx.selectedElements[0]
    if (!anchor?.isConnected) {
      const rect = target.getBoundingClientRect()
      const px = Math.round(((event.clientX - rect.left) / (rect.width || 1)) * 100)
      const py = Math.round(((event.clientY - rect.top) / (rect.height || 1)) * 100)
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-confetti-stuck')
      target.dataset.hatsuLevel = '0'
      target.dataset.hatsuForgery = `${px},${py}`
      ctx.status = ctx.m['shred'].stuck(label, px, py)
      ctx.addPoint({ x, y }, ctx.m.tokens.stuck)
      return true
    }
    const cuts = counterOn(anchor)
    const [px, py] = (anchor.dataset.hatsuForgery || '50,50').split(',').map(Number)
    ctx.remember(anchor).classList.add('hatsu-serpent-cut')
    anchor.style.transition = 'transform .35s ease, opacity .35s ease'
    anchor.style.transformOrigin = `${px}% ${py}%`
    ctx.applyTransform(anchor, `rotate(${cuts * 3}deg) scale(${Math.max(0.15, 1 - cuts * 0.17)})`)
    if (cuts >= 5) {
      anchor.style.opacity = '.05'
      anchor.style.pointerEvents = 'none'
    }
    ctx.status = ctx.m['shred'].tracking({
      anchor: ctx.targetLabel(anchor),
      onTarget: target === anchor,
      cuts,
      label,
    })
    ctx.addPoint({ x, y }, ctx.m.tokens.pass(cuts))
    return true
  },

  'remote-strike': (ctx, { event, target, x, y, label }) => {
    // The aura runs along the surface it was struck on and comes up somewhere
    // else on that same surface. It cannot leave it, and it can be repeated.
    const surface = target.closest<HTMLElement>('section, article, ul, ol, main') || target
    const along = Array.from(surface.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && child !== target,
    )
    if (!along.length) {
      ctx.status = ctx.m['remote-strike'].alone(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.noSurface, { alert: true })
      return true
    }
    const punches = counterOn(surface)
    const emerging = along[(punches + label.length) % along.length]
    const fist = ctx.remember(emerging)
    fist.classList.remove('hatsu-remote-punched')
    void fist.offsetWidth
    fist.classList.add('hatsu-remote-punched')
    ctx.executeSiteTarget(fist)
    ctx.status = ctx.m['remote-strike'].emerged({
      surface: ctx.targetLabel(surface),
      destination: ctx.targetLabel(emerging),
      label,
      hits: punches,
    })
    ctx.addPoint({ x: event.clientX, y }, ctx.targetLabel(emerging))
    return true
  },

  spatial: (ctx, { target, x, y, label }) => {
    // Luini could only open the passage from a room with one closed door and
    // solid walls. Open that door once and the room never works again.
    const room = target.closest<HTMLElement>('section, article, details, li') || target
    if (room.dataset.hatsuLevel === 'burnt') {
      ctx.status = ctx.m['spatial'].burnt(ctx.targetLabel(room))
      ctx.addPoint({ x, y }, ctx.m.tokens.reset, { alert: true })
      return true
    }
    const doors = room.querySelectorAll('a[href], details[open], [aria-expanded="true"]').length
    if (doors > 1) {
      room.dataset.hatsuLevel = 'burnt'
      ctx.remember(room).classList.add('hatsu-room-unsealed')
      ctx.status = ctx.m['spatial'].tooManyDoors(ctx.targetLabel(room), doors)
      ctx.addPoint({ x, y }, ctx.m.tokens.doors(doors), { alert: true })
      return true
    }
    ctx.storeElement(target, label, 'space')
    ctx.status = ctx.m['spatial'].carried(label)
    ctx.addPoint({ x, y }, label)
    return true
  },

  stitch: (ctx, { target, x, y, label }) => {
    // A short thread lifts a ton and a long one is cotton, so the distance is
    // the whole ability. The same thread also puts severed things back on.
    if (!ctx.selectedElements.length) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-stitch-edge')
      ctx.status = ctx.m['stitch'].threadOut(label)
      ctx.addPoint({ x, y }, label)
      return true
    }
    const [first] = ctx.selectedElements
    if (first === target) {
      const severed = Array.from(
        target.querySelectorAll<HTMLElement>(
          '.hatsu-cyclotron-release, .hatsu-body-weapon-severed',
        ),
      )
      for (const limb of severed) {
        limb.style.opacity = '1'
        limb.style.pointerEvents = 'auto'
        limb.style.removeProperty('max-height')
      }
      ctx.status = ctx.m['stitch'].reattached(severed.length, label)
      ctx.addPoint({ x, y }, severed.length ? ctx.m.tokens.reattached : ctx.m.tokens.nothingTorn, {
        alert: !severed.length,
      })
      return true
    }
    const length = Math.round(distanceBetween(first, target))
    const strong = length < 260
    ctx.remember(first).classList.add('hatsu-stitched')
    ctx.remember(target).classList.add('hatsu-stitched')
    if (strong) {
      first.style.marginBottom = '0'
      target.style.marginTop = '0'
      first.style.position = target.style.position = 'sticky'
      first.style.top = '5rem'
      target.style.top = `calc(5rem + ${Math.max(36, first.getBoundingClientRect().height)}px)`
      ctx.selectedElements = [first, target]
      ctx.status = ctx.m['stitch'].strong(ctx.targetLabel(first), length, label)
    } else {
      first.style.transition = target.style.transition = 'transform .5s ease'
      ctx.applyTransform(target, 'translateY(-6px)')
      ctx.selectedElements = []
      ctx.status = ctx.m['stitch'].slack(length)
    }
    ctx.addPoint({ x, y }, strong ? ctx.m.tokens.sewn(length) : ctx.m.tokens.slack(length), {
      alert: !strong,
    })
    return true
  },

  melody: (ctx, { target, x, y, label }) => {
    // The piece reaches everyone in earshot at once, and what it buys is three
    // minutes in which none of them notice anything else is happening.
    document.body.classList.add('hatsu-melody')
    ctx.remember(target).classList.add('hatsu-note')
    // The score is written on screen as DO…SI, so it has to be heard as well.
    const note = ctx.points.length
    playHatsuNote(note)
    ctx.addPoint({ x, y }, ctx.m.tokens.notes[note % 7])
    if (note + 1 < 3) {
      ctx.status = ctx.m['melody'].playing(note + 1)
      return true
    }
    const listeners = Array.from(
      document.querySelectorAll<HTMLElement>('main section, main article'),
    ).filter((section) => !section.contains(target) && !target.contains(section))
    for (const listener of listeners) {
      ctx.remember(listener).classList.add('hatsu-enchanted-listener')
      listener.style.pointerEvents = 'none'
      listener.style.opacity = '.35'
    }
    // The three notes that landed it are played back as the phrase they are,
    // so what enchants the room is something the visitor hears too.
    for (let replay = 0; replay < 3; replay += 1)
      ctx.schedule(
        () => playHatsuNote(Math.max(0, note - 2 + replay), { velocity: 0.6 }),
        replay * 550,
      )
    ctx.status = ctx.m['melody'].landed(listeners.length, label)
    ctx.schedule(() => {
      for (const listener of listeners) {
        listener.classList.remove('hatsu-enchanted-listener')
        listener.style.pointerEvents = 'auto'
        listener.style.opacity = '1'
      }
      ctx.status = ctx.m['melody'].ended()
    }, 9000)
    return true
  },

  infection: (ctx, { target, x, y, label }) => {
    // Levels are paid for in kills, not in clicks: a non-user is worth 1, a Nen
    // user 10, a prince 50. An ability manifests at 20 and Member Zero at 100.
    const members = ctx.selectedElements.filter((element) => element.isConnected)
    if (members.includes(target)) {
      ctx.selectedElements = [...members.filter((member) => member !== target), target]
      ctx.status = ctx.m['infection'].holdingKnife(label, target.dataset.hatsuLevel || 0)
      ctx.addPoint({ x, y }, ctx.m.tokens.level(target.dataset.hatsuLevel || 0))
      return true
    }
    const killer = members[members.length - 1]
    if (!killer) {
      ctx.selectedElements = [target]
      ctx.remember(target).classList.add('hatsu-infected')
      target.dataset.hatsuLevel = '0'
      ctx.infectionLevel = 0
      ctx.status = ctx.m['infection'].kissed(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.levelZero)
      return true
    }
    const worth = /^h[1-6]$/i.test(target.tagName)
      ? 50
      : target.closest('[data-hatsu-character]')
        ? 10
        : 1
    const level = Number(killer.dataset.hatsuLevel || 0) + worth
    killer.dataset.hatsuLevel = String(level)
    ctx.infectionLevel = Math.max(ctx.infectionLevel, level)
    ctx.remember(target).classList.add('hatsu-contagion-victim')
    target.style.pointerEvents = 'none'
    target.style.opacity = '.2'
    const infectionNote = () => {
      let note = ''
      if (level >= 20) {
        ctx.remember(killer).classList.add('hatsu-contagion-awakened')
        const dormant = killer.querySelector<HTMLElement>(RESTRICTED_SELECTOR)
        if (dormant) {
          ctx.remember(dormant)
          liftRestriction(dormant)
          note = ' · its own ability came through'
        }
      }
      if (level >= 100 && members.length < 22) {
        const recruit = target.parentElement
        if (recruit instanceof HTMLElement) {
          ctx.selectedElements = [...members, recruit]
          ctx.remember(recruit).classList.add('hatsu-infected')
          recruit.dataset.hatsuLevel = '0'
          note += ` · Member Zero now, and it has started its own community (${members.length + 1}/22)`
        }
      }
      return note
    }
    const note = infectionNote()
    ctx.status = ctx.m['infection'].killed({
      killer: ctx.targetLabel(killer),
      target: label,
      worth,
      level,
      note,
    })
    ctx.addPoint({ x, y }, ctx.m.tokens.levelGain(worth, level), { alert: level >= 20 })
    return true
  },

  windup: (ctx, { target, x, y, label }) => {
    const arm = ctx.selectedElements[0]
    if (!arm?.isConnected || arm === target) {
      if (!arm?.isConnected) ctx.selectedElements = [target]
      ctx.windupPower += 1
      const winding = ctx.remember(ctx.selectedElements[0])
      winding.style.transition = 'transform .2s ease'
      winding.classList.add('hatsu-cyclotron-arm')
      ctx.applyTransform(winding, `rotate(${ctx.windupPower * 24}deg)`)
      ctx.status = ctx.m['windup'].winding(ctx.windupPower)
      ctx.addPoint({ x, y }, `×${ctx.windupPower}`)
      return true
    }
    const power = ctx.windupPower
    const struck = ctx.remember(target)
    struck.classList.add('hatsu-cyclotron-release')
    ctx.applyTransform(struck, `translateX(${Math.min(240, power * 12)}px)`)
    ctx.status = ctx.m['windup'].landed(power, label)
    ctx.addPoint({ x, y }, ctx.m.tokens.hit(power))
    ctx.windupPower = 0
    ctx.selectedElements = []
    return true
  },

  predator: (ctx, { target, x, y, label }) => {
    // It grows on how well Rihan understands one ability, gathered by himself.
    // Several abilities on the same target and it is born too weak to bother.
    const techniques = ctx.profilesFromTarget(target)
    if (!techniques.length) {
      ctx.status = ctx.m['predator'].nothingToRead(label)
      ctx.addPoint({ x, y }, ctx.m.tokens.nothingToRead, { alert: true })
      return true
    }
    if (techniques.length > 1) {
      ctx.status = ctx.m['predator'].tooMany(techniques.length, label)
      ctx.addPoint({ x, y }, ctx.m.tokens.abilities(techniques.length), { alert: true })
      return true
    }
    const [studied] = techniques
    if (ctx.studyTarget !== studied.id) {
      ctx.studyTarget = studied.id
      ctx.studyCount = 0
    }
    ctx.studyCount += 1
    ctx.remember(target).classList.add('hatsu-studied')
    if (ctx.studyCount < 3) {
      ctx.status = ctx.m['predator'].working(studied.name, ctx.studyCount)
      ctx.addPoint({ x, y }, ctx.m.tokens.read(ctx.studyCount), { details: [studied.rule] })
      return true
    }
    ctx.remember(target).classList.add('hatsu-predated')
    ctx.status = ctx.m['predator'].countered(studied.name, 1)
    ctx.addPoint({ x, y }, ctx.m.tokens.countered, { details: [studied.name] })
    ctx.schedule(() => deactivateHatsu(), 1600)
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
