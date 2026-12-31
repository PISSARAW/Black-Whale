import { loadProphecySheets, prophecySheetsReady, prophecySubjectFor } from '../prophecySheets.js'
import type { HatsuInteractionKind } from '../hatsuRegistry.js'
import {
  type HatsuInteractionHandler,
  GALLERY_FAKE_CLASS,
  buildGalleryFake,
  controlsOf,
  isNenMade,
  SMALL_HOST_AREA,
} from './context'

type Handler = HatsuInteractionHandler<
  | 'addPoint'
  | 'applyTransform'
  | 'executeSiteTarget'
  | 'floatingCards'
  | 'guideItemFor'
  | 'guideItems'
  | 'guideTitle'
  | 'm'
  | 'observerReports'
  | 'observers'
  | 'page'
  | 'points'
  | 'profile'
  | 'prophecyLines'
  | 'puppetExecuting'
  | 'puppetTarget'
  | 'remember'
  | 'schedule'
  | 'selectedElements'
  | 'sequence'
  | 'status'
  | 'targetLabel'
>

export const prophecyActions = {
  prophecy: (ctx, args) => {
    // Neon needed a full name, a date of birth and a blood type before the quill
    // would move, she could never write her own, and the first verse is always
    // about something that has already happened.
    //
    // When the quill lands on a passenger it writes that passenger's sheet from
    // data/prophecies — the same poem the character page prints. Everything else
    // on the ship gets an improvised page.
    const { target, x, y, label } = args
    if (target.closest('[data-hatsu-ui]')) {
      ctx.status = ctx.m['prophecy'].ownFuture()
      ctx.addPoint({ x, y }, ctx.m.tokens.noOwnFuture, { alert: true })
      return true
    }
    const name = target.dataset.hatsuCharacterName || label
    const links = Array.from(target.querySelectorAll<HTMLAnchorElement>('a')).slice(0, 4)
    if (!prophecySheetsReady()) {
      // The catalogue is fetched when the technique is selected; a click that
      // beats it waits for the page rather than improvising over it.
      ctx.status = ctx.m['prophecy'].consulting(name)
      void loadProphecySheets().then(() => {
        if (ctx.profile.kind === 'prophecy' && target.isConnected)
          prophecyActions.prophecy(ctx, args)
      })
      return true
    }
    // A passenger the archive can name is a slip with nothing missing on it. The
    // date of birth and the blood type are only asked of whatever the archive
    // cannot identify, which is where the quill has to guess.
    const sheet = prophecySubjectFor(target, ctx.page.url.pathname)
    function missingDetails() {
      const text = (target.textContent || '').trim()
      const born = /\d/.test(text) || Boolean(target.querySelector('time'))
      const type = Boolean(
        target.dataset.hatsuCharacter ||
        target.dataset.hatsuList ||
        target.closest('[data-hatsu-character]'),
      )
      return [!born && 'a date of birth', !type && 'a blood type'].filter(Boolean).join(' or ')
    }
    const missing = sheet ? '' : missingDetails()
    if (missing) {
      ctx.status = ctx.m['prophecy'].incomplete(name, missing)
      ctx.addPoint({ x, y }, ctx.m.tokens.incomplete, { alert: true })
      return true
    }
    if (sheet?.blank) {
      ctx.status = ctx.m['prophecy'].ownFuture()
      ctx.addPoint({ x, y }, ctx.m.tokens.noOwnFuture, { alert: true })
      return true
    }
    if (sheet) {
      ctx.prophecyLines = sheet.poem
      ctx.guideTitle = ctx.m['prophecy'].guideTitle()
      ctx.guideItems = links.map((link) => ctx.guideItemFor(link, ctx.targetLabel(link)))
      ctx.status = ctx.m['prophecy'].written(sheet.subjectName, ctx.guideItems.length)
      ctx.addPoint({ x, y }, sheet.subjectName, { details: [sheet.foretells] })
      return true
    }
    function improvise() {
      const already = ctx.points[0]?.label
      ctx.prophecyLines = [
        already
          ? `You have already been to ${already}; that much is behind you.`
          : `You came aboard and touched nothing; that much is behind you.`,
        `The ${name.slice(0, 18)} waits beneath a black tide.`,
        `${links.length || 'No'} paths open; only one returns unchanged.`,
        `Guard the final link, or the Whale will erase its name.`,
      ]
      ctx.guideTitle = ctx.m['prophecy'].guideTitle()
      ctx.guideItems = links.map((link) => ctx.guideItemFor(link, ctx.targetLabel(link)))
      ctx.status = ctx.m['prophecy'].written(name, ctx.guideItems.length)
      ctx.addPoint({ x, y }, label)
    }
    improvise()
    return true
  },

  clone: (ctx, { target, x, y, label }) => {
    if (target.closest(`.${GALLERY_FAKE_CLASS}`)) {
      ctx.status = ctx.m['clone'].copyOfCopy()
      return true
    }
    const replica = buildGalleryFake(target)
    if (!replica) {
      ctx.status = ctx.m['clone'].noBody(label)
      return true
    }
    document.body.append(replica)
    const living = Boolean(target.closest('[data-hatsu-character]'))
    if (living) replica.classList.add('hatsu-gallery-corpse')
    // En on the original for as long as the copy lasts, and it lasts a day.
    ctx.remember(target).classList.add('hatsu-gallery-original')
    ctx.status = ctx.m['clone'].copied(living, label)
    ctx.addPoint({ x, y }, label)
    ctx.schedule(() => {
      replica.remove()
      target.classList.remove('hatsu-gallery-original')
      ctx.status = ctx.m['clone'].expired(label)
    }, 14000)
    return true
  },

  puppet: (ctx, { target, x, y }) => {
    const control = target.closest<HTMLElement>('a, button')
    const planted = ctx.selectedElements.filter((element) => element.isConnected)
    if (!control || ctx.puppetExecuting) {
      ctx.status = ctx.m['puppet'].needsControl()
      return true
    }
    if (!planted.includes(control)) {
      if (planted.length === 2) {
        ctx.status = ctx.m['puppet'].bothPlanted()
        return true
      }
      ctx.selectedElements = [...planted, control]
      ctx.remember(control).classList.add('hatsu-antenna')
      ctx.status = ctx.m['puppet'].planted(ctx.targetLabel(control))
      ctx.addPoint({ x, y }, ctx.targetLabel(control))
      return true
    }
    ctx.puppetTarget = control
    ctx.puppetExecuting = true
    ctx.status = ctx.m['puppet'].ordered(ctx.targetLabel(control), null)
    ctx.puppetTarget.click()
    ctx.schedule(() => {
      ctx.puppetExecuting = false
    }, 0)
    return true
  },

  barrage: (ctx, { event, target, x, y, label }) => {
    // A rate of fire, not a punch: the volley catches whatever is standing next
    // to the target, and Nen puppets do not stop the bullets.
    const line = [target, ...Array.from(target.parentElement?.children || [])]
      .filter((element): element is HTMLElement => element instanceof HTMLElement)
      .slice(0, 6)
    const force = Math.min(120, 18 + ctx.points.length * 12)
    const direction = event.clientX < innerWidth / 2 ? 1 : -1
    let pierced = 0
    for (const [index, hit] of line.entries()) {
      // Read what the bullets are going through before the volley marks it:
      // asking afterwards counted the technique's own mark as a Nen construct,
      // so every wall the gun hit was reported as torn through and erased.
      const conjured = isNenMade(hit) || Boolean(hit.dataset.hatsuFake)
      const element = ctx.remember(hit)
      element.style.transition = 'transform .18s ease-out'
      ctx.applyTransform(element, `translate(${direction * force}px, ${((index % 3) - 1) * 10}px)`)
      element.classList.add('hatsu-bullet-hit')
      if (!conjured) continue
      pierced += 1
      element.style.opacity = '.2'
      element.style.pointerEvents = 'none'
    }
    // The volley is sustained, not a single shove: everything it caught rides
    // back down once the burst is over, and the recoil is what is seen of it.
    ctx.schedule(() => {
      for (const hit of line) {
        if (!hit.isConnected) continue
        hit.style.transition = 'transform .5s cubic-bezier(.2,.9,.3,1)'
        ctx.applyTransform(hit, `translate(${direction * Math.round(force / 4)}px, 0)`)
      }
    }, 220)
    // Conjured cards are no protection either.
    ctx.floatingCards = []
    ctx.status = ctx.m['barrage'].fired(line.length * 2, label, pierced)
    ctx.addPoint({ x, y }, label)
    return true
  },

  projection: (ctx, { target, x, y, label }) => {
    // The double walks through matter, but the body lies there asleep and
    // anyone who touches it or speaks to it pulls him straight back into it.
    const body = ctx.selectedElements[0]
    const isRecall = () => body === target || body.contains(target)
    if (body?.isConnected && isRecall()) {
      ctx.floatingCards = []
      body.classList.remove('hatsu-sleeping-body')
      for (const control of controlsOf(body)) control.style.pointerEvents = 'auto'
      ctx.selectedElements = []
      ctx.status = ctx.m['projection'].recalled(ctx.targetLabel(body))
      ctx.addPoint({ x, y }, ctx.m.tokens.recalled, { alert: true })
      return true
    }
    if (body?.isConnected) {
      // Passing through was a status line and nothing else. The double is out
      // walking: it moves to where it was sent, the matter it crossed opens for
      // the length of the crossing, and a door it walks into is a door it can
      // take — the body it left behind still cannot touch any of it.
      const crossed = ctx.remember(target)
      crossed.classList.add('hatsu-phased-through')
      ctx.schedule(() => crossed.classList.remove('hatsu-phased-through'), 900)
      const door =
        target.closest<HTMLAnchorElement>('a') || target.querySelector<HTMLAnchorElement>('a')
      ctx.floatingCards = [
        {
          id: ++ctx.sequence,
          x: Math.max(16, Math.min(innerWidth - 320, x)),
          y: Math.max(80, Math.min(innerHeight - 220, y)),
          label,
          kind: 'projection',
          href: door?.href || null,
        },
      ]
      ctx.status = ctx.m['projection'].passedThrough(label)
      ctx.addPoint({ x, y }, label)
      return true
    }
    const leaveBody = () => {
      const link =
        target.closest<HTMLAnchorElement>('a') || target.querySelector<HTMLAnchorElement>('a')
      ctx.selectedElements = [target]
      ctx.floatingCards = [
        {
          id: ++ctx.sequence,
          x: Math.max(16, Math.min(innerWidth - 320, x)),
          y: Math.max(80, Math.min(innerHeight - 220, y)),
          label,
          kind: 'projection',
          href: link?.href || null,
        },
      ]
      const sleeping = ctx.remember(target)
      sleeping.classList.add('hatsu-sleeping-body')
      // The body itself stays touchable — that is the only way back.
      for (const control of controlsOf(sleeping)) {
        ctx.remember(control)
        control.style.pointerEvents = 'none'
      }
      ctx.status = ctx.m['projection'].left(label)
      ctx.addPoint({ x, y }, label)
      return true
    }
    return leaveBody()
  },

  animate: (ctx, { target, x, y, label }) => {
    // Ten small bodies a day and two large ones. The change lands a few seconds
    // after the touch, keeps the object's job, and wears off when the aura goes.
    const rect = target.getBoundingClientRect()
    const large = rect.width * rect.height > SMALL_HOST_AREA
    const live = ctx.selectedElements.filter((element) => element.isConnected)
    const largeCount = live.filter((element) => {
      const box = element.getBoundingClientRect()
      return box.width * box.height > SMALL_HOST_AREA
    }).length
    if (large ? largeCount >= 2 : live.length - largeCount >= 10) {
      ctx.status = ctx.m['animate'].noAura(label, large)
      ctx.addPoint({ x, y }, ctx.m.tokens.noAura, { alert: true })
      return true
    }
    ctx.selectedElements = [...live, target]
    ctx.status = ctx.m['animate'].touched(label)
    ctx.addPoint({ x, y }, label)
    ctx.schedule(() => {
      ctx.remember(target).classList.add('hatsu-animated-object')
      target.dataset.hatsuConjured = 'biohazard'
      ctx.status = ctx.m['animate'].alive(label, large)
    }, 2200)
    ctx.schedule(
      () => {
        target.classList.remove('hatsu-animated-object')
        delete target.dataset.hatsuConjured
        ctx.status = ctx.m['animate'].spent(label)
      },
      large ? 9000 : 15000,
    )
    return true
  },

  needle: (ctx, { target, x, y, label }) => {
    // One needle, one order, carried out until the body gives. Whoever lives
    // through it does not work properly again.
    const element = ctx.remember(target)
    if (element.classList.contains('hatsu-needle-crippled')) {
      ctx.status = ctx.m['needle'].crippled(label)
      return true
    }
    element.classList.add('hatsu-needle-puppet')
    ctx.selectedElements = [...ctx.selectedElements.filter((puppet) => puppet.isConnected), element]
    ctx.status = ctx.m['needle'].inserted(label)
    ctx.addPoint({ x, y }, label)
    let strain = 0
    const obey = () => {
      if (!element.isConnected) return
      strain += 1
      ctx.applyTransform(element, `translateX(${strain * 8}px) rotate(${strain}deg)`)
      element.style.transition = 'transform .3s ease'
      if (strain < 3) {
        ctx.status = ctx.m['needle'].straining(label, strain)
        ctx.schedule(obey, 1300)
        return
      }
      ctx.executeSiteTarget(element)
      element.classList.remove('hatsu-needle-puppet')
      element.classList.add('hatsu-needle-crippled')
      element.style.pointerEvents = 'none'
      element.style.filter = 'grayscale(1)'
      ctx.status = ctx.m['needle'].burntOut(label)
    }
    ctx.schedule(obey, 900)
    return true
  },

  'paper-spy': (ctx, { target, x, y, label }) => {
    ctx.remember(target).classList.add('hatsu-paper-observed')
    const report = { label, count: 0 }
    ctx.observerReports = [...ctx.observerReports, report]
    const observer = new MutationObserver((mutations) => {
      report.count += mutations.length
      ctx.observerReports = [...ctx.observerReports]
      ctx.status = ctx.m['paper-spy'].reported(label, report.count)
    })
    observer.observe(target, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    })
    ctx.observers.push(observer)
    ctx.status = ctx.m['paper-spy'].deployed(label)
    ctx.addPoint({ x, y }, label)
    return true
  },
} satisfies Partial<Record<HatsuInteractionKind, Handler>>
