import { goto } from '$app/navigation'
import { mapState } from '$lib/state/mapState.svelte'
import type { HatsuInteractionArgs, ScreenPoint } from '../hatsuInteractions'
import type { PortalAnchor, SiteEffectSession } from './session.svelte'

export function createEffectTargets(state: SiteEffectSession) {
  function selectBungeeTarget(target: HTMLElement, { x, y }: ScreenPoint, label: string) {
    if (state.bungeeSelected.has(target)) {
      const anchorElement = state.selectedElements[0]
      if (!anchorElement) return
      const anchorRect = anchorElement.getBoundingClientRect()
      for (const linked of state.selectedElements.slice(1)) {
        const rect = linked.getBoundingClientRect()
        state.remember(linked)
        linked.style.transition = 'transform .6s cubic-bezier(.2,.9,.2,1)'
        state.applyTransform(
          linked,
          `translate(${anchorRect.left - rect.left}px, ${anchorRect.top - rect.top}px)`,
        )
      }
      state.status = `Bungee Gum retracted · ${state.selectedElements.length} targets pulled to ${state.targetLabel(anchorElement)}`
      return
    }

    // Measured from where the gum was emitted, which `points` cannot stand in
    // for: it only keeps the last eight impacts, so past eight selections the
    // origin drifted forward and the range limit stopped triggering.
    if (
      state.bungeeOrigin &&
      Math.hypot(x - state.bungeeOrigin.x, y - state.bungeeOrigin.y) >
        Math.min(innerWidth, innerHeight) * 0.8
    ) {
      state.status = 'Emitted Bungee Gum exceeded its ten-meter limit and snapped'
      return
    }

    state.bungeeOrigin ??= { x, y }
    state.bungeeSelected.add(target)
    state.selectedElements = [...state.selectedElements, target]
    target.dataset.bungeeSelected = 'true'
    state.addPoint({ x, y }, label)
    if (state.bungeeTimer) clearTimeout(state.bungeeTimer)

    if (state.bungeeSelected.size < 2) {
      state.status = '1 anchor selected · choose at least one more'
      return
    }

    state.status = `${state.bungeeSelected.size} targets linked · filter in 5 seconds`
    state.bungeeTimer = setTimeout(() => {
      document.body.classList.add('bungee-gum-filtered')
      state.bungeeFilterActive = true
      state.status = `${state.bungeeSelected.size} linked targets · page filtered`
      state.bungeeTimer = null
    }, 5000)
  }

  function interactWithCuldcept(event: MouseEvent, eventElement: Element) {
    const target = eventElement.closest<HTMLElement>('[data-hatsu-character]')
    if (!target) {
      state.status = 'Culdcept requires a visible Nen user on the map'
      return true
    }
    event.preventDefault()
    event.stopPropagation()

    const label = target.dataset.hatsuCharacterName || state.targetLabel(target)
    if (/halkenburg/i.test(label)) {
      state.addPoint({ x: event.clientX, y: event.clientY }, `${label} · FAILED`, { alert: true })
      state.status = 'Acquisition failed · Grimmel pierced the aura rectangle and every defence'
      return true
    }

    if (state.captureTimer) {
      state.status = 'Hands remain joined · acquisition is still charging'
      return true
    }

    const rect = target.getBoundingClientRect()
    state.captureZone = {
      left: rect.left - 18,
      top: rect.top - 28,
      width: Math.max(64, rect.width + 36),
      height: Math.max(82, rect.height + 56),
    }
    state.status = `Hands joined · acquiring ${label}'s ability`
    state.addPoint({ x: event.clientX, y: event.clientY }, label)
    state.captureTimer = setTimeout(() => {
      const acquired = state.profilesFromTarget(target)[0]
      if (acquired) {
        state.capturedTechniques = [acquired]
        state.remember(target).classList.add('hatsu-culdcept-drained')
        state.status = `${acquired.name} acquired as a Culdcept card`
      } else state.status = `${label} has no registered ability Culdcept can acquire`
      state.captureZone = null
      state.captureTimer = null
    }, 1600)
    return true
  }

  function isThreatening(target: HTMLElement) {
    return (
      target.dataset.hatsuNextChange === 'dead' ||
      /death|dead|kill|danger|curse|assassin/i.test(
        `${target.className} ${target.textContent || ''}`,
      )
    )
  }

  function recordGuardianEvent(event: MouseEvent, eventElement: Element) {
    if (
      state.profile?.kind !== 'guardian' ||
      eventElement.closest('[data-hatsu-ui], [data-hatsu-pass]')
    )
      return
    const target = eventElement.closest<HTMLElement>(
      'a, button, article, section, li, [role="button"], h1, h2, h3, p',
    )
    if (target && isThreatening(target) && state.guardianShield > 0) {
      event.preventDefault()
      event.stopPropagation()
      state.guardianShield -= 1
      const rect = target.getBoundingClientRect()
      state.addPoint(
        { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        `Protected · ${state.targetLabel(target)}`,
      )
      state.status = `Without You intercepted a lethal event and remained beside the survivor`
      return
    }
    state.recordedEvents = [
      ...state.recordedEvents.slice(-4),
      {
        x: event.clientX,
        y: event.clientY,
        label: target ? state.targetLabel(target) : 'Map interaction',
      },
    ]
    state.status = `${state.recordedEvents.length}/5 recent events memorized`
  }

  function replayGuardianEvents() {
    if (!state.recordedEvents.length) {
      state.status = 'No event to replay yet'
      return
    }
    if (state.guardianReplayTimer) clearInterval(state.guardianReplayTimer)
    let index = 0
    const replay = () => {
      const remembered = state.recordedEvents[index]
      state.guardianReplayPoint = remembered
      state.status = `Replay ${index + 1}/${state.recordedEvents.length} · ${remembered.label}`
      index += 1
      if (index >= state.recordedEvents.length && state.guardianReplayTimer) {
        clearInterval(state.guardianReplayTimer)
        state.guardianReplayTimer = null
        // Tracked, so releasing the Hatsu mid-replay cannot write the marker
        // back after the technique is gone.
        state.schedule(() => {
          state.guardianReplayPoint = null
        }, 700)
      }
    }
    state.guardianReplayTimer = setInterval(replay, 750)
    replay()
  }

  function currentPortalAnchor(event: MouseEvent): PortalAnchor {
    return {
      x: event.clientX,
      y: event.clientY,
      label: state.portalAnchors.length ? 'Return Door' : 'Start Door',
      url: `${state.page.url.pathname}${state.page.url.search}`,
      zoom: mapState.currentZoomLevel,
      tier: mapState.selectedTier,
      location: mapState.selectedLocationId,
    }
  }

  function placePortal(event: MouseEvent) {
    if (state.profile?.kind !== 'portal') return
    // A door goes wherever the archive can be stood in — the map is only the
    // richest of those states. Refusing everything outside `.map-canvas` made
    // the technique look broken on every other page, silently.
    if ((event.target as Element).closest('[data-hatsu-ui], [data-hatsu-pass]')) return
    event.preventDefault()
    event.stopPropagation()
    if (state.portalAnchors.length >= 2) state.portalAnchors = []
    const anchor = currentPortalAnchor(event)
    // Two doors onto the same room are not a tunnel. Fugetsu's pair links two
    // places, and placing both here left a crossing that went nowhere.
    if (state.portalAnchors.length === 1 && portalIsVisible(state.portalAnchors[0])) {
      state.status =
        'Both doors would open on the same place · move the map or the page, then place it'
      return
    }
    state.portalAnchors = [...state.portalAnchors, anchor]
    state.status =
      state.portalAnchors.length === 1
        ? 'Entrance placed · move somewhere else, then right-click the exit'
        : 'Tunnel complete · both doors are now linked'
  }

  function portalIsVisible(anchor: PortalAnchor) {
    return (
      anchor.url === `${state.page.url.pathname}${state.page.url.search}` &&
      anchor.zoom === mapState.currentZoomLevel &&
      anchor.tier === mapState.selectedTier &&
      anchor.location === mapState.selectedLocationId
    )
  }

  async function crossPortal(index: number) {
    const destination = state.portalAnchors[index === 0 ? 1 : 0]
    if (!destination) {
      state.status = 'The second door has not been placed yet'
      return
    }
    if (portalIsVisible(destination)) {
      state.status = 'That door opens on the room you are standing in'
      return
    }
    const currentUrl = `${state.page.url.pathname}${state.page.url.search}`
    if (destination.url !== currentUrl) await goto(destination.url, { keepFocus: true })
    mapState.currentZoomLevel = destination.zoom
    mapState.selectedTier = destination.tier
    mapState.selectedLocationId = destination.location
    state.portalCrossings += 1
    if (state.portalCrossings >= 3) {
      document.body.classList.add('hatsu-portal-exhausted')
      state.status = `Crossing ${state.portalCrossings} complete · Fugetsu's aura is dangerously exhausted`
    } else
      state.status = `Crossed to ${destination.label} · ${state.portalCrossings}/3 safe uses this night`
  }

  async function forceTargetPerspective(target: HTMLElement) {
    const perspectiveId = target.dataset.hatsuPerspectiveId
    if (!perspectiveId) return
    const url = new URL(state.page.url)
    url.searchParams.set('perspective', perspectiveId)
    url.searchParams.set('follow', 'consciousness')
    await goto(url.toString(), { keepFocus: true })
  }

  function interactWithArrow(event: MouseEvent, eventElement: Element) {
    if (state.points.length >= 2) state.points = []
    if (state.points.length === 0) {
      if (!eventElement.closest('.map-canvas')) return true
      event.preventDefault()
      event.stopPropagation()
      state.addPoint({ x: event.clientX, y: event.clientY }, 'Materialized bow')
      state.status = 'Bow materialized · select a character'
      return true
    }

    const target = eventElement.closest<HTMLElement>('[data-hatsu-character]')
    if (!target) {
      state.status = 'The arrow requires a character target'
      return true
    }
    event.preventDefault()
    event.stopPropagation()
    return releaseArrow(event, target)
  }

  function releaseArrow(event: MouseEvent, target: HTMLElement) {
    const allies = Array.from(
      document.querySelectorAll<HTMLElement>('[data-hatsu-character]'),
    ).filter((candidate) => candidate !== target)
    const bearer = allies.length ? allies[state.sequence % allies.length] : null
    state.addPoint({ x: event.clientX, y: event.clientY }, state.targetLabel(target), {
      details: bearer ? [`Soul exchanged with ${state.targetLabel(bearer)}`] : [],
    })
    if (bearer) {
      state.moveByRects(bearer, target)
      state.remember(bearer).classList.add('hatsu-soul-transferred')
      state.remember(target).classList.add('hatsu-soul-transferred')
    }
    state.status = bearer
      ? `Invincible arrow · ${state.targetLabel(bearer)} and ${target.dataset.hatsuCharacterName || state.targetLabel(target)} exchanged souls`
      : `Arrow released · forced perspective: ${target.dataset.hatsuCharacterName || state.targetLabel(target)}`
    void forceTargetPerspective(target)
    return true
  }

  function registerInheritance({ target, label, x, y }: HatsuInteractionArgs) {
    const characterId = target.dataset.hatsuCharacter
    if (
      !characterId ||
      state.inheritedCharacters.has(characterId) ||
      state.inheritedCharacters.size >= 4
    )
      return
    const name = target.dataset.hatsuCharacterName || label
    // Who may carry a palm star is a question about the manifest, not about
    // spelling: a soldier of the royal army, which the map already tags. The
    // name list stays for the men the story names but the roster does not tag.
    const factions = (target.dataset.hatsuFactions || '').split('|').filter(Boolean)
    const soldier =
      factions.includes('guards') ||
      /vincent|musse|shikaku|balsamilco|benjamin.*soldier/i.test(`${characterId} ${name}`)
    if (!soldier) {
      // A refusal is not an inheritance. Stamping a star on it put every
      // passenger clicked into the list of soldiers, all of them ineligible.
      state.status = `${name} rejected · Benjamin Baton registers his own soldiers, not the rest of the ship`
      return
    }
    state.inheritedCharacters.add(characterId)
    transferAbilities({ target, x, y }, name)
  }

  function transferAbilities(
    { target, x, y }: Pick<HatsuInteractionArgs, 'target' | 'x' | 'y'>,
    name: string,
  ) {
    // The star is given while the soldier lives; the ability only crosses when
    // he dies. Registering the living is the technique working, not failing.
    const fallen = target.dataset.hatsuNextChange === 'dead'
    const inherited = fallen ? state.profilesFromTarget(target) : []
    for (const technique of inherited) {
      if (!state.capturedTechniques.some((candidate) => candidate.id === technique.id))
        state.capturedTechniques = [...state.capturedTechniques, technique]
    }
    const registered = state.profilesFromTarget(target)
    state.addPoint({ x, y }, name, {
      details: (fallen ? inherited : registered).map((technique) => technique.name),
    })
    state.remember(target).classList.add('hatsu-baton-inherited')
    state.status = fallen
      ? `${name}'s palm star awakened · ${inherited.length} ability${inherited.length === 1 ? '' : 'ies'} transferred to Benjamin`
      : `${name} carries a palm star · ${state.inheritedCharacters.size}/4 registered · what he knows crosses over when he dies`
  }

  return {
    selectBungeeTarget,
    interactWithCuldcept,
    recordGuardianEvent,
    replayGuardianEvents,
    placePortal,
    portalIsVisible,
    crossPortal,
    interactWithArrow,
    registerInheritance,
  }
}

export type EffectTargets = ReturnType<typeof createEffectTargets>
